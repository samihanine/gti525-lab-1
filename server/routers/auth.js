import { Router } from "express";
import * as controleur from "../controllers/auth.js";
import { exigerJeton } from "../middlewares/authentification.js";
import { limiterDebit } from "../middlewares/limiteDebit.js";

/** Routes d'authentification locale (T4.1) : /auth/inscription, /auth/connexion. */
const router = Router();

// Les deux routes qui manipulent des mots de passe sont limitées en débit :
// bcrypt à 12 rounds rend chaque essai coûteux pour le serveur, et une rafale
// d'essais est le premier signe d'une attaque par dictionnaire.
const limiteAuth = limiterDebit({
  nom: "auth",
  maximum: 20,
  fenetreMs: 5 * 60 * 1000,
});

router.post("/auth/inscription", limiteAuth, controleur.inscription);
router.post("/auth/connexion", limiteAuth, controleur.connexion);
router.get("/auth/moi", exigerJeton, controleur.moi);

export default router;
