# NBA Draft Lottery Reform

## Getting Started

### Backend
```bash
python -m venv venv
venv\Scripts\Activate
pip install -r requirements.txt
cd backend
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm start
```

---

## Lottery Points Formula

**Version:** 1.0
**Last Updated:** May 2026

---

### Overview

The Lottery Points system is a metric designed to quantify the strength of a lottery team's performance during the regular season. Rather than relying solely on win-loss record, it rewards teams that demonstrated competitive ability against stronger opponents.

---

### Eligibility

A team is considered a **lottery team** if their end-of-season Conference Playoff Rank is greater than or equal to 9, indicating they did not qualify for the playoffs.

---

### Calculation

**Step 1 — Qualify wins**
For each game in the regular season where a lottery team recorded a win, the win is only counted if the opponent's final win total is strictly greater than the lottery team's own final win total. Wins against teams with an equal or inferior record are excluded.

**Step 2 — Accumulate points**
For each qualifying win, the opponent's total regular season win count is added to the lottery team's running points tally.

**Step 3 — Normalise by wins**
The accumulated points total is divided by the lottery team's own regular season win count to produce the final Lottery Points value. If a team has zero wins, their Lottery Points defaults to zero.

$$
\text{Lottery Points} = \frac{\sum_{i \in Q} W_{\text{opp}(i)}}{W_{\text{team}}}
$$

Where $Q$ is the set of qualifying wins, $W_{\text{opp}(i)}$ is the opponent's win total for game $i$, and $W_{\text{team}}$ is the lottery team's total wins.

---

### Interpretation

A higher Lottery Points value indicates a team that consistently defeated opponents with superior records, normalised for their overall level of activity. Teams with low win totals who beat strong opponents will score highly, while teams that accumulated wins predominantly against weaker opponents will score lower.

---

### Limitations

- The formula uses **end-of-season win totals** for both the lottery team and their opponents, rather than win totals at the time each game was played. This means the strength of an opponent is evaluated in hindsight.
- Play-in game results are not factored into playoff eligibility determination.