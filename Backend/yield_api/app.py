import os
import threading
import time
from collections import defaultdict, deque
from pathlib import Path

import joblib
import pandas as pd
from category_encoders.ordinal import OrdinalEncoder
from fastapi import Depends, FastAPI, HTTPException, Query, Request, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parent
MODELS_DIR = BASE_DIR / "models"

# Compatibility shim for pickles created with older category_encoders.
if not hasattr(OrdinalEncoder, "index_start"):
    OrdinalEncoder.index_start = 1

model = joblib.load(MODELS_DIR / "xgb_yield_model.pkl")
encoder = joblib.load(MODELS_DIR / "target_encoder.pkl")
if not hasattr(encoder, "min_group_lumping_"):
    encoder.min_group_lumping_ = {}
if hasattr(encoder, "ordinal_encoder") and encoder.ordinal_encoder is not None:
    if not hasattr(encoder.ordinal_encoder, "min_group_lumping_"):
        encoder.ordinal_encoder.min_group_lumping_ = {}
    if not hasattr(encoder.ordinal_encoder, "index_start"):
        encoder.ordinal_encoder.index_start = 1

RATE_LIMIT_REQUESTS = int(os.getenv("RATE_LIMIT_PER_MIN", "30"))
RATE_LIMIT_WINDOW_SEC = 60.0
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)
_rate_lock = threading.Lock()


def rate_limit(request: Request) -> None:
    """Sliding-window per-IP rate limit to protect the free-tier container."""
    forwarded_for = request.headers.get("x-forwarded-for", "")
    client_ip = (
        forwarded_for.split(",")[0].strip()
        if forwarded_for
        else (request.client.host if request.client else "unknown")
    )
    now = time.monotonic()
    cutoff = now - RATE_LIMIT_WINDOW_SEC

    with _rate_lock:
        bucket = _rate_buckets[client_ip]
        while bucket and bucket[0] < cutoff:
            bucket.popleft()
        if len(bucket) >= RATE_LIMIT_REQUESTS:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Rate limit exceeded. Please wait a minute before trying again.",
            )
        bucket.append(now)


app = FastAPI(
    title="Crop Yield Predictor API",
    version="1.0.0",
    description="XGBoost crop yield prediction API.",
)

raw_origins = os.getenv("CORS_ORIGINS", "*")
allow_origins = [o.strip() for o in raw_origins.split(",") if o.strip()] or ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=allow_origins != ["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["Content-Security-Policy"] = "frame-ancestors 'self' https://huggingface.co"
    response.headers["Referrer-Policy"] = "no-referrer"
    return response


class UserInput(BaseModel):
    Soil_Type: str = Field(..., min_length=1, max_length=64)
    Crop: str = Field(..., min_length=1, max_length=64)
    Rainfall_mm: float = Field(..., ge=0, le=5000)
    Temperature_Celsius: float = Field(..., ge=-20, le=65)
    Fertilizer_Used: bool
    Irrigation_Used: bool
    Weather_Condition: str = Field(..., min_length=1, max_length=64)
    Days_to_Harvest: int = Field(..., ge=1, le=365)


def preprocess_user_input(input_dict: dict):
    df = pd.DataFrame([input_dict])
    df["Fertilizer_Used"] = df["Fertilizer_Used"].astype(int)
    df["Irrigation_Used"] = df["Irrigation_Used"].astype(int)

    expected_cols = [
        "Soil_Type",
        "Crop",
        "Rainfall_mm",
        "Temperature_Celsius",
        "Fertilizer_Used",
        "Irrigation_Used",
        "Weather_Condition",
        "Days_to_Harvest",
    ]
    df = df[expected_cols]
    return encoder.transform(df)


@app.get("/")
def root():
    return {
        "name": "Crop Yield Predictor API",
        "status": "running",
        "health": "/health",
        "docs": "/docs",
    }


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/predict", dependencies=[Depends(rate_limit)])
def predict_yield(user_input: UserInput):
    input_dict = user_input.model_dump()
    x_encoded = preprocess_user_input(input_dict)
    prediction = float(model.predict(x_encoded)[0])
    return {"predicted_yield": round(prediction, 2)}


@app.get("/yield-data", dependencies=[Depends(rate_limit)])
def yield_data(
    soil: str = Query(..., min_length=1, max_length=64),
    crop: str = Query(..., min_length=1, max_length=64),
):
    """Return predicted yield curve across temperatures for the given soil and crop."""
    temps = [15, 20, 25, 30, 35, 40]
    rows = [
        {
            "Soil_Type": soil,
            "Crop": crop,
            "Rainfall_mm": 500.0,
            "Temperature_Celsius": float(t),
            "Fertilizer_Used": 1,
            "Irrigation_Used": 1,
            "Weather_Condition": "Sunny",
            "Days_to_Harvest": 110,
        }
        for t in temps
    ]
    df = pd.DataFrame(rows)
    preds = model.predict(encoder.transform(df))
    return {
        "data": [
            {"Temperature_Celsius": t, "Yield_tons_per_hectare": round(float(p), 2)}
            for t, p in zip(temps, preds)
        ]
    }
