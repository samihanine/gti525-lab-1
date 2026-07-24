import { Router } from "express";
import * as controleur from "../controllers/poi.js";
import { exigerJeton } from "../middlewares/authentification.js";

/**
 * Routes /gti525/v1/pointsdinteret. La lecture est publique ; l'écriture exige
 * un jeton valide (T2.5, T4.3) — la protection est déclarée route par route,
 * elle est donc visible ici.
 */
const router = Router();

router.get("/pointsdinteret", controleur.listerPointsDinteret);
router.get("/pointsdinteret/:id", controleur.trouverPointDinteret);

router.post("/pointsdinteret", exigerJeton, controleur.creerPointDinteret);
router.put("/pointsdinteret/:id", exigerJeton, controleur.modifierPointDinteret);
router.delete("/pointsdinteret/:id", exigerJeton, controleur.supprimerPointDinteret);

export default router;
