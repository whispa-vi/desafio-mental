import { HttpError } from "../utils/httpError.js";

// checks that the :id in the URL exists before the controller runs
// findById(id, req) -> record or null; the record is saved in req.resource
export function resourceExists(findById, notFoundMessage = "Recurso no encontrado") {
  return async (req, res, next) => {
    const resource = await findById(req.params.id, req);
    if (!resource) {
      throw new HttpError(404, notFoundMessage);
    }
    req.resource = resource;
    next();
  };
}
