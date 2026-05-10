from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from nba_api.stats.endpoints import leaguestandings, leaguegamelog
import json
import math
import numpy as np

app = FastAPI()

# Allow React frontend to call this
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Sanitize all float values
def sanitize(obj):
    if isinstance(obj, list):
        return [sanitize(i) for i in obj]
    if isinstance(obj, dict):
        return {k: sanitize(v) for k, v in obj.items()}
    if isinstance(obj, float) and (math.isnan(obj) or math.isinf(obj)):
        return None
    if isinstance(obj, (np.integer,)):
        return int(obj)
    if isinstance(obj, (np.floating,)):
        v = float(obj)
        return None if (math.isnan(v) or math.isinf(v)) else v
    return obj

@app.get("/standings")
def get_standings():
    standings = leaguestandings.LeagueStandings(
        season="2025-26",
        season_type="Regular Season"
    )
    df = standings.standings.get_data_frame()
    records = df.to_dict(orient="records")

    return JSONResponse(content={"standings": sanitize(records)})

from nba_api.stats.endpoints import leaguegamelog

@app.get("/gamelogs")
def get_game_logs():
    logs = leaguegamelog.LeagueGameLog(
        season="2025-26",
        season_type_all_star="Regular Season",
        league_id="00"
    )
    df = logs.league_game_log.get_data_frame()
    records = df.to_dict(orient="records")
    return JSONResponse(content={"game_logs": sanitize(records)})

@app.get("/lottery-debug/{team_name}")
def lottery_debug(team_name: str):
    standings = leaguestandings.LeagueStandings(
        season="2025-26",
        season_type="Regular Season"
    ).standings.get_data_frame()

    logs = leaguegamelog.LeagueGameLog(
        season="2025-26",
        season_type_all_star="Regular Season"
    ).league_game_log.get_data_frame()

    wins_map = dict(zip(standings["TeamID"], standings["WINS"]))

    # Find the team
    team_row = standings[standings["TeamName"].str.lower() == team_name.lower()]
    if team_row.empty:
        return {"error": f"Team '{team_name}' not found"}

    team_id = int(team_row.iloc[0]["TeamID"])
    team_wins = int(team_row.iloc[0]["WINS"])

    team_games = logs[(logs["TEAM_ID"] == team_id) & (logs["WL"] == "W")]

    breakdown = []
    total = 0

    for _, game in team_games.iterrows():
        opponent = logs[
            (logs["GAME_ID"] == game["GAME_ID"]) &
            (logs["TEAM_ID"] != team_id)
        ]
        if opponent.empty:
            continue

        opp_id = int(opponent.iloc[0]["TEAM_ID"])
        opp_name = opponent.iloc[0]["TEAM_NAME"]
        opp_wins = wins_map.get(opp_id, 0)
        qualified = opp_wins > team_wins

        if qualified:
            total += opp_wins

        breakdown.append({
            "date": game["GAME_DATE"],
            "matchup": game["MATCHUP"],
            "opponent": opp_name,
            "opponent_wins": opp_wins,
            "team_wins": team_wins,
            "qualified": qualified,
            "points_awarded": opp_wins if qualified else 0
        })

    return {
        "team": f"{team_row.iloc[0]['TeamCity']} {team_row.iloc[0]['TeamName']}",
        "team_wins": team_wins,
        "total_points": total,
        "final_lottery_points": round(total / team_wins, 2) if team_wins else 0,
        "breakdown": sorted(breakdown, key=lambda x: x["date"])
    }