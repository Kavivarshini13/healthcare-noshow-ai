"""
Machine Learning Engine for Healthcare Appointment No-Show Prediction.

Trains and serves four Scikit-learn classification pipelines on a synthetic
demonstration healthcare appointment dataset so predictions, metrics, and
confusion matrices reflect real model inference and evaluation.
"""

from __future__ import annotations

import os
import time
from typing import Any

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    confusion_matrix,
    f1_score,
    precision_score,
    recall_score,
    roc_auc_score,
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.tree import DecisionTreeClassifier
from sklearn.utils.class_weight import compute_sample_weight

ARTIFACTS_DIR = os.path.join(os.path.dirname(__file__), "artifacts")
BUNDLE_PATH = os.path.join(ARTIFACTS_DIR, "models_bundle.joblib")

APPOINTMENT_TYPES = [
    "General Consultation",
    "Specialist",
    "Follow-up",
    "Diagnostic / Lab",
    "Dental",
    "Physiotherapy",
    "Vaccination",
]

DAYS_OF_WEEK = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
]

GENDERS = ["Female", "Male", "Other"]

RAW_NUMERIC_COLS = [
    "age",
    "waiting_days",
    "previous_appointments",
    "previous_no_shows",
    "appointment_hour",
    "distance_km",
    "appointment_month",
    "appointment_week",
    "no_show_ratio",
    "is_long_wait",
]

CATEGORICAL_COLS = [
    "gender",
    "appointment_type",
    "day_of_week",
    "sms_received",
]

MODEL_NAMES = [
    "Logistic Regression",
    "Decision Tree",
    "Random Forest",
    "Gradient Boosting",
]


def _engineer_features(df: pd.DataFrame) -> pd.DataFrame:
    """Add domain-relevant engineered features prior to encoding/scaling."""
    out = df.copy()
    prev_appts = np.maximum(out["previous_appointments"].astype(float), 1.0)
    out["no_show_ratio"] = np.clip(
        out["previous_no_shows"].astype(float) / prev_appts, 0.0, 1.0
    )
    out["is_long_wait"] = (out["waiting_days"].astype(float) >= 14).astype(int)
    return out


def generate_synthetic_dataset(n_samples: int = 25000, seed: int = 42) -> pd.DataFrame:
    """
    Generate a synthetic demonstration dataset modeled on common healthcare
    appointment attendance patterns (~21-22% baseline no-show rate).
    """
    rng = np.random.default_rng(seed)

    age = np.clip(rng.normal(41, 18, n_samples).round().astype(int), 1, 95)
    gender = rng.choice(GENDERS, size=n_samples, p=[0.57, 0.41, 0.02])
    appointment_type = rng.choice(
        APPOINTMENT_TYPES,
        size=n_samples,
        p=[0.30, 0.22, 0.18, 0.12, 0.07, 0.06, 0.05],
    )
    day_of_week = rng.choice(
        DAYS_OF_WEEK,
        size=n_samples,
        p=[0.18, 0.17, 0.17, 0.17, 0.16, 0.10, 0.05],
    )
    waiting_days = np.clip(rng.exponential(scale=12.0, size=n_samples).round().astype(int), 0, 90)
    previous_appointments = np.clip(rng.poisson(lam=3.2, size=n_samples), 0, 25)
    # Previous no-shows bounded by previous_appointments
    raw_ns_rate = rng.beta(1.3, 4.5, size=n_samples)
    previous_no_shows = np.minimum(
        previous_appointments,
        rng.binomial(np.maximum(previous_appointments, 0), raw_ns_rate),
    )
    sms_received = rng.choice(["No", "Yes"], size=n_samples, p=[0.36, 0.64])
    appointment_hour = rng.integers(8, 20, size=n_samples)
    distance_km = np.round(np.clip(rng.gamma(shape=2.0, scale=5.5, size=n_samples), 0.5, 60.0), 1)
    appointment_month = rng.integers(1, 13, size=n_samples)
    appointment_week = np.clip(
        ((appointment_month - 1) * 4 + rng.integers(1, 5, size=n_samples)), 1, 52
    )

    # Underlying realistic log-odds for no-show probability
    type_effect = {
        "General Consultation": -0.10,
        "Specialist": 0.45,
        "Follow-up": -0.25,
        "Diagnostic / Lab": 0.15,
        "Dental": 0.20,
        "Physiotherapy": 0.05,
        "Vaccination": -0.45,
    }
    day_effect = {
        "Monday": 0.25,
        "Tuesday": -0.05,
        "Wednesday": -0.10,
        "Thursday": -0.05,
        "Friday": 0.18,
        "Saturday": 0.22,
        "Sunday": 0.30,
    }

    no_show_ratio = np.where(
        previous_appointments > 0, previous_no_shows / np.maximum(previous_appointments, 1), 0.15
    )

    logit = (
        -2.35
        + 0.042 * np.minimum(waiting_days, 45)
        + 1.65 * no_show_ratio
        + 0.32 * np.minimum(previous_no_shows, 5)
        + np.where(sms_received == "No", 0.58, -0.35)
        + 0.025 * distance_km
        + np.where((age >= 18) & (age <= 34), 0.30, np.where(age >= 65, -0.25, 0.0))
        + np.where(appointment_hour >= 16, 0.28, np.where(appointment_hour <= 10, -0.15, 0.0))
        + np.array([type_effect[t] for t in appointment_type])
        + np.array([day_effect[d] for d in day_of_week])
        + rng.normal(0, 0.35, size=n_samples)
    )

    probs = 1.0 / (1.0 + np.exp(-logit))
    no_show = (rng.random(n_samples) < probs).astype(int)

    return pd.DataFrame(
        {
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
            "no_show": no_show,
        }
    )


