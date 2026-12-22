import logging
import os
import pickle
from pathlib import Path

import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS

from utils.preprocessing import clean


BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "model" / "sentiment_model.pkl"
DATA_PATH = BASE_DIR / "data" / "Tweets.csv"
SENTIMENTS = ("negative", "neutral", "positive")
REQUIRED_COLUMNS = {"text", "airline", "airline_sentiment", "negativereason", "tweet_created"}

app = Flask(__name__)
allowed_origins = [
    origin.strip()
    for origin in os.environ.get(
        "FRONTEND_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]
CORS(app, resources={r"/api/*": {"origins": allowed_origins}})
app.config["MAX_CONTENT_LENGTH"] = 64 * 1024
app.logger.setLevel(logging.INFO)

MODEL = None
DATAFRAME = None
MODEL_LOAD_ERROR = None
DATA_LOAD_ERROR = None


def load_model():
    global MODEL, MODEL_LOAD_ERROR
    try:
        with MODEL_PATH.open("rb") as model_file:
            MODEL = pickle.load(model_file)
    except Exception as exc:
        MODEL_LOAD_ERROR = str(exc)
        app.logger.exception("Unable to load the existing sentiment model at %s", MODEL_PATH)


def load_dataset():
    global DATAFRAME, DATA_LOAD_ERROR
    try:
        dataset = pd.read_csv(DATA_PATH)
        missing_columns = REQUIRED_COLUMNS.difference(dataset.columns)
        if missing_columns:
            raise ValueError(f"Dataset is missing required columns: {', '.join(sorted(missing_columns))}")
        DATAFRAME = dataset
    except Exception as exc:
        DATA_LOAD_ERROR = str(exc)
        app.logger.exception("Unable to load the airline tweet dataset at %s", DATA_PATH)


def require_dataset():
    if DATAFRAME is None:
        return jsonify({"success": False, "error": "The airline dataset is unavailable."}), 503
    return None


def sentiment_counts(frame):
    values = frame["airline_sentiment"].value_counts()
    return {sentiment: int(values.get(sentiment, 0)) for sentiment in SENTIMENTS}


def dataset_stats():
    counts = sentiment_counts(DATAFRAME)
    total = int(sum(counts.values()))
    percentages = {
        sentiment: round((count / total * 100), 2) if total else 0
        for sentiment, count in counts.items()
    }

    timestamps = pd.to_datetime(DATAFRAME["tweet_created"], errors="coerce", utc=True)
    timeline_frame = DATAFRAME.assign(_created_date=timestamps.dt.strftime("%Y-%m-%d"))
    timeline_frame = timeline_frame.dropna(subset=["_created_date"])
    timeline_groups = (
        timeline_frame.groupby(["_created_date", "airline_sentiment"])
        .size()
        .unstack(fill_value=0)
        .reindex(columns=SENTIMENTS, fill_value=0)
        .sort_index()
    )
    timeline = [
        {
            "date": date,
            **{sentiment: int(row[sentiment]) for sentiment in SENTIMENTS},
        }
        for date, row in timeline_groups.iterrows()
    ]
    return {
        "total_tweets": total,
        "negative_tweets": counts["negative"],
        "neutral_tweets": counts["neutral"],
        "positive_tweets": counts["positive"],
        "percentages": percentages,
        "timeline": timeline,
    }


def airline_statistics():
    grouped = (
        DATAFRAME.dropna(subset=["airline"])
        .groupby(["airline", "airline_sentiment"])
        .size()
        .unstack(fill_value=0)
        .reindex(columns=SENTIMENTS, fill_value=0)
    )
    airlines = []
    for airline, row in grouped.iterrows():
        counts = {sentiment: int(row[sentiment]) for sentiment in SENTIMENTS}
        total = sum(counts.values())
        airlines.append(
            {
                "airline": str(airline),
                "total_tweets": total,
                **counts,
                "percentages": {
                    sentiment: round(counts[sentiment] / total * 100, 2) if total else 0
                    for sentiment in SENTIMENTS
                },
            }
        )
    airlines.sort(key=lambda item: item["total_tweets"], reverse=True)
    return airlines


def negative_reasons(airline=None):
    negatives = DATAFRAME.loc[DATAFRAME["airline_sentiment"].eq("negative")]
    if airline is not None:
        negatives = negatives.loc[negatives["airline"].eq(airline)]
    reasons = negatives["negativereason"].dropna().astype(str).str.strip()
    reasons = reasons.loc[reasons.ne("")]
    counts = reasons.value_counts()
    total_with_reason = int(counts.sum())
    return [
        {
            "reason": str(reason),
            "count": int(count),
            "percentage": round(int(count) / total_with_reason * 100, 2)
            if total_with_reason
            else 0,
        }
        for reason, count in counts.items()
    ]


load_model()
load_dataset()


@app.get("/api/health")
def health():
    healthy = MODEL is not None and DATAFRAME is not None
    return jsonify(
        {
            "success": healthy,
            "status": "ok" if healthy else "degraded",
            "model_available": MODEL is not None,
            "dataset_available": DATAFRAME is not None,
            "dataset_records": int(len(DATAFRAME)) if DATAFRAME is not None else 0,
            "model_error": MODEL_LOAD_ERROR,
            "dataset_error": DATA_LOAD_ERROR,
        }
    ), (200 if healthy else 503)


@app.get("/api/stats")
def stats():
    unavailable = require_dataset()
    if unavailable:
        return unavailable
    return jsonify({"success": True, **dataset_stats()})


@app.get("/api/airlines")
def airlines():
    unavailable = require_dataset()
    if unavailable:
        return unavailable
    return jsonify(
        {
            "success": True,
            "total_tweets": int(len(DATAFRAME)),
            "airlines": airline_statistics(),
        }
    )


@app.get("/api/negative-reasons")
def negative_reason_stats():
    unavailable = require_dataset()
    if unavailable:
        return unavailable
    airline = request.args.get("airline")
    if airline:
        known_airlines = set(DATAFRAME["airline"].dropna().astype(str))
        if airline not in known_airlines:
            return jsonify({"success": False, "error": "Unknown airline."}), 400
    reasons = negative_reasons(airline)
    return jsonify({"success": True, "airline": airline, "reasons": reasons})


@app.post("/api/predict")
def predict():
    if MODEL is None:
        return jsonify(
            {
                "success": False,
                "error": "The existing sentiment model is unavailable. See the README for setup guidance.",
            }
        ), 503
    if not request.is_json:
        return jsonify({"success": False, "error": "Request body must be JSON."}), 400
    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or not isinstance(payload.get("text"), str):
        return jsonify({"success": False, "error": 'Provide a string in the "text" field.'}), 400

    text = payload["text"]
    if not text.strip():
        return jsonify({"success": False, "error": "Tweet text cannot be empty."}), 400
    if len(text) > 500:
        return jsonify({"success": False, "error": "Tweet text must be 500 characters or fewer."}), 400

    cleaned_text = clean(text)
    try:
        sentiment = str(MODEL.predict([cleaned_text])[0])
    except Exception:
        app.logger.exception("Prediction failed")
        return jsonify({"success": False, "error": "Prediction failed. Please try again."}), 500
    return jsonify(
        {
            "success": True,
            "text": text,
            "cleaned_text": cleaned_text,
            "sentiment": sentiment,
        }
    )


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True, use_reloader=False)
