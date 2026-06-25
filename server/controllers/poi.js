import * as poi from "../models/poi.js";

export function listerPointsDinteret(req, res) {
  res.json(poi.lister());
}
