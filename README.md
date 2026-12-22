# TweetSense AI

A responsive sentiment analytics dashboard built around the existing airline-tweet `TfidfVectorizer` + `LinearSVC` pickle and the original `Tweets.csv` dataset. The application does not train a model at startup and does not invent probability estimates: LinearSVC predictions are returned as sentiment labels only.

![TweetSense AI dashboard preview](frontend/public/dashboard-preview.svg)

### Sentiment Analyzer

![TweetSense AI sentiment analyzer preview](frontend/public/analyzer-preview.svg)

## Project layout

```text
TweetSense-AI/
├── backend/
│   ├── app.py
│   ├── model/sentiment_model.pkl
│   ├── data/Tweets.csv
│   ├── requirements.txt
│   ├── utils/preprocessing.py
│   └── tests/test_api.py
└── frontend/
    ├── src/
    ├── package.json
    └── index.html
```

## Run locally

### Backend

From the `TweetSense-AI` folder, create and activate a virtual environment, then install the backend dependencies:

```powershell
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
python backend\app.py
```

The API listens on `http://127.0.0.1:5000`. It loads `backend\model\sentiment_model.pkl` and `backend\data\Tweets.csv` once when the process starts. The original notebook and dataset are in the parent workspace; the notebook's training and save cells can be run there if you need to regenerate the pickle. The backend deliberately reports a model-unavailable error rather than training a replacement if the pickle is missing.

The pickle was created with scikit-learn **1.9.1**, which is pinned in `backend\requirements.txt`. Keep the scikit-learn version consistent with the version used when the model was trained. Pickle files can execute code when loaded; only load model files you trust.

### Frontend

In a second terminal, from `TweetSense-AI\frontend`:

```powershell
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`). Vite proxies `/api` requests to the Flask API. For a separately hosted API, set `VITE_API_URL` to its `/api` base URL and add the frontend origin to `FRONTEND_ORIGINS` for the backend.

### Tests

With the backend dependencies installed:

```powershell
python -m unittest discover -s backend\tests
```

## API

- `GET /api/health` — model and dataset availability
- `GET /api/stats` — dataset counts, distributions, and daily tweet totals
- `GET /api/airlines` — sentiment counts by airline
- `GET /api/negative-reasons?airline=United` — negative-reason counts, optionally filtered by airline
- `POST /api/predict` — classify `{"text":"..."}` using the existing pipeline

The prediction response includes the original and cleaned text plus the predicted sentiment. It does not expose a confidence percentage because `LinearSVC` has no calibrated `predict_proba` output.
