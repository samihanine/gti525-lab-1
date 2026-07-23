import { Router } from "express";
import * as controleur from "../controllers/auth.js";
import { exigerJeton } from "../middlewares/authentification.js";

/** Routes d'authentification locale (T4.1) : /auth/inscription, /auth/connexion. */
const router = Router();

router.post("/auth/inscription", controleur.inscription);
router.post("/auth/connexion", controleur.connexion);
router.get("/auth/moi", exigerJeton, controleur.moi);

export default router;
