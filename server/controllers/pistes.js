import * as pistes from "../models/pistes.js";

export function listerPistes(req, res) {
  res.json(pistes.lister());
}
