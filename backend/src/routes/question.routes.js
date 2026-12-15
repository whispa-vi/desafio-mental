import { Router } from "express";
import { Role } from "@prisma/client";
import { QuestionController } from "../controllers/question.controller.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { validate } from "../middlewares/validate.js";
import { resourceExists } from "../middlewares/resourceExists.js";
import { QuestionModel } from "../models/question.model.js";
import { createQuestionSchema, updateQuestionSchema } from "../dtos/question.dto.js";

export const questionRoutes = Router();

const onlyAdmin = [authenticate, authorize(Role.ADMIN)];
// 404 if the question does not exist (or was deleted)
const questionExists = resourceExists(QuestionModel.findActive, "Pregunta no encontrada");

// any logged in user: categories + question count
questionRoutes.get("/categories", authenticate, QuestionController.getCategories);

// ADMIN only: manage the question bank
questionRoutes.get("/", onlyAdmin, QuestionController.getAll);
questionRoutes.get("/:id", onlyAdmin, questionExists, QuestionController.getById);
questionRoutes.post("/", onlyAdmin, validate(createQuestionSchema), QuestionController.create);
questionRoutes.put("/:id", onlyAdmin, questionExists, validate(updateQuestionSchema), QuestionController.update);
questionRoutes.delete("/:id", onlyAdmin, questionExists, QuestionController.remove);
