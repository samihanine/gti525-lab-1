import { Router } from "express";
import * as controleur from "../controllers/assistant.js";
import { limiterDebit } from "../middlewares/limiteDebit.js";

/**
 * Routes /gti525/v1/assistant (T6.2). Chaque question déclenche un appel payant
 * à un fournisseur externe : la limite de débit est donc plus stricte ici que
 * sur les routes de données (T4.6).
 */
const router = Router();

const limiteAssistant = limiterDebit({
  maximum: 10,
  fenetreMs: 60_000,
  nom: "assistant",
});

router.post("/assistant", limiteAssistant, controleur.poserQuestion);
router.post("/assistant/signalement", limiteAssistant, controleur.signalerReponse);

export default router;
