import { Prisma } from "@prisma/client";
import { HttpError } from "../utils/httpError.js";

export function notFound(req, res) {
  res.status(404).json({ message: `Ruta no encontrada: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ message: err.message });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "El cuerpo de la petición no es un JSON válido" });
  }
  // Prisma: unique constraint (duplicate record)
  if (err.code === "P2002") {
    const target = String(err.meta?.target ?? "");
    if (target.includes("email")) return res.status(409).json({ message: "El email ya está registrado" });
    if (target.includes("username")) return res.status(409).json({ message: "El nombre de usuario ya está registrado" });
    return res.status(409).json({ message: "Ya existe un registro con esos datos" });
  }
  // Prisma: value too long for the column (e.g. VARCHAR(300))
  if (err.code === "P2000") {
    return res.status(400).json({ message: "Uno de los valores es demasiado largo" });
  }
  if (err.code === "P2025") {
    return res.status(404).json({ message: "Recurso no encontrado" });
  }
  if (err.code === "P2003") {
    return res.status(409).json({ message: "El recurso está en uso y no se puede eliminar" });
  }

  // Prisma: wrong data types sent to the query
  if (err instanceof Prisma.PrismaClientValidationError) {
    return res.status(400).json({ message: "Datos inválidos para la base de datos" });
  }

  console.error(err);
  res.status(500).json({ message: "Error interno del servidor" });
}
