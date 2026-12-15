// Al: implement pure combined filters and sorting. Never mutate the input.
export function filterAndSortGames(games, filters = {}) {
  // TODO: query, genre, players, duration, gameType, favorites, sort.
  return games.filter(game => game.status === 'owned');
}
