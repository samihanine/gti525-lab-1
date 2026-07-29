import { useRef, useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Button from "../../components/ui/Button.jsx";
import Input from "../../components/ui/Input.jsx";
import ChatMessage from "./components/ChatMessage.jsx";
import ReportAnswer from "./components/ReportAnswer.jsx";
import SuggestionChips from "./components/SuggestionChips.jsx";
import {
  LONGUEUR_MAX_QUESTION,
  libelleSource,
  poserQuestion,
} from "../../data/assistant.js";

// T6.4 : l'interface doit dire explicitement que les réponses sont générées, et
// jusqu'où va la garantie — les chiffres viennent de la base, la rédaction non.
const INTRO =
  "Posez vos questions sur les données du réseau cyclable montréalais : passages " +
  "des compteurs, longueur des voies, points d'intérêt. Les réponses sont " +
  "générées par un modèle de langage, mais chaque chiffre cité est extrait de la " +
  "base au moment de la réponse : si la donnée n'existe pas, l'assistant le dit " +
  "plutôt que de l'inventer. Vous pouvez signaler toute réponse douteuse.";

/**
 * Questions d'exemple. Elles sont volontairement calibrées sur ce que la base
 * contient réellement (compteur Berri1, période 2022-2026) : une suggestion à
 * laquelle l'assistant ne peut pas répondre donnerait une mauvaise première
 * impression du garde-fou.
 */
const SUGGESTIONS = [
  "Combien de passages sur Berri1 en juin 2024 ?",
  "Quel compteur a été le plus achalandé en juillet 2024 ?",
  "Combien de kilomètres de voies protégées dans Le Plateau-Mont-Royal ?",
  "Y a-t-il une fontaine près de Rachel / Papineau ?",
  "Les passages ont-ils augmenté entre juin 2023 et juin 2024 ?",
];

export default function AssistantPage() {
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState(null);
  const champ = useRef(null);

  // L'historique envoyé au serveur est reconstruit à partir des messages
  // affichés : le serveur ne conserve aucune conversation (T6.5).
  function historique(precedents) {
    return precedents.map((m) => ({
      role: m.role === "user" ? "user" : "assistant",
      contenu: m.texte,
    }));
  }

  async function envoyer(texteBrut) {
    const texte = texteBrut.trim();
    if (!texte || enCours) return;

    const precedents = messages;
    setMessages([...precedents, { role: "user", texte }]);
    setQuestion("");
    setErreur(null);
    setEnCours(true);

    try {
      const resultat = await poserQuestion(texte, historique(precedents));
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          texte: resultat.reponse,
          sources: resultat.sources,
          identifiant: resultat.identifiant,
        },
      ]);
    } catch (echec) {
      setErreur(echec.message);
    } finally {
      setEnCours(false);
      champ.current?.focus();
    }
  }

  return (
    <>
      <PageHeader
        title="Assistant Vélobot"
        description="Vos questions en français, des réponses tirées des données ouvertes."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex flex-col gap-4">
          <div
            className="flex min-h-64 flex-col gap-3 rounded-xl border border-border bg-background p-4"
            aria-live="polite"
          >
            <ChatMessage role="system">{INTRO}</ChatMessage>

            {messages.map((message, index) => (
              <ChatMessage key={index} role={message.role}>
                {message.texte}
                {message.role === "bot" && (
                  <>
                    {message.sources?.length > 0 && (
                      <span className="mt-2 block text-xs text-muted">
                        Données consultées : {message.sources.map(libelleSource).join(", ")}
                      </span>
                    )}
                    <ReportAnswer identifiant={message.identifiant} />
                  </>
                )}
              </ChatMessage>
            ))}

            {enCours && (
              <ChatMessage role="bot">
                <span role="status">Consultation des données…</span>
              </ChatMessage>
            )}

            {erreur && (
              <p
                role="alert"
                className="rounded-lg border border-warning-bg bg-warning-bg p-3 text-sm text-warning-fg"
              >
                {erreur}
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              envoyer(question);
            }}
            className="flex items-start gap-2"
          >
            <div className="flex-1">
              <label htmlFor="question" className="sr-only">
                Votre question
              </label>
              <Input
                id="question"
                ref={champ}
                value={question}
                maxLength={LONGUEUR_MAX_QUESTION}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Posez votre question sur le réseau cyclable…"
              />
              <p className="mt-1 text-right text-xs text-muted">
                {question.length} / {LONGUEUR_MAX_QUESTION}
              </p>
            </div>
            <Button type="submit" disabled={enCours || !question.trim()}>
              {enCours ? "Envoi…" : "Envoyer"}
            </Button>
          </form>
        </div>

        <SuggestionChips suggestions={SUGGESTIONS} onPick={envoyer} />
      </div>
    </>
  );
}
