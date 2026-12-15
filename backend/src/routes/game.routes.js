import { Router } from "express";
import { GameController } from "../controllers/game.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { validate } from "../middlewares/validate.js";
import { resourceExists } from "../middlewares/resourceExists.js";
import { GameModel } from "../models/game.model.js";
import { startGameSchema, answerSchema } from "../dtos/game.dto.js";

export const gameRoutes = Router();

// 404 if the game does not exist or belongs to another user
const gameExists = resourceExists(GameModel.findOwnBasic, "Partida no encontrada");

// all game routes need a session, users only see their own games
gameRoutes.post("/", authenticate, validate(startGameSchema), GameController.start);
gameRoutes.get("/history", authenticate, GameController.history);
gameRoutes.get("/:id", authenticate, gameExists, GameController.getResult);
gameRoutes.post("/:id/answers", authenticate, gameExists, validate(answerSchema), GameController.answer);
gameRoutes.patch("/:id/abandon", authenticate, gameExists, GameController.abandon);
