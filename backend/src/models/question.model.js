import { prisma } from "../providers/prisma.provider.js";
import { HttpError } from "../utils/httpError.js";
import { optionsInclude, toQuestionDto, toOptionRows } from "../utils/questionShape.js";

export class QuestionModel {
  static async getCategories() {
    const groups = await prisma.question.groupBy({
      by: ["category"],
      where: { active: true },
      _count: { _all: true },
      orderBy: { category: "asc" },
    });
    return groups.map((g) => ({ category: g.category, count: g._count._all }));
  }

  static async getAll({ category } = {}) {
    const questions = await prisma.question.findMany({
      where: { active: true, ...(category ? { category } : {}) },
      include: optionsInclude,
      orderBy: [{ category: "asc" }, { statement: "asc" }],
    });
    return questions.map(toQuestionDto);
  }

  // used by the resourceExists middleware: record or null
  static async findActive(id) {
    return await prisma.question.findFirst({ where: { id, active: true } });
  }

  static async getById(id) {
    const question = await prisma.question.findFirst({ where: { id, active: true }, include: optionsInclude });
    if (!question) {
      throw new HttpError(404, "Pregunta no encontrada");
    }
    return toQuestionDto(question);
  }

  static async create({ options, correctIndex, ...fields }) {
    const question = await prisma.question.create({
      data: { ...fields, options: { create: toOptionRows(options, correctIndex) } },
      include: optionsInclude,
    });
    return toQuestionDto(question);
  }

  // options are updated in place same position, so old games keep their links
  // existence is checked by the questionExists middleware in the routes
  static async update(id, { options, correctIndex, ...fields }) {
    await prisma.$transaction(async (tx) => {
      if (Object.keys(fields).length > 0) {
        await tx.question.update({ where: { id }, data: fields });
      }
      if (options) {
        for (const [position, text] of options.entries()) {
          await tx.option.update({
            where: { questionId_position: { questionId: id, position } },
            data: { text },
          });
        }
      }
      if (correctIndex !== undefined) {
        await tx.option.updateMany({ where: { questionId: id }, data: { isCorrect: false } });
        await tx.option.update({
          where: { questionId_position: { questionId: id, position: correctIndex } },
          data: { isCorrect: true },
        });
      }
    });

    return QuestionModel.getById(id);
  }

  static async remove(id) {
    await prisma.question.update({ where: { id }, data: { active: false } });
  }
}