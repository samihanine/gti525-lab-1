import { Router } from "express";
import * as controleur from "../controllers/poi.js";

/** Route /gti525/v1/pointsdinteret : poi.csv converti en JSON (T4.3). */
const router = Router();

router.get("/pointsdinteret", controleur.listerPointsDinteret);

export default router;
