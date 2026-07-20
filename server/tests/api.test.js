import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../app.js";

/**
 * Tests fonctionnels de l'API (C4, T5.A.4) — exécution : bun run test.
 * Prérequis : la base SQLite doit exister (bun run db:import).
 * Le compteur 100003032 (Berri1, actif depuis 2010) sert de référence : il a
 * des passages sur toute la période 2022-2026 du jeu de données.
 */
const ID_CONNU = "100003032";

test("GET /compteurs renvoie une page enveloppée { donnees, total, page, limite }", async () => {
  const res = await request(app).get("/gti525/v1/compteurs?limite=100");
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.donnees), "donnees doit être un tableau");
  assert.equal(res.body.page, 1);
  assert.equal(res.body.limite, 100);
  assert.equal(res.body.donnees.length, res.body.total);
  const berri = res.body.donnees.find((c) => String(c.id) === ID_CONNU);
  assert.ok(berri, "le compteur de référence doit être présent");
  assert.equal(berri.nom, "Berri1");
});

test("GET /compteurs pagine et filtre par la base", async () => {
  const page1 = await request(app).get("/gti525/v1/compteurs?limite=5&page=1");
  const page2 = await request(app).get("/gti525/v1/compteurs?limite=5&page=2");
  assert.equal(page1.body.donnees.length, 5);
  assert.notEqual(page1.body.donnees[0].id, page2.body.donnees[0].id);
  assert.equal(page1.body.total, page2.body.total);

  const filtre = await request(app).get("/gti525/v1/compteurs?nom=Berri&limite=100");
  assert.ok(filtre.body.total > 0);
  assert.ok(filtre.body.total < page1.body.total, "le filtre doit réduire le total");
  for (const c of filtre.body.donnees) assert.match(c.nom, /Berri/i);
});

test("GET /compteurs/:id renvoie un compteur, 404 sinon", async () => {
  const trouve = await request(app).get(`/gti525/v1/compteurs/${ID_CONNU}`);
  assert.equal(trouve.status, 200);
  assert.equal(trouve.body.nom, "Berri1");
  assert.ok(!("passages" in trouve.body), "la fiche ne contient pas les passages");

  const absent = await request(app).get("/gti525/v1/compteurs/999999999");
  assert.equal(absent.status, 404);
  assert.match(absent.body.erreur, /introuvable/i);
});

test("GET /pointsdinteret pagine et filtre par type et arrondissement", async () => {
  const page = await request(app).get("/gti525/v1/pointsdinteret?limite=10");
  assert.equal(page.status, 200);
  assert.equal(page.body.donnees.length, 10);
  assert.ok(page.body.total > 10);
  assert.deepEqual(page.body.types, ["fontaine"]);

  const filtre = await request(app).get(
    "/gti525/v1/pointsdinteret?arrondissement=Ville-Marie&limite=1000",
  );
  assert.ok(filtre.body.total > 0);
  assert.ok(filtre.body.total < page.body.total);
  for (const p of filtre.body.donnees) assert.equal(p.arrondissement, "Ville-Marie");
});

test("GET /pistes renvoie une FeatureCollection filtrable", async () => {
  const tout = await request(app).get("/gti525/v1/pistes?categorie=rev");
  assert.equal(tout.status, 200);
  assert.equal(tout.body.type, "FeatureCollection");
  assert.ok(tout.body.features.length > 0);
  assert.equal(tout.body.features[0].type, "Feature");
  assert.ok(tout.body.features[0].geometry.coordinates.length > 0);

  const arrondissement = await request(app).get(
    "/gti525/v1/pistes?categorie=rev&arrondissement=Ville-Marie",
  );
  assert.ok(arrondissement.body.features.length > 0);
  assert.ok(arrondissement.body.features.length < tout.body.features.length);

  const invalide = await request(app).get("/gti525/v1/pistes?categorie=autoroute");
  assert.equal(invalide.status, 400);
  assert.match(invalide.body.erreur, /categorie/);
});

