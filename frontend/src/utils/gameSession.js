// games started in this tab. in-memory only, so a page reload wipes it
// and the current game ends up abandoned (same as Parcial I)
const activeGames = new Set();

export const gameSession = {
  start: (id) => activeGames.add(id),
  isActive: (id) => activeGames.has(id),
  end: (id) => activeGames.delete(id),
};
