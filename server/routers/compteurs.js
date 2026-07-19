import { Router } from "express";
import * as controleur from "../controllers/compteurs.js";

/** Routes /gti525/v1/compteurs (préfixe monté dans index.js). */
const router = Router();

router.get("/compteurs", controleur.listerCompteurs);
router.get("/compteurs/:id", controleur.trouverCompteur);
router.get("/compteurs/:id/passages", controleur.passagesDuCompteur);

export default router;
