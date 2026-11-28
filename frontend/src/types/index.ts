export type NavPage = "dashboard" | "predict" | "reminder" | "analytics" | "about";

export type Gender = "Female" | "Male" | "Other";

export type AppointmentType =
  | "General Consultation"
  | "Specialist"
  | "Follow-up"
  | "Diagnostic / Lab"
  | "Dental"
  | "Physiotherapy"
  | "Vaccination";

export type DayOfWeek =
  | "Monday"
  | "Tuesday"
  | "Wednesday"
  | "Thursday"
  | "Friday"
  | "Saturday"
  | "Sunday";

export type ModelName =
  | "Gradient Boosting"
  | "Random Forest"
  | "Decision Tree"
  | "Logistic Regression";

export interface AppointmentFormData {
  name: string;
  phone_number: string;
  age: number;
  gender: Gender;
  appointment_type: AppointmentType;
  day_of_week: DayOfWeek;
  waiting_days: number;
  previous_appointments: number;
  previous_no_shows: number;
  sms_received: "Yes" | "No";
  appointment_hour: number;
  distance_km: number;
  appointment_month: number;
  appointment_week: number;
}

export interface RiskThresholds {
  low: number;
  high: number;
}

export interface PredictionFactor {
  label: string;
  impact: "increases" | "decreases";
}

export interface PredictionResult {
  probability: number;
  riskCategory: "Low" | "Medium" | "High";
  modelUsed: string;
  thresholds: RiskThresholds;
  factors: PredictionFactor[];
  processingTimeMs: number;
  isDemoModel: boolean;
}

export type ReminderTone = "Friendly & Supportive" | "Short & Formal" | "Health Tips";
export type CommunicationChannel =
  | "SMS (Text Message)"
  | "WhatsApp"
  | "Email"
  | "Voice Call Script";
export type ReminderLanguage = "English" | "Spanish" | "French" | "Hindi" | "Tamil";

export interface ReminderPreferences {
  tone: ReminderTone;
  channel: CommunicationChannel;
  include_health_tips: "Yes" | "No";
  language: ReminderLanguage;
}

export interface ReminderResult {
  message: string;
  promptPreview: string;
  engine: string;
  channel: string;
  tone: string;
  language: string;
}

export interface ModelMetric {
  model: ModelName;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  rocAuc: number;
  confusionMatrix: {
    tn: number;
    fp: number;
    fn: number;
    tp: number;
  };
}

export interface BreakdownBucket {
  label: string;
  total: number;
  noShowRate: number;
}

export interface AnalyticsResponse {
  models: ModelMetric[];
  summary: {
    totalAppointments: number;
    testSetSize: number;
    noShowRate: number;
    attendedCount: number;
    noShowCount: number;
    isSyntheticDemo: boolean;
    datasetDescription: string;
    byWaitingDays: BreakdownBucket[];
    byAppointmentType: BreakdownBucket[];
    bySms: BreakdownBucket[];
  };
  defaultModel: ModelName;
  trainedAt: string;
}

export interface SessionPredictionItem {
  id: string;
  timestamp: string;
  patientName: string;
  appointmentType: AppointmentType;
  dayOfWeek: DayOfWeek;
  probability: number;
  riskCategory: "Low" | "Medium" | "High";
  modelUsed: string;
  formData: AppointmentFormData;
  reminderGenerated?: boolean;
}

export const DEFAULT_APPOINTMENT_DATA: AppointmentFormData = {
  name: "Siva",
  phone_number: "1234567890",
  age: 35,
  gender: "Female",
  appointment_type: "Specialist",
  day_of_week: "Monday",
  waiting_days: 25,
  previous_appointments: 3,
  previous_no_shows: 2,
  sms_received: "No",
  appointment_hour: 16,
  distance_km: 18.5,
  appointment_month: 6,
  appointment_week: 25,
};

export const APPOINTMENT_TYPES: AppointmentType[] = [
  "General Consultation",
  "Specialist",
  "Follow-up",
  "Diagnostic / Lab",
  "Dental",
  "Physiotherapy",
  "Vaccination",
];

export const DAYS_OF_WEEK: DayOfWeek[] = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const MODEL_OPTIONS: ModelName[] = [
  "Gradient Boosting",
  "Random Forest",
  "Decision Tree",
  "Logistic Regression",
];

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
