import { config } from "../config.js";
import * as donnees from "../models/assistant.js";
import * as passages from "../models/passages.js";

/**
 * Vélobot — assistant conversationnel du parcours « avec IA » (T6.2, T6.5).
 *
 * Architecture : le modèle de langage ne reçoit JAMAIS d'accès à la base. Il
 * dispose d'outils (tool-calling) dont chacun exécute une requête SQL
 * paramétrée de `server/models/assistant.js` et lui renvoie le résultat en JSON.
 * Le modèle ne sert donc qu'à comprendre la question et à rédiger la réponse ;
 * tous les chiffres viennent de la base. C'est le mécanisme d'ancrage exigé par
 * T6.4 et sanctionné par la pénalité P10.
 *
 * La clé d'API vit uniquement ici, côté serveur (config, donc variable
 * d'environnement) : la frontale ne la voit jamais.
 */
const URL_OPENAI = "https://api.openai.com/v1/chat/completions";

/** Nombre maximal d'allers-retours modèle ↔ outils pour une seule question. */
const TOURS_MAX = 4;
const DELAI_MAX_MS = 25_000;

export const LONGUEUR_MAX_QUESTION = 1000;

/** Réponse imposée quand la donnée n'est pas disponible (T6.4). */
export const REFUS =
  "Je ne peux pas répondre à cette question avec les données disponibles.";

// --- Outils exposés au modèle ------------------------------------------------

const periode = {
  debut: { type: "string", description: "Date de début, format YYYY-MM-DD." },
  fin: { type: "string", description: "Date de fin, format YYYY-MM-DD." },
};

const OUTILS = [
  {
    nom: "statistiques_passages",
    description:
      "Nombre total de passages cyclistes sur une période, pour l'ensemble du " +
      "réseau, pour un compteur nommé, ou pour un arrondissement.",
    parametres: {
      type: "object",
      properties: {
        ...periode,
        compteur: { type: "string", description: "Nom ou fragment de nom d'un compteur." },
        arrondissement: { type: "string", description: "Nom d'un arrondissement." },
      },
      required: ["debut", "fin"],
    },
    executer: donnees.statistiquesPassages,
  },
  {
    nom: "comparer_periodes",
    description:
      "Compare les passages entre deux périodes, pour la même portée " +
      "(réseau, compteur ou arrondissement).",
    parametres: {
      type: "object",
      properties: {
        periode1: { type: "object", properties: periode, required: ["debut", "fin"] },
        periode2: { type: "object", properties: periode, required: ["debut", "fin"] },
        compteur: { type: "string" },
        arrondissement: { type: "string" },
      },
      required: ["periode1", "periode2"],
    },
    executer: donnees.comparerPeriodes,
  },
  {
    nom: "compteurs_les_plus_achalandes",
    description:
      "Classement des compteurs ayant enregistré le plus de passages sur une " +
      "période, éventuellement dans un seul arrondissement.",
    parametres: {
      type: "object",
      properties: {
        ...periode,
        arrondissement: { type: "string" },
        limite: { type: "integer", description: "Nombre de compteurs, 1 à 10." },
      },
      required: ["debut", "fin"],
    },
    executer: donnees.compteursLesPlusAchalandes,
  },
  {
    nom: "arrondissements_les_plus_frequentes",
    description:
      "Arrondissements au plus fort ratio passages / nombre de compteurs sur " +
      "une période (logique des « pistes populaires »).",
    parametres: {
      type: "object",
      properties: {
        ...periode,
        nombre: { type: "integer", description: "Nombre d'arrondissements, 1 à 10." },
      },
      required: ["debut", "fin"],
    },
    // Exactement la requête de la route « pistes populaires » (T3.2) : une seule
    // définition du classement pour l'API et pour l'assistant.
    executer: ({ debut, fin, nombre = 3 }) => {
      const classement = passages.arrondissementsLesPlusFrequentes(
        debut,
        fin,
        Math.min(Math.max(nombre, 1), 10),
      );
      if (classement.length === 0) {
        return { erreur: `Aucun passage enregistré du ${debut} au ${fin}.` };
      }
      return {
        periode: { debut, fin },
        classement: classement.map((a) => ({
          arrondissement: a.arrondissement,
          passages: a.passages,
          compteurs: a.compteurs,
          passagesParCompteur: Math.round(a.ratio),
        })),
      };
    },
  },
  {
    nom: "reseau_de_l_arrondissement",
    description:
      "Longueur (km) et nombre de segments cyclables d'un arrondissement, " +
      "détaillés par catégorie de voie.",
    parametres: {
      type: "object",
      properties: { arrondissement: { type: "string" } },
      required: ["arrondissement"],
    },
    executer: donnees.reseauDeLArrondissement,
  },
  {
    nom: "points_interet_proches",
    description:
      "Points d'intérêt (fontaines, stationnements…) les plus proches d'un lieu " +
      "nommé — un compteur ou un point d'intérêt connu — ou liste de ceux d'un " +
      "arrondissement.",
    parametres: {
      type: "object",
      properties: {
        lieu: { type: "string", description: "Nom du lieu servant de référence." },
        arrondissement: { type: "string" },
        type: { type: "string", description: "Type de point d'intérêt." },
        limite: { type: "integer", description: "Nombre de résultats, 1 à 10." },
      },
    },
    executer: donnees.pointsInteretProches,
  },
];

const OUTILS_PAR_NOM = new Map(OUTILS.map((outil) => [outil.nom, outil]));

const outilsPourLeModele = OUTILS.map((outil) => ({
  type: "function",
  function: { name: outil.nom, description: outil.description, parameters: outil.parametres },
}));

// --- Prompt système ----------------------------------------------------------

