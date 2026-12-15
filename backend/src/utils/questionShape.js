// include options in the right order
export const optionsInclude = { options: { orderBy: { position: "asc" } } };

// DB question with Option rows -> shape the frontend uses: options: string[], correctIndex
export function toQuestionDto(question) {
  const { options, ...rest } = question;
  return {
    ...rest,
    options: options.map((option) => option.text),
    correctIndex: options.findIndex((option) => option.isCorrect),
  };
}

// ["a", "b", "c", "d"] + correctIndex -> rows for a Prisma nested create
export function toOptionRows(options, correctIndex) {
  return options.map((text, position) => ({ text, position, isCorrect: position === correctIndex }));
}