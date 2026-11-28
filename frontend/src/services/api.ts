import type {
  AnalyticsResponse,
  AppointmentFormData,
  ModelName,
  PredictionResult,
  ReminderPreferences,
  ReminderResult,
  RiskThresholds,
} from "../types";

const API_BASE = "";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function fetchAnalytics(): Promise<AnalyticsResponse> {
  return requestJson<AnalyticsResponse>("/api/analytics");
}

export async function predictNoShow(
  formData: AppointmentFormData,
  model: ModelName,
  thresholds: RiskThresholds
): Promise<PredictionResult> {
  return requestJson<PredictionResult>("/api/predict", {
    method: "POST",
    body: JSON.stringify({
      ...formData,
      model,
      low_threshold: thresholds.low,
      high_threshold: thresholds.high,
    }),
  });
}

export async function generateReminderApi(
  formData: AppointmentFormData,
  prefs: ReminderPreferences
): Promise<ReminderResult> {
  return requestJson<ReminderResult>("/api/reminder", {
    method: "POST",
    body: JSON.stringify({
      ...formData,
      ...prefs,
    }),
  });
}

export async function sendSmsApi(
  phoneNumber: string,
  message: string
): Promise<{ sent: boolean; configured: boolean; message: string }> {
  const res = await fetch(`${API_BASE}/api/send-sms`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone_number: phoneNumber, message }),
  });
  const data = await res.json().catch(() => ({}));
  return {
    sent: Boolean(data.sent),
    configured: Boolean(data.configured),
    message:
      data.message ||
      "No SMS gateway is configured. Please copy or download the message to send manually.",
  };
}