def _build_preprocessor() -> ColumnTransformer:
    return ColumnTransformer(
        transformers=[
            ("num", StandardScaler(), RAW_NUMERIC_COLS),
            (
                "cat",
                OneHotEncoder(handle_unknown="ignore", sparse_output=False),
                CATEGORICAL_COLS,
            ),
        ]
    )


def train_and_save_bundle(force: bool = False) -> dict[str, Any]:
    """Train all 4 Scikit-learn pipelines and save metrics + models bundle."""
    if not force and os.path.exists(BUNDLE_PATH):
        return joblib.load(BUNDLE_PATH)

    os.makedirs(ARTIFACTS_DIR, exist_ok=True)
    df = generate_synthetic_dataset(n_samples=25000, seed=42)
    df_feat = _engineer_features(df)

    X = df_feat[RAW_NUMERIC_COLS + CATEGORICAL_COLS]
    y = df_feat["no_show"]

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, stratify=y, random_state=42
    )

    sample_weights = compute_sample_weight(class_weight="balanced", y=y_train)

    estimators = {
        "Logistic Regression": LogisticRegression(
            max_iter=1000, class_weight="balanced", random_state=42
        ),
        "Decision Tree": DecisionTreeClassifier(
            max_depth=7, min_samples_leaf=25, class_weight="balanced", random_state=42
        ),
        "Random Forest": RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            min_samples_leaf=12,
            class_weight="balanced",
            random_state=42,
            n_jobs=-1,
        ),
        "Gradient Boosting": GradientBoostingClassifier(
            n_estimators=130,
            learning_rate=0.08,
            max_depth=4,
            random_state=42,
        ),
    }

    models: dict[str, Pipeline] = {}
    metrics_list: list[dict[str, Any]] = []

    for name, est in estimators.items():
        pipe = Pipeline(
            steps=[
                ("preprocessor", _build_preprocessor()),
                ("classifier", est),
            ]
        )
        if name == "Gradient Boosting":
            pipe.fit(X_train, y_train, classifier__sample_weight=sample_weights)
        else:
            pipe.fit(X_train, y_train)

        y_prob = pipe.predict_proba(X_test)[:, 1]
        y_pred = (y_prob >= 0.50).astype(int)

        tn, fp, fn, tp = confusion_matrix(y_test, y_pred).ravel()

        metrics_list.append(
            {
                "model": name,
                "accuracy": round(float(accuracy_score(y_test, y_pred)) * 100, 2),
                "precision": round(float(precision_score(y_test, y_pred, zero_division=0)) * 100, 2),
                "recall": round(float(recall_score(y_test, y_pred, zero_division=0)) * 100, 2),
                "f1Score": round(float(f1_score(y_test, y_pred, zero_division=0)) * 100, 2),
                "rocAuc": round(float(roc_auc_score(y_test, y_prob)) * 100, 2),
                "confusionMatrix": {
                    "tn": int(tn),
                    "fp": int(fp),
                    "fn": int(fn),
                    "tp": int(tp),
                },
            }
        )
        models[name] = pipe

    # Compute exploratory dataset breakdowns for charts
    df["wait_bucket"] = pd.cut(
        df["waiting_days"],
        bins=[-1, 3, 7, 14, 30, 120],
        labels=["0–3 Days", "4–7 Days", "8–14 Days", "15–30 Days", "30+ Days"],
    )
    wait_stats = (
        df.groupby("wait_bucket", observed=False)["no_show"]
        .agg(["count", "mean"])
        .reset_index()
    )
    by_waiting_days = [
        {
            "label": str(row["wait_bucket"]),
            "total": int(row["count"]),
            "noShowRate": round(float(row["mean"]) * 100, 1),
        }
        for _, row in wait_stats.iterrows()
    ]

    type_stats = (
        df.groupby("appointment_type")["no_show"]
        .agg(["count", "mean"])
        .sort_values("mean", ascending=False)
        .reset_index()
    )
    by_appointment_type = [
        {
            "label": str(row["appointment_type"]),
            "total": int(row["count"]),
            "noShowRate": round(float(row["mean"]) * 100, 1),
        }
        for _, row in type_stats.iterrows()
    ]

    sms_stats = df.groupby("sms_received")["no_show"].agg(["count", "mean"]).reset_index()
    by_sms = [
        {
            "label": f"SMS: {row['sms_received']}",
            "total": int(row["count"]),
            "noShowRate": round(float(row["mean"]) * 100, 1),
        }
        for _, row in sms_stats.iterrows()
    ]

    dataset_summary = {
        "totalAppointments": int(len(df)),
        "testSetSize": int(len(y_test)),
        "noShowRate": round(float(df["no_show"].mean()) * 100, 1),
        "attendedCount": int((df["no_show"] == 0).sum()),
        "noShowCount": int((df["no_show"] == 1).sum()),
        "isSyntheticDemo": True,
        "datasetDescription": (
            "Synthetic demonstration dataset (25,000 simulated appointments, "
            "80/20 train/test split) generated with scikit-learn for model training "
            "and evaluation."
        ),
        "byWaitingDays": by_waiting_days,
        "byAppointmentType": by_appointment_type,
        "bySms": by_sms,
    }

    bundle = {
        "models": models,
        "metrics": metrics_list,
        "dataset_summary": dataset_summary,
        "trained_at": time.strftime("%Y-%m-%d %H:%M:%S"),
    }
    joblib.dump(bundle, BUNDLE_PATH)
    return bundle