/**
 * Prompt système. Les règles d'ancrage sont formulées en interdictions
 * vérifiables plutôt qu'en recommandations vagues (« sois précis »), et la
 * limite du jeu de données est rappelée explicitement : c'est ce qui a supprimé
 * les réponses inventées lors de nos essais (voir PROMPTS.md).
 */
function promptSysteme() {
  const couverture = donnees.periodeCouverte();
  return `Tu es Vélobot, l'assistant du site « MTL Vélo », qui présente les données
ouvertes du réseau cyclable de Montréal.

RÈGLES ABSOLUES
1. Tu ne connais rien par toi-même. Chaque chiffre, nom de compteur, nom
   d'arrondissement ou distance que tu écris doit provenir d'un appel d'outil
   effectué dans cette conversation. Il est interdit d'estimer, d'arrondir « à
   peu près » ou de compléter une donnée manquante.
2. Si les outils ne fournissent pas l'information, réponds exactement :
   « ${REFUS} » suivi, si c'est utile, d'une phrase expliquant ce qui manque.
3. Si un outil renvoie « candidats », demande à l'utilisateur de préciser en
   citant ces candidats. Ne choisis jamais à sa place.
4. Les passages sont mesurés par des compteurs installés à des intersections,
   pas par piste. Ne parle donc jamais de « la piste la plus achalandée » :
   parle du compteur le plus achalandé, et dis-le clairement.

DONNÉES DISPONIBLES
- Passages horaires des compteurs du ${couverture.debut} au ${couverture.fin}.
- Points d'intérêt (fontaines à boire, et ce que les utilisateurs ont ajouté).
- Réseau cyclable : segments catégorisés (REV, voie partagée, voie protégée,
  sentier polyvalent), avec leur longueur et les arrondissements traversés.
Toute question portant sur une autre ville, une autre période ou un autre sujet
(météo, itinéraires, vols de vélos…) relève de la règle 2.

STYLE
- Français, vouvoiement, trois phrases au maximum.
- Donne les chiffres tels que les outils les renvoient, en précisant la période
  et la portée mesurée (compteur, arrondissement ou ensemble du réseau).
- Aujourd'hui : ${new Date().toISOString().slice(0, 10)}.`;
}

// --- Appel du fournisseur ----------------------------------------------------

class ErreurAssistant extends Error {
  constructor(message, statut) {
    super(message);
    this.statut = statut;
  }
}

async function appelerModele(messages) {
  const reponse = await fetch(URL_OPENAI, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.assistant.cleOpenai}`,
    },
    body: JSON.stringify({
      model: config.assistant.modele,
      messages,
      tools: outilsPourLeModele,
      temperature: 0.2,
    }),
    signal: AbortSignal.timeout(DELAI_MAX_MS),
  });

  if (!reponse.ok) {
    // Le corps d'erreur du fournisseur peut contenir des détails techniques :
    // il est journalisé côté serveur, jamais renvoyé au client.
    console.error(`Vélobot — réponse ${reponse.status} du fournisseur`);
    throw new ErreurAssistant("L'assistant est momentanément indisponible.", 502);
  }

  const corps = await reponse.json();
  return corps.choices[0].message;
}

// --- Boucle question → outils → réponse --------------------------------------

function executerOutil(appel) {
  const outil = OUTILS_PAR_NOM.get(appel.function.name);
  if (!outil) return { erreur: "Outil inconnu." };
  try {
    return outil.executer(JSON.parse(appel.function.arguments || "{}"));
  } catch (erreur) {
    console.error(`Vélobot — échec de l'outil ${appel.function.name} :`, erreur.message);
    return { erreur: "Cette donnée n'a pas pu être consultée." };
  }
}

/**
 * Dernier garde-fou (T6.4) : si le modèle avance des nombres sans avoir consulté
 * la base, sa réponse est remplacée par le refus explicite. Mieux vaut un refus
 * qu'un chiffre inventé (pénalité P10).
 */
function ancrageSuffisant(texte, outilsUtilises) {
  return outilsUtilises.length > 0 || !/\d/.test(texte);
}

/**
 * Répond à une question. Renvoie le texte, les outils réellement consultés
 * (affichés à l'utilisateur comme sources) et le nombre d'allers-retours.
 */
export async function repondre({ question, historique = [] }) {
  if (!config.assistant.cleOpenai) {
    throw new ErreurAssistant(
      "L'assistant n'est pas configuré sur ce serveur (clé d'API absente).",
      503,
    );
  }

  const messages = [
    { role: "system", content: promptSysteme() },
    ...historique.map((m) => ({ role: m.role, content: m.contenu })),
    { role: "user", content: question },
  ];

  const outilsUtilises = [];

  for (let tour = 1; tour <= TOURS_MAX; tour += 1) {
    const message = await appelerModele(messages);
    messages.push(message);

    const appels = message.tool_calls ?? [];
    if (appels.length === 0) {
      const texte = (message.content ?? "").trim() || REFUS;
      return {
        reponse: ancrageSuffisant(texte, outilsUtilises) ? texte : REFUS,
        ancree: ancrageSuffisant(texte, outilsUtilises),
        sources: [...new Set(outilsUtilises)],
        tours: tour,
      };
    }

    for (const appel of appels) {
      outilsUtilises.push(appel.function.name);
      messages.push({
        role: "tool",
        tool_call_id: appel.id,
        content: JSON.stringify(executerOutil(appel)),
      });
    }
  }

  // Le modèle n'a pas conclu : on préfère un refus à une réponse tronquée.
  return { reponse: REFUS, ancree: false, sources: [...new Set(outilsUtilises)], tours: TOURS_MAX };
}

export { ErreurAssistant };
