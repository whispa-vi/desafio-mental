import { Router } from "express";
import { GameController } from "../controllers/game.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { validate } from "../middlewares/validate.js";
import { startGameSchema, answerSchema } from "../dtos/game.dto.js";

export const gameRoutes = Router();

// all game routes need a session, users only see their own games
gameRoutes.post("/", authenticate, validate(startGameSchema), GameController.start);
gameRoutes.get("/history", authenticate, GameController.history);
gameRoutes.get("/:id", authenticate, GameController.getResult);
gameRoutes.post("/:id/answers", authenticate, validate(answerSchema), GameController.answer);
gameRoutes.patch("/:id/abandon", authenticate, GameController.abandon);
