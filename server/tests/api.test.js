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

test("GET /gti525/v1/compteurs/ renvoie la collection des compteurs", async () => {
  const res = await request(app).get("/gti525/v1/compteurs/");
  assert.equal(res.status, 200);
  assert.ok(Array.isArray(res.body), "la réponse doit être un tableau");
  assert.ok(res.body.length > 0, "la collection ne doit pas être vide");
  const berri = res.body.find((c) => String(c.id) === ID_CONNU);
  assert.ok(berri, "le compteur de référence doit être présent");
  assert.equal(berri.nom, "Berri1");
});

test("GET /compteurs/:id/passages agrège par jour sur la période demandée", async () => {
  const res = await request(app).get(
    `/gti525/v1/compteurs/${ID_CONNU}/passages?debut=20240601&fin=20240607`,
  );
  assert.equal(res.status, 200);
  assert.equal(res.body.length, 7, "7 jours demandés → 7 lignes agrégées");
  assert.equal(res.body[0].date, "2024-06-01");
  assert.equal(res.body.at(-1).date, "2024-06-07");
  for (const jour of res.body) {
    assert.ok(Number.isInteger(jour.nb_passages) && jour.nb_passages >= 0);
  }
});

test("une date malformée est refusée : 400 et objet { erreur }", async () => {
  const res = await request(app).get(
    `/gti525/v1/compteurs/${ID_CONNU}/passages?debut=2024-06-01&fin=20240607`,
  );
  assert.equal(res.status, 400);
  assert.ok(res.body.erreur, "le corps doit contenir une clé erreur");
  assert.ok(!res.text.includes(" at "), "aucune stack trace ne doit fuiter");
});

test("un compteur inexistant renvoie 404 et objet { erreur }", async () => {
  const res = await request(app).get(
    "/gti525/v1/compteurs/999999999/passages?debut=20240601&fin=20240607",
  );
  assert.equal(res.status, 404);
  assert.match(res.body.erreur, /introuvable/i);
});