test("GET /gti525/v1/ documente les points de terminaison", async () => {
  const res = await request(app).get("/gti525/v1/");
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body.pointsDeTerminaison));
  for (const p of res.body.pointsDeTerminaison) {
    assert.ok(p.methode && p.chemin && p.description, "verbe, chemin et description requis");
  }
});

test("GET /compteurs/:id/passages agrège par jour sur la période demandée", async () => {
  const res = await request(app).get(
    `/gti525/v1/compteurs/${ID_CONNU}/passages?debut=2024-06-01&fin=2024-06-07`,
  );
  assert.equal(res.status, 200);
  assert.equal(res.body.length, 7, "7 jours demandés → 7 lignes agrégées");
  assert.equal(res.body[0].date, "2024-06-01");
  assert.equal(res.body.at(-1).date, "2024-06-07");
  for (const jour of res.body) {
    assert.ok(Number.isInteger(jour.nb_passages) && jour.nb_passages >= 0);
  }
});

test("l'intervalle semaine et mois regroupe les mêmes passages (T2.3)", async () => {
  const url = (intervalle) =>
    `/gti525/v1/compteurs/${ID_CONNU}/passages?debut=2024-06-01&fin=2024-08-31&intervalle=${intervalle}`;
  const somme = (lignes) => lignes.reduce((t, l) => t + l.nb_passages, 0);

  const jour = await request(app).get(url("jour"));
  const semaine = await request(app).get(url("semaine"));
  const mois = await request(app).get(url("mois"));

  assert.equal(mois.body.length, 3, "juin, juillet, août");
  assert.deepEqual(
    mois.body.map((m) => m.date),
    ["2024-06-01", "2024-07-01", "2024-08-01"],
  );
  assert.ok(semaine.body.length > mois.body.length);
  assert.ok(jour.body.length > semaine.body.length);
  assert.equal(somme(semaine.body), somme(jour.body), "aucun passage perdu");
  assert.equal(somme(mois.body), somme(jour.body), "aucun passage perdu");

  const invalide = await request(app).get(url("trimestre"));
  assert.equal(invalide.status, 400);
  assert.match(invalide.body.erreur, /intervalle/);
});

test("une date malformée est refusée : 400 et objet { erreur }", async () => {
  const res = await request(app).get(
    `/gti525/v1/compteurs/${ID_CONNU}/passages?debut=2024-02-31&fin=2024-06-07`,
  );
  assert.equal(res.status, 400);
  assert.ok(res.body.erreur, "le corps doit contenir une clé erreur");
  assert.ok(!res.text.includes(" at "), "aucune stack trace ne doit fuiter");
});

test("un compteur inexistant renvoie 404 et objet { erreur }", async () => {
  const res = await request(app).get(
    "/gti525/v1/compteurs/999999999/passages?debut=2024-06-01&fin=2024-06-07",
  );
  assert.equal(res.status, 404);
  assert.match(res.body.erreur, /introuvable/i);
});

test("les pistes populaires renvoient le classement qui les justifie (T3.2)", async () => {
  const res = await request(app).get(
    "/gti525/v1/pistes?populaireDebut=2024-06-01&populaireFin=2024-06-30",
  );
  assert.equal(res.status, 200);
  assert.equal(res.body.type, "FeatureCollection");
  assert.equal(res.body.arrondissementsPopulaires.length, 3);

  const ratios = res.body.arrondissementsPopulaires.map((a) => a.passagesParCompteur);
  assert.deepEqual(ratios, [...ratios].sort((a, b) => b - a), "classement décroissant");
  for (const a of res.body.arrondissementsPopulaires) {
    assert.ok(a.compteurs > 0 && a.passages > 0);
    assert.equal(a.passagesParCompteur, Math.round(a.passages / a.compteurs));
  }

  const tout = await request(app).get("/gti525/v1/pistes");
  assert.ok(res.body.features.length > 0);
  assert.ok(res.body.features.length < tout.body.features.length);

  const incomplet = await request(app).get("/gti525/v1/pistes?populaireDebut=2024-06-01");
  assert.equal(incomplet.status, 400);
  assert.match(incomplet.body.erreur, /ensemble/);
});
