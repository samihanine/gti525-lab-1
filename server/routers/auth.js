import { Router } from "express";
import * as controleur from "../controllers/auth.js";

/** Routes d'authentification locale (T4.1) : /auth/inscription, /auth/connexion. */
const router = Router();

router.post("/auth/inscription", controleur.inscription);
router.post("/auth/connexion", controleur.connexion);

export default router;
