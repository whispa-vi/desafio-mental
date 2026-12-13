// game rules, same as Parcial I
export const SECONDS_PER_QUESTION = 15;
export const PAUSE_MS = 2000;
// some slack for network lag: answers are accepted up to 15s + 3s
export const GRACE_MS = 3000;

// Array<Question>, Number, Number -> Array<Question>
// same idea as seleccionarPreguntas from Parcial I: takes `amount` questions in a row
// starting at `start`, wrapping around to the beginning. Returns [] if there aren't enough
export function selectQuestions(questions, amount, start) {
  if (questions.length < amount) {
    return [];
  }
  const selected = [];
  for (let i = 0; i < amount; i++) {
    selected.push(questions[(start + i) % questions.length]);
  }
  return selected;
}

// Number, Number -> Number
export function percentage(correct, total) {
  if (total === 0) {
    return 0;
  }
  return Math.floor((correct * 100) / total);
}

// Number -> String
export function messageForPercentage(value) {
  if (value < 40) {
    return "Necesitás seguir practicando";
  }
  if (value < 70) {
    return "Vas por buen camino";
  }
  if (value < 100) {
    return "¡Excelente desempeño!";
  }
  return "¡Partida perfecta!";
}
