"""
Flask API Server for the AI-Driven Healthcare Appointment No-Show Prediction App.
"""

from __future__ import annotations

import os
import re
from typing import Any

from flask import Flask, jsonify, request, send_from_directory

from ml_engine import (
    APPOINTMENT_TYPES,
    DAYS_OF_WEEK,
    GENDERS,
    HealthcareMLEngine,
)
from reminder_engine import generate_reminder

FRONTEND_DIST = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
)

app = Flask(__name__, static_folder=FRONTEND_DIST, static_url_path="")
ml_engine = HealthcareMLEngine()


def _validate_appointment_payload(data: dict[str, Any]) -> tuple[dict[str, Any] | None, str | None]:
    if not isinstance(data, dict):
        return None, "Request body must be a JSON object."

    name = str(data.get("name", "")).strip()
    if not name or len(name) < 2:
        return None, "Patient name must be at least 2 characters."

    phone = str(data.get("phone_number", "")).strip()
    digits = re.sub(r"\D", "", phone)
    if len(digits) < 7 or len(digits) > 15:
        return None, "Phone number must contain between 7 and 15 digits."

    try:
        age = int(data.get("age"))
        waiting_days = int(data.get("waiting_days"))
        previous_appointments = int(data.get("previous_appointments"))
        previous_no_shows = int(data.get("previous_no_shows"))
        appointment_hour = int(data.get("appointment_hour"))
        distance_km = float(data.get("distance_km"))
        appointment_month = int(data.get("appointment_month"))
        appointment_week = int(data.get("appointment_week"))
    except (TypeError, ValueError):
        return None, "Numeric fields (age, waiting days, counts, hour, distance, month, week) must be valid numbers."

    if not (0 <= age <= 120):
        return None, "Age must be between 0 and 120."
    if not (0 <= waiting_days <= 365):
        return None, "Waiting days must be between 0 and 365."
    if not (0 <= previous_appointments <= 200):
        return None, "Previous appointments must be between 0 and 200."
    if not (0 <= previous_no_shows <= previous_appointments):
        return None, "Previous no-shows cannot exceed previous appointments."
    if not (0 <= appointment_hour <= 23):
        return None, "Appointment hour must be between 0 and 23."
    if not (0 <= distance_km <= 500):
        return None, "Distance must be between 0 and 500 km."
    if not (1 <= appointment_month <= 12):
        return None, "Appointment month must be between 1 and 12."
    if not (1 <= appointment_week <= 52):
        return None, "Appointment week must be between 1 and 52."

    gender = str(data.get("gender", ""))
    if gender not in GENDERS:
        return None, f"Gender must be one of: {', '.join(GENDERS)}."

    appointment_type = str(data.get("appointment_type", ""))
    if appointment_type not in APPOINTMENT_TYPES:
        return None, f"Appointment type must be one of: {', '.join(APPOINTMENT_TYPES)}."

    day_of_week = str(data.get("day_of_week", ""))
    if day_of_week not in DAYS_OF_WEEK:
        return None, f"Day of week must be one of: {', '.join(DAYS_OF_WEEK)}."

    sms_received = str(data.get("sms_received", ""))
    if sms_received not in {"Yes", "No"}:
        return None, "SMS Received must be 'Yes' or 'No'."

    cleaned = {
        "name": name,
        "phone_number": phone,
        "age": age,
        "gender": gender,
        "appointment_type": appointment_type,
        "day_of_week": day_of_week,
        "waiting_days": waiting_days,
        "previous_appointments": previous_appointments,
        "previous_no_shows": previous_no_shows,
        "sms_received": sms_received,
        "appointment_hour": appointment_hour,
        "distance_km": distance_km,
        "appointment_month": appointment_month,
        "appointment_week": appointment_week,
    }
    return cleaned, None


@app.after_request
def _add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify(
        {
            "status": "ok",
            "mlEngine": "scikit-learn",
            "smsConfigured": bool(os.environ.get("TWILIO_ACCOUNT_SID") and os.environ.get("TWILIO_AUTH_TOKEN")),
            "geminiConfigured": bool(os.environ.get("GEMINI_API_KEY")),
        }
    )


@app.route("/api/analytics", methods=["GET"])
def analytics():
    return jsonify(ml_engine.get_analytics())


@app.route("/api/predict", methods=["POST"])
def predict():
    body = request.get_json(silent=True) or {}
    cleaned, err = _validate_appointment_payload(body)
    if err:
        return jsonify({"error": err}), 400

    model_name = str(body.get("model", "Gradient Boosting"))
    try:
        low_thresh = float(body.get("low_threshold", 30.0))
        high_thresh = float(body.get("high_threshold", 60.0))
    except (TypeError, ValueError):
        return jsonify({"error": "Thresholds must be valid numbers."}), 400

    if not (5 <= low_thresh < high_thresh <= 95):
        return jsonify({"error": "Thresholds must satisfy 5 <= Low < High <= 95."}), 400

    result = ml_engine.predict(
        cleaned,
        model_name=model_name,
        low_threshold=low_thresh,
        high_threshold=high_thresh,
    )
    return jsonify(result)


@app.route("/api/reminder", methods=["POST"])
def reminder():
    body = request.get_json(silent=True) or {}
    cleaned, err = _validate_appointment_payload(body)
    if err:
        return jsonify({"error": err}), 400

    merged = {
        **cleaned,
        "tone": body.get("tone", "Friendly & Supportive"),
        "channel": body.get("channel", "SMS (Text Message)"),
        "include_health_tips": body.get("include_health_tips", "Yes"),
        "language": body.get("language", "English"),
    }
    result = generate_reminder(merged)
    return jsonify(result)


@app.route("/api/send-sms", methods=["POST"])
def send_sms():
    """Honest SMS endpoint: never pretends an SMS was sent if no gateway is configured."""
    sms_configured = bool(
        os.environ.get("TWILIO_ACCOUNT_SID") and os.environ.get("TWILIO_AUTH_TOKEN")
    )
    if not sms_configured:
        return (
            jsonify(
                {
                    "sent": False,
                    "configured": False,
                    "message": (
                        "No live SMS gateway (e.g., Twilio) is configured in this environment. "
                        "Use 'Copy Message' or 'Download' to send manually, or configure SMS credentials on the server."
                    ),
                }
            ),
            501,
        )
    return jsonify({"sent": False, "configured": True, "message": "SMS provider call not implemented."}), 501


@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path: str):
    if path and os.path.exists(os.path.join(FRONTEND_DIST, path)):
        return send_from_directory(FRONTEND_DIST, path)
    index_path = os.path.join(FRONTEND_DIST, "index.html")
    if os.path.exists(index_path):
        return send_from_directory(FRONTEND_DIST, "index.html")
    return jsonify({"message": "Healthcare AI API is running. Build the frontend or use the Vite dev server."})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=False)