class HealthcareMLEngine:
    """Singleton wrapper providing prediction and analytics services."""

    def __init__(self) -> None:
        self.bundle = train_and_save_bundle()

    def get_analytics(self) -> dict[str, Any]:
        return {
            "models": self.bundle["metrics"],
            "summary": self.bundle["dataset_summary"],
            "defaultModel": "Gradient Boosting",
            "trainedAt": self.bundle["trained_at"],
        }

    def predict(
        self,
        payload: dict[str, Any],
        model_name: str = "Gradient Boosting",
        low_threshold: float = 30.0,
        high_threshold: float = 60.0,
    ) -> dict[str, Any]:
        t0 = time.perf_counter()

        if model_name not in self.bundle["models"]:
            model_name = "Gradient Boosting"

        age = int(payload["age"])
        waiting_days = int(payload["waiting_days"])
        previous_appointments = int(payload["previous_appointments"])
        previous_no_shows = int(payload["previous_no_shows"])
        appointment_hour = int(payload["appointment_hour"])
        distance_km = float(payload["distance_km"])
        appointment_month = int(payload["appointment_month"])
        appointment_week = int(payload["appointment_week"])

        row = pd.DataFrame(
            [
                {
                    "age": age,
                    "gender": str(payload["gender"]),
                    "appointment_type": str(payload["appointment_type"]),
                    "day_of_week": str(payload["day_of_week"]),
                    "waiting_days": waiting_days,
                    "previous_appointments": previous_appointments,
                    "previous_no_shows": previous_no_shows,
                    "sms_received": str(payload["sms_received"]),
                    "appointment_hour": appointment_hour,
                    "distance_km": distance_km,
                    "appointment_month": appointment_month,
                    "appointment_week": appointment_week,
                }
            ]
        )

        row_feat = _engineer_features(row)
        model: Pipeline = self.bundle["models"][model_name]
        prob = float(model.predict_proba(row_feat)[0, 1]) * 100.0
        prob = round(min(max(prob, 1.0), 99.0), 1)

        if prob < low_threshold:
            risk_category = "Low"
        elif prob < high_threshold:
            risk_category = "Medium"
        else:
            risk_category = "High"

        factors = self._explain_factors(
            age=age,
            waiting_days=waiting_days,
            previous_appointments=previous_appointments,
            previous_no_shows=previous_no_shows,
            sms_received=str(payload["sms_received"]),
            distance_km=distance_km,
            appointment_hour=appointment_hour,
            appointment_type=str(payload["appointment_type"]),
            day_of_week=str(payload["day_of_week"]),
        )

        elapsed_ms = round((time.perf_counter() - t0) * 1000, 1)

        return {
            "probability": prob,
            "riskCategory": risk_category,
            "modelUsed": model_name,
            "thresholds": {
                "low": low_threshold,
                "high": high_threshold,
            },
            "factors": factors,
            "processingTimeMs": elapsed_ms,
            "isDemoModel": True,
        }

    @staticmethod
    def _explain_factors(
        *,
        age: int,
        waiting_days: int,
        previous_appointments: int,
        previous_no_shows: int,
        sms_received: str,
        distance_km: float,
        appointment_hour: int,
        appointment_type: str,
        day_of_week: str,
    ) -> list[dict[str, str]]:
        factors: list[dict[str, str]] = []

        if previous_no_shows > 0:
            ratio = round((previous_no_shows / max(previous_appointments, 1)) * 100)
            factors.append(
                {
                    "label": f"Prior no-show history ({previous_no_shows} of {previous_appointments} visits, {ratio}%)",
                    "impact": "increases",
                }
            )
        else:
            factors.append(
                {
                    "label": "Zero prior missed appointments",
                    "impact": "decreases",
                }
            )

        if waiting_days >= 14:
            factors.append(
                {
                    "label": f"Extended lead time ({waiting_days} waiting days)",
                    "impact": "increases",
                }
            )
        elif waiting_days <= 3:
            factors.append(
                {
                    "label": f"Short lead time ({waiting_days} waiting days)",
                    "impact": "decreases",
                }
            )

        if sms_received == "No":
            factors.append(
                {
                    "label": "No SMS reminder received yet",
                    "impact": "increases",
                }
            )
        else:
            factors.append(
                {
                    "label": "SMS reminder already delivered",
                    "impact": "decreases",
                }
            )

        if distance_km >= 15.0:
            factors.append(
                {
                    "label": f"Longer travel distance ({distance_km:.1f} km)",
                    "impact": "increases",
                }
            )

        if appointment_type in {"Specialist", "Dental"}:
            factors.append(
                {
                    "label": f"Appointment type ({appointment_type}) carries higher miss tendency",
                    "impact": "increases",
                }
            )
        elif appointment_type in {"Follow-up", "Vaccination"}:
            factors.append(
                {
                    "label": f"Appointment type ({appointment_type}) typically has strong attendance",
                    "impact": "decreases",
                }
            )

        if appointment_hour >= 16:
            factors.append(
                {
                    "label": f"Late-afternoon slot ({appointment_hour:02d}:00)",
                    "impact": "increases",
                }
            )

        if day_of_week in {"Monday", "Friday", "Saturday", "Sunday"}:
            factors.append(
                {
                    "label": f"{day_of_week} scheduling pattern",
                    "impact": "increases",
                }
            )

        if age >= 65:
            factors.append(
                {
                    "label": "Senior age group generally demonstrates higher attendance",
                    "impact": "decreases",
                }
            )

        return factors[:5]
