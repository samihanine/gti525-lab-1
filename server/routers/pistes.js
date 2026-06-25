import { Router } from "express";
import * as controleur from "../controllers/pistes.js";

/** Route /gti525/v1/pistes : le réseau cyclable en GeoJSON (T4.3). */
const router = Router();

router.get("/pistes", controleur.listerPistes);

export default router;
