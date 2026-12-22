import json
import sys
import unittest
from pathlib import Path


BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND_DIR))

import app as backend_app


class SentimentApiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        backend_app.app.config["TESTING"] = True
        cls.client = backend_app.app.test_client()

    def test_existing_model_predicts_requested_examples(self):
        negative = self.client.post(
            "/api/predict",
            json={"text": "My flight was cancelled and nobody helped me"},
        )
        positive = self.client.post(
            "/api/predict",
            json={"text": "Thank you, great flight and friendly crew"},
        )
        neutral = self.client.post(
            "/api/predict",
            json={"text": "What time does the flight leave?"},
        )

        self.assertEqual(negative.status_code, 200)
        self.assertEqual(negative.get_json()["sentiment"], "negative")
        self.assertEqual(positive.get_json()["sentiment"], "positive")
        self.assertEqual(neutral.get_json()["sentiment"], "neutral")

    def test_prediction_validation(self):
        empty = self.client.post("/api/predict", json={"text": "  "})
        too_long = self.client.post("/api/predict", json={"text": "x" * 501})
        malformed = self.client.post(
            "/api/predict",
            data=json.dumps({"text": 123}),
            content_type="application/json",
        )

        self.assertEqual(empty.status_code, 400)
        self.assertEqual(too_long.status_code, 400)
        self.assertEqual(malformed.status_code, 400)

    def test_dataset_analytics_match_source_csv(self):
        stats = self.client.get("/api/stats").get_json()
        airline_response = self.client.get("/api/airlines").get_json()
        reasons = self.client.get("/api/negative-reasons").get_json()

        self.assertEqual(stats["total_tweets"], 14640)
        self.assertEqual(stats["negative_tweets"], 9178)
        self.assertEqual(stats["neutral_tweets"], 3099)
        self.assertEqual(stats["positive_tweets"], 2363)
        self.assertEqual(len(airline_response["airlines"]), 6)
        self.assertGreater(len(reasons["reasons"]), 0)
        self.assertEqual(reasons["reasons"][0]["reason"], "Customer Service Issue")

    def test_health_and_cors(self):
        health = self.client.get("/api/health")
        cors = self.client.get(
            "/api/health", headers={"Origin": "http://localhost:5173"}
        )

        self.assertEqual(health.status_code, 200)
        self.assertTrue(health.get_json()["model_available"])
        self.assertEqual(
            cors.headers.get("Access-Control-Allow-Origin"),
            "http://localhost:5173",
        )


if __name__ == "__main__":
    unittest.main()
