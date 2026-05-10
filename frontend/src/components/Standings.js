import { useEffect, useState } from "react";

export default function Standings() {
  const [standings, setStandings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [conference, setConference] = useState("All");

  useEffect(() => {
    fetch("http://localhost:8000/standings")
      .then(res => res.json())
      .then(data => {
        // Sort by wins descending
        const sorted = [...data.standings].sort((a, b) => b.WINS - a.WINS);
        setStandings(sorted);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const filtered = conference === "All"
    ? standings
    : standings.filter(t => t.Conference === conference);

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
                <th>STRK</th>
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
                  </td>
                  <td style={{ color: "var(--muted)" }}>{team.Conference}</td>
                  <td style={{ fontWeight: 600 }}>{team.WINS}</td>
                  <td style={{ fontWeight: 600 }}>{team.LOSSES}</td>
                  <td>{team.WinPCT?.toFixed(3)}</td>
                  <td style={{ color: "var(--muted)" }}>{team.HOME}</td>
                  <td style={{ color: "var(--muted)" }}>{team.ROAD}</td>
                  <td style={{ color: "var(--muted)" }}>{team.L10}</td>
                  <td>{team.strCurrentStreak}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}