import { useEffect, useState } from "react";
import { getLotteryTeams } from "../utils/lotteryPoints";

export default function Standings() {
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [conference, setConference] = useState("All");
  const [gameLogs, setGameLogs] = useState([]);
  const [sortBy, setSortBy] = useState("wins"); // "wins" or "points"

  useEffect(() => {
    Promise.all([
        fetch("http://localhost:8000/standings").then(r => r.json()),
        fetch("http://localhost:8000/gamelogs").then(r => r.json())
    ]).then(([standingsData, logsData]) => {
        const sorted = [...standingsData.standings].sort((a, b) => b.WINS - a.WINS);
        setStandings(sorted);
        setGameLogs(logsData.game_logs);
        setLoading(false);
    }).catch(err => {
        setError(err.message);
        setLoading(false);
    });
    }, []);

    const lotteryTeams = getLotteryTeams(standings, gameLogs);
    const lotteryPointsMap = Object.fromEntries(
    lotteryTeams.map(t => [t.TeamID, t.LotteryPoints])
    );

  const filtered = (conference === "All"
    ? standings
    : standings.filter(t => t.Conference === conference)
    ).sort((a, b) => {
    if (sortBy === "points") {
        const aPoints = lotteryPointsMap[a.TeamID] ?? -1;
        const bPoints = lotteryPointsMap[b.TeamID] ?? -1;
        return bPoints - aPoints;
    }
    return b.WINS - a.WINS;
    });

    

  return (
    <main>
      {/* Conference filter */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {["All", "East", "West"].map(c => (
          <button
            key={c}
            className={`header-tab ${conference === c ? "active" : ""}`}
            onClick={() => setConference(c)}
          >
            {c === "All" ? "All Teams" : c === "East" ? "Eastern" : "Western"}
          </button>
        ))}
      </div>

      <div className="table-wrap">
        {loading && <div className="empty">Loading standings…</div>}
        {error && <div className="error">Error: {error}</div>}
        {!loading && !error && (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>TEAM</th>
                <th>CONF</th>
                <th>W</th>
                <th>L</th>
                <th>PCT</th>
                <th>HOME</th>
                <th>ROAD</th>
                <th>L10</th>
                <th
                    onClick={() => setSortBy(s => s === "points" ? "wins" : "points")}
                    style={{ cursor: "pointer", userSelect: "none", color: sortBy === "points" ? "var(--accent)" : "var(--muted)" }}
                    >
                    LOTTERY POINTS {sortBy === "points" ? "▼" : "↕"}
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr><td colSpan={10} className="empty">No data</td></tr>
              )}
              {filtered.map((team, i) => (
                <tr key={team.TeamID}>
                    <td style={{ color: "var(--muted)", fontWeight: 600 }}>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>
                        {team.TeamCity} {team.TeamName}
                        {team.PlayoffRank >= 9 && (
                            <span style={{ marginLeft: 6, fontSize: 12, color: "var(--danger)", fontWeight: 700 }}>✕</span>
                        )}
                    </td>
                    <td style={{ color: "var(--muted)" }}>{team.Conference}</td>
                    <td style={{ fontWeight: 600 }}>{team.WINS}</td>
                    <td style={{ fontWeight: 600 }}>{team.LOSSES}</td>
                    <td>{team.WinPCT?.toFixed(3)}</td>
                    <td style={{ color: "var(--muted)" }}>{team.HOME}</td>
                    <td style={{ color: "var(--muted)" }}>{team.ROAD}</td>
                    <td style={{ color: "var(--muted)" }}>{team.L10}</td>
                    <td style={{ fontWeight: 600 }}>
                        {team.PlayoffRank >= 9 ? lotteryPointsMap[team.TeamID] : "—"}
                    </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}