export function getLotteryTeams(standings, gameLogs) {
  if (!standings?.length || !gameLogs?.length) return [];
  const lotteryTeamIDs = new Set(
    standings
      .filter(t => t.PlayoffRank >= 9)
      .map(t => t.TeamID)
  );

  // Build a map of TeamID -> WINS from standings
  const winsMap = Object.fromEntries(
    standings.map(t => [t.TeamID, t.WINS])
  );

  // Build a map of TeamID -> total lottery points from game logs
  const pointsMap = {};

  for (const game of gameLogs) {
    if (!lotteryTeamIDs.has(game.TEAM_ID)) continue;
    if (game.WL !== "W") continue;

    // Find the opponent's TEAM_ID from the same game
    const opponentGame = gameLogs.find(
      g => g.GAME_ID === game.GAME_ID && g.TEAM_ID !== game.TEAM_ID
    );

    if (!opponentGame) continue;

    const teamWins = winsMap[game.TEAM_ID] ?? 0;
    const opponentWins = winsMap[opponentGame.TEAM_ID] ?? 0;
    if (opponentWins <= teamWins) continue;

    pointsMap[game.TEAM_ID] = (pointsMap[game.TEAM_ID] ?? 0) + opponentWins;
  }

  return standings
    .filter(t => t.PlayoffRank >= 9)
    .map(t => ({
      ...t,
      LotteryPoints: parseFloat(((pointsMap[t.TeamID] ?? 0) / (t.WINS || 1)).toFixed(2))
    }))
    .sort((a, b) => a.LotteryPoints - b.LotteryPoints);
}