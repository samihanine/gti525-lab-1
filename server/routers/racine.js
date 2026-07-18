import { Router } from "express";
import * as controleur from "../controllers/racine.js";

/** Racine auto-documentée de l'API (T1.1). */
const router = Router();

router.get("/", controleur.documentation);

export default router;
