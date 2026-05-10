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