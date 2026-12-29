"""The backend. The website sends the weather, and the trained model answers with solar units."""
import sys
from datetime import date
from pathlib import Path

import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel, Field

# The model and its code are in the ml folder
sys.path.append(str(Path(__file__).resolve().parent.parent / "ml"))
from predict import units_per_kw

app = FastAPI(title="SuryaSense")


class Day(BaseModel):
    """Weather of one day. FastAPI refuses values outside these limits."""
    date: date
    sun: float = Field(ge=0, le=12)  # kWh per square metre on flat ground
    temp: float = Field(ge=-30, le=60)  # average, in Celsius
    temp_max: float = Field(ge=-30, le=60)
    humidity: float = Field(ge=0, le=100)  # percent
    wind: float = Field(ge=0, le=60)  # metres per second, 2 metres above the ground
    rain: float = Field(ge=0, le=2000)  # mm


class Question(BaseModel):
    latitude: float = Field(ge=6, le=38)  # India
    days: list[Day] = Field(min_length=1, max_length=16)


@app.get("/api/health")
def health():
    return {"ok": True}


@app.post("/api/predict")
def predict(question: Question):
    """Units that 1 kW of clean panels makes on each day."""
    days = pd.DataFrame([day.model_dump() for day in question.days])
    units = units_per_kw(days, question.latitude)
    return {"units": [round(float(u), 2) for u in units]}
