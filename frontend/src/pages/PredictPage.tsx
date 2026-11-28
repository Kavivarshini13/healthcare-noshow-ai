import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BellRing,
  Brain,
  CalendarPlus,
  Check,
  CheckCircle2,
  Clock,
  Cog,
  Database,
  FileText,
  Flag,
  Heart,
  Info,
  Layers,
  Lightbulb,
  Pencil,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Target,
} from "lucide-react";
import {
  AppointmentFieldsForm,
  validateAppointmentForm,
} from "../components/AppointmentFieldsForm";
import { DoctorPatientIllustration, LeafDecor } from "../components/Illustrations";
import { PageFooter } from "../components/PageFooter";
import { predictNoShow } from "../services/api";
import {
  DEFAULT_APPOINTMENT_DATA,
  MODEL_OPTIONS,
  type AppointmentFormData,
  type ModelName,
  type PredictionResult,
  type RiskThresholds,
} from "../types";

interface PredictPageProps {
  formData: AppointmentFormData;
  onChangeFormData: (data: AppointmentFormData) => void;
  selectedModel: ModelName;
  onChangeModel: (model: ModelName) => void;
  thresholds: RiskThresholds;
  onChangeThresholds: (thresholds: RiskThresholds) => void;
  onPredictionComplete: (data: AppointmentFormData, result: PredictionResult) => void;
  onSendToReminder: (data: AppointmentFormData) => void;
}

type PredictStage = "form" | "processing" | "result";

const PIPELINE_STEPS = [
  {
    id: 1,
    title: "1. User Input",
    desc: "Patient and appointment details received",
    icon: FileText,
    colorBg: "bg-[#e7f0fe] text-[#3b66df]",
  },
  {
    id: 2,
    title: "2. Data Validation",
    desc: "Checking for missing or invalid values",
    icon: ShieldCheck,
    colorBg: "bg-[#e4f7ef] text-[#2c9c6d]",
  },
  {
    id: 3,
    title: "3. Feature Engineering",
    desc: "Creating relevant features",
    icon: Cog,
    colorBg: "bg-[#ede9fe] text-[#6d48d6]",
  },
  {
    id: 4,
    title: "4. Encoding",
    desc: "Converting categorical variables",
    icon: Database,
    colorBg: "bg-[#e3f3ff] text-[#2878bd]",
  },
  {
    id: 5,
    title: "5. Scaling",
    desc: "Normalizing features",
    icon: BarChart3,
    colorBg: "bg-[#eef2ff] text-[#4b63d1]",
  },
  {
    id: 6,
    title: "6. Machine Learning Model",
    desc: "Running trained classifier",
    icon: Brain,
    colorBg: "bg-[#e6f0ff] text-[#2552a8]",
  },
  {
    id: 7,
    title: "7. Probability Prediction",
    desc: "Calculating no-show probability",
    icon: Search,
    colorBg: "bg-[#f3e8ff] text-[#7c3aed]",
  },
  {
    id: 8,
    title: "8. Risk Classification",
    desc: "Assigning risk category",
    icon: Flag,
    colorBg: "bg-[#e4f7ef] text-[#2c9c6d]",
  },
];

export const PredictPage: React.FC<PredictPageProps> = ({
  formData,
  onChangeFormData,
  selectedModel,
  onChangeModel,
  thresholds,
  onChangeThresholds,
  onPredictionComplete,
  onSendToReminder,
}) => {
  const [stage, setStage] = useState<PredictStage>("form");
  const [errors, setErrors] = useState<Partial<Record<keyof AppointmentFormData, string>>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [pipelineDone, setPipelineDone] = useState<boolean>(false);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [showThresholdConfig, setShowThresholdConfig] = useState<boolean>(false);

  // Recompute risk category dynamically if thresholds are adjusted on the result screen
  const computedRiskCategory: "Low" | "Medium" | "High" = result
    ? result.probability < thresholds.low
      ? "Low"
      : result.probability < thresholds.high
        ? "Medium"
        : "High"
    : "Low";

  useEffect(() => {
    if (stage !== "processing") return;
    setActiveStepIndex(0);
    setPipelineDone(false);

    let step = 0;
    const interval = window.setInterval(() => {
      step += 1;
      if (step < PIPELINE_STEPS.length) {
        setActiveStepIndex(step);
      } else {
        setActiveStepIndex(PIPELINE_STEPS.length);
        setPipelineDone(true);
        window.clearInterval(interval);
      }
    }, 240);

    return () => window.clearInterval(interval);
  }, [stage]);

  const handlePredict = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const validationErrors = validateAppointmentForm(formData);
    setErrors(validationErrors);
    setApiError(null);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setStage("processing");

    const minAnimDelay = new Promise((resolve) => setTimeout(resolve, 2150));
    try {
      const [prediction] = await Promise.all([
        predictNoShow(formData, selectedModel, thresholds),
        minAnimDelay,
      ]);
      setResult(prediction);
      onPredictionComplete(formData, prediction);
      setStage("result");
    } catch (err) {
      await minAnimDelay;
      setApiError(
        err instanceof Error
          ? err.message
          : "Unable to complete prediction. Please check inputs and try again."
      );
      setStage("form");
    }
  };

  const handleReset = () => {
    onChangeFormData({ ...DEFAULT_APPOINTMENT_DATA });
    setErrors({});
    setApiError(null);
    setResult(null);
    setStage("form");
  };

  const progressPercent = pipelineDone
    ? 100
    : Math.min(95, Math.round(((activeStepIndex + 1) / PIPELINE_STEPS.length) * 100));

  const riskColors =
    computedRiskCategory === "High"
      ? {
          ring: "#e04f5f",
          bg: "from-[#fff5f6] to-[#ffecee]",
          border: "border-[#f6c5cb]",
          badgeBg: "bg-[#fde3e6] text-[#c42b3c]",
          pill: "Potential No-Show",
        }
      : computedRiskCategory === "Medium"
        ? {
            ring: "#e89f2d",
            bg: "from-[#fffaf0] to-[#fff4de]",
            border: "border-[#f3d9a4]",
            badgeBg: "bg-[#fef0d1] text-[#b46d0d]",
            pill: "Moderate Risk",
          }
        : {
            ring: "#34a876",
            bg: "from-[#f3fcf7] to-[#e7f8ef]",
            border: "border-[#b6e7ce]",
            badgeBg: "bg-[#dcf5e8] text-[#1c7c52]",
            pill: "Likely to Attend",
          };

  // SVG circular gauge geometry
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const probValue = result?.probability ?? 0;
  const strokeOffset = circumference - (probValue / 100) * circumference;

  return (
    <div className="space-y-4 animate-fade-slide">
      {/* Sub-header Banner */}
      <div className="hc-card px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#f88396] to-[#e95d74] text-white flex items-center justify-center shadow-sm shrink-0">
            <CalendarPlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[18px] sm:text-[20px] font-extrabold text-[#19305c]">
              Predict Appointment No-Show Risk
            </h2>
            <p className="text-[12.5px] text-[#55709a]">
              Enter the patient and appointment details to predict the likelihood of a no-show.
            </p>
          </div>
        </div>

        {stage === "result" ? (
          <div className="flex items-center gap-2.5 rounded-2xl bg-[#e6f7ee] border border-[#bde6cf] px-4 py-2.5">
            <CheckCircle2 className="w-6 h-6 text-[#2c9c6d] shrink-0" />
            <div>
              <p className="text-[12.5px] font-extrabold text-[#1c734e] tracking-wide">
                PREDICTION COMPLETED SUCCESSFULLY!
              </p>
              <p className="text-[11.5px] text-[#2d7d5b]">
                The model has processed the input and generated the results.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#eaf8f1] to-[#dff4ea] border border-[#c5ead8] px-4 py-2 shrink-0">
            <Target className="w-6 h-6 text-[#349b72]" />
            <p className="text-[12.5px] font-semibold text-[#235c47] leading-tight">
              Early predictions.
              <br />
              Healthier tomorrows.
            </p>
            <LeafDecor className="w-6 h-6" />
          </div>
        )}
      </div>

      {/* API Error Alert */}
      {apiError && (
        <div className="rounded-xl border border-[#f5c2c7] bg-[#fff2f3] px-4 py-3 text-[13px] font-medium text-[#b4232c] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {/* STAGE 1: FORM */}
      {stage === "form" && (
        <form onSubmit={handlePredict} className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Left / Main Form Card */}
          <div className="xl:col-span-8 hc-card p-5 space-y-5">
            <AppointmentFieldsForm
              value={formData}
              onChange={onChangeFormData}
              errors={errors}
              layout="two-column"
            />

            {/* Model selector strip */}
            <div className="rounded-xl bg-[#f3f8ff] border border-[#d6e5f8] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#2a4574]">
                <Layers className="w-4 h-4 text-[#4b7bec]" />
                <span>Machine Learning Model</span>
              </div>
              <select
                value={selectedModel}
                onChange={(e) => onChangeModel(e.target.value as ModelName)}
                className="rounded-xl border border-[#c7daf5] bg-white px-3 py-1.5 text-[13px] font-semibold text-[#1b2f52] focus:border-[#4b7bec] focus:outline-none"
              >
                {MODEL_OPTIONS.map((m) => (
                  <option key={m} value={m}>
                    {m} {m === "Gradient Boosting" ? "(Recommended)" : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="submit"
                className="flex-1 hc-btn-primary text-white font-bold text-[14px] py-2.5 px-5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>Predict No-Show Risk</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="sm:w-44 hc-btn-secondary font-bold text-[14px] py-2.5 px-5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Right Info Sidebar */}
          <div className="xl:col-span-4 space-y-4">
            {/* How it Works */}
            <div className="hc-card p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-[#4b7bec]" />
                <h3 className="text-[15px] font-extrabold text-[#19305c]">How it Works?</h3>
              </div>
              <ol className="space-y-2">
                {[
                  "Enter patient and appointment details.",
                  "Our trained machine learning model analyzes the data.",
                  "Get the predicted no-show probability and risk category.",
                  "Receive a personalized AI-generated reminder message.",
                ].map((stepText, idx) => (
                  <li
                    key={stepText}
                    className="flex items-start gap-2.5 rounded-xl bg-[#f3f8ff] border border-[#e0ecfb] px-3 py-2 text-[12.5px] font-medium text-[#2d4875]"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#4b7bec] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{stepText}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Doctor & Patient Consultation Card */}
            <div className="hc-card p-3.5 relative overflow-hidden bg-gradient-to-br from-[#f2f7ff] to-[#e8f3fc]">
              <p className="font-handwritten text-[17px] text-[#3d74cf] leading-tight mb-1 -rotate-2">
                “Because every appointment matters...” <span className="text-[#ef6b78]">♥</span>
              </p>
              <DoctorPatientIllustration className="w-full h-32" />
            </div>

            {/* Together for a Healthier Tomorrow */}
            <div className="hc-card p-4 bg-gradient-to-br from-[#f7f9ff] to-[#fff5f7] border-[#e7dcf0]">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-full bg-[#fde4e8] text-[#e05263] flex items-center justify-center shrink-0">
                  <Heart className="w-4 h-4 fill-current" />
                </div>
                <div>
                  <h4 className="text-[13.5px] font-extrabold text-[#19305c]">
                    Together for a Healthier Tomorrow
                  </h4>
                  <p className="text-[12px] text-[#55709a] mt-0.5 leading-relaxed">
                    Predicting and preventing no-shows helps improve patient care, reduce wasted
                    resources, and build healthier communities.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* STAGE 2: ANIMATED 8-STEP PREDICTION PIPELINE */}
      {stage === "processing" && (
        <div className="space-y-4 animate-fade-slide">
          <div className="rounded-2xl border border-[#bce5cf] bg-[#e9f8f0] px-5 py-3 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#2c9c6d] shrink-0" />
            <div>
              <p className="text-[14px] font-bold text-[#1c734e]">
                Input received! Processing your request...
              </p>
              <p className="text-[12px] text-[#2e7c5b]">
                Our AI model is analyzing the appointment details. Please wait a moment.
              </p>
            </div>
          </div>

          <div className="hc-card p-5 space-y-5">
            <div className="flex items-center gap-2">
              <Cog className="w-5 h-5 text-[#3b66df] animate-spin" />
              <h3 className="text-[16px] font-extrabold text-[#19305c]">Prediction Pipeline</h3>
            </div>

            {/* 8-step grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-2.5">
              {PIPELINE_STEPS.map((step, idx) => {
                const Icon = step.icon;
                const isDone = idx < activeStepIndex || pipelineDone;
                const isCurrent = idx === activeStepIndex && !pipelineDone;

                return (
                  <div key={step.id} className="relative flex items-stretch">
                    <div
                      className={`w-full rounded-xl border p-3 flex flex-col items-center text-center justify-between transition-all duration-300 ${
                        isDone
                          ? "bg-[#f8fbff] border-[#b7d3f5] shadow-xs"
                          : isCurrent
                            ? "bg-white border-[#4b7bec] ring-2 ring-[#4b7bec]/25 shadow-md scale-[1.02]"
                            : "bg-[#f9fbfe] border-[#e4eef9] opacity-60"
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${step.colorBg}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-[11.5px] font-extrabold text-[#19305c] leading-tight">
                          {step.title}
                        </p>
                        <p className="text-[10.5px] text-[#5c769e] leading-snug">
                          {step.id === 6 ? `Using ${selectedModel}` : step.desc}
                        </p>
                      </div>
                      <div className="mt-2.5">
                        {isDone ? (
                          <span className="w-5 h-5 rounded-full bg-[#3eb481] text-white inline-flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        ) : isCurrent ? (
                          <span className="w-5 h-5 rounded-full border-2 border-[#4b7bec] border-t-transparent inline-block animate-spin" />
                        ) : (
                          <span className="w-5 h-5 rounded-full bg-[#e2ecf8] inline-block" />
                        )}
                      </div>
                    </div>
                    {idx < PIPELINE_STEPS.length - 1 && (
                      <ArrowRight className="hidden xl:block w-3.5 h-3.5 text-[#7aa5df] absolute -right-2.5 top-1/2 -translate-y-1/2 z-10" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Progress Bar */}
            <div className="flex items-center gap-3">
              <div className="flex-1 h-3 rounded-full bg-[#e3edf9] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5b8def] to-[#3b66df] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-[13px] font-extrabold text-[#19305c] w-11 text-right">
                {progressPercent}%
              </span>
            </div>

            {/* Completion Pill */}
            <div
              className={`rounded-xl px-4 py-3 flex items-center justify-center gap-3 border transition-all ${
                pipelineDone
                  ? "bg-[#e7f7ef] border-[#b7e4cc] text-[#1c734e]"
                  : "bg-[#f3f8ff] border-[#d6e5f8] text-[#355485]"
              }`}
            >
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <div className="text-center sm:text-left">
                <p className="text-[13px] font-bold">
                  {pipelineDone
                    ? "Prediction completed successfully!"
                    : `Running step ${Math.min(activeStepIndex + 1, 8)} of 8...`}
                </p>
                <p className="text-[11.5px] opacity-90">
                  {pipelineDone
                    ? "The model has processed the input and generated the results."
                    : "Evaluating features with Scikit-learn pipeline."}
                </p>
              </div>
            </div>
          </div>

          {/* Pipeline Footer Metadata */}
          <div className="hc-card px-5 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-[#e8efff] text-[#4b7bec] flex items-center justify-center">
                <Brain className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[13px] font-bold text-[#19305c]">Model Used: {selectedModel}</p>
                <p className="text-[11.5px] text-[#5c769e]">
                  Trained on synthetic appointment data to predict the likelihood of a no-show.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-[#2d4875]">
                <Clock className="w-5 h-5 text-[#4b7bec]" />
                <div>
                  <p className="text-[12.5px] font-bold">Processing Time</p>
                  <p className="text-[11.5px] text-[#5c769e]">~ 2 seconds</p>
                </div>
              </div>
              <span className="font-handwritten text-[16px] text-[#3d74cf] hidden md:block">
                AI for Healthier Communities ♥
              </span>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 3: PREDICTION RESULT */}
      {stage === "result" && result && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 animate-fade-slide">
          {/* Left Column: Entered Details + Threshold Scale */}
          <div className="xl:col-span-7 space-y-4">
            {/* Entered Appointment Details */}
            <div className="hc-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-lg bg-[#4b7bec] text-white flex items-center justify-center">
                    <FileText className="w-4 h-4" />
                  </span>
                  <h3 className="text-[15.5px] font-extrabold text-[#19305c]">
                    Entered Appointment Details
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setStage("form")}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#c7daf5] bg-[#f5f9ff] px-3 py-1 text-[12px] font-bold text-[#355890] hover:bg-[#eaf2ff] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Input</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 rounded-xl bg-[#f8fbff] border border-[#e0ecfb] p-3.5 text-[12.5px]">
                {[
                  ["Name", formData.name],
                  ["Phone Number", formData.phone_number],
                  ["Age", String(formData.age)],
                  ["Gender", formData.gender],
                  ["Appointment Type", formData.appointment_type],
                  ["Day of Week", formData.day_of_week],
                  ["Waiting Days", String(formData.waiting_days)],
                  ["Previous Appointments", String(formData.previous_appointments)],
                  ["Previous No-Shows", String(formData.previous_no_shows)],
                  ["SMS Received", formData.sms_received],
                  ["Appointment Hour", `${String(formData.appointment_hour).padStart(2, "0")}:00`],
                  ["Distance", `${formData.distance_km} KM`],
                  ["Appointment Month", String(formData.appointment_month)],
                  ["Appointment Week", String(formData.appointment_week)],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between py-1 border-b border-[#eaf1fb] last:border-b-0"
                  >
                    <span className="text-[#5c769e] font-medium">{label}</span>
                    <span className="font-bold text-[#19305c]">{val}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => handlePredict()}
                  className="flex-1 min-w-[160px] hc-btn-primary text-white text-[13px] font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                  <span>Re-run Prediction</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSendToReminder(formData)}
                  className="flex-1 min-w-[180px] rounded-xl bg-[#e7f7ef] border border-[#9fd9bc] text-[#1a6e4a] hover:bg-[#d8f3e5] text-[13px] font-bold py-2.5 px-4 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <BellRing className="w-4 h-4" />
                  <span>Generate AI Reminder</span>
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="hc-btn-secondary text-[13px] font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {/* Probability to Risk Category Bar + Configurable Thresholds */}
            <div className="hc-card p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[#4b7bec]" />
                  <div>
                    <h3 className="text-[15px] font-extrabold text-[#19305c]">
                      Probability to Risk Category
                    </h3>
                    <p className="text-[12px] text-[#5c769e]">
                      The system uses configurable thresholds to categorize probability into Low,
                      Medium, or High risk.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowThresholdConfig((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#c7daf5] bg-[#f5f9ff] px-2.5 py-1.5 text-[11.5px] font-bold text-[#355890] hover:bg-[#eaf2ff] shrink-0 cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{showThresholdConfig ? "Hide" : "Configure"}</span>
                </button>
              </div>

              {showThresholdConfig && (
                <div className="rounded-xl bg-[#f5f9ff] border border-[#d6e5f8] p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]">
                  <label className="space-y-1">
                    <span className="font-bold text-[#2d4875] flex justify-between">
                      <span>Low / Medium Cutoff</span>
                      <span>{thresholds.low}%</span>
                    </span>
                    <input
                      type="range"
                      min={10}
                      max={thresholds.high - 5}
                      value={thresholds.low}
                      onChange={(e) =>
                        onChangeThresholds({ ...thresholds, low: Number(e.target.value) })
                      }
                      className="w-full accent-[#34a876]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold text-[#2d4875] flex justify-between">
                      <span>Medium / High Cutoff</span>
                      <span>{thresholds.high}%</span>
                    </span>
                    <input
                      type="range"
                      min={thresholds.low + 5}
                      max={90}
                      value={thresholds.high}
                      onChange={(e) =>
                        onChangeThresholds({ ...thresholds, high: Number(e.target.value) })
                      }
                      className="w-full accent-[#e04f5f]"
                    />
                  </label>
                </div>
              )}

              {/* 3-segment risk bar */}
              <div className="pt-2 pb-1">
                <div className="flex justify-between text-[11.5px] font-bold text-[#4e6791] mb-1">
                  <span>0%</span>
                  <span>{thresholds.low}%</span>
                  <span>{thresholds.high}%</span>
                  <span>100%</span>
                </div>
                <div className="relative h-4 rounded-full overflow-hidden flex shadow-inner">
                  <div
                    className="bg-gradient-to-r from-[#5dc88d] to-[#8fd883] h-full"
                    style={{ width: `${thresholds.low}%` }}
                  />
                  <div
                    className="bg-gradient-to-r from-[#f7d86b] to-[#f4b942] h-full"
                    style={{ width: `${thresholds.high - thresholds.low}%` }}
                  />
                  <div
                    className="bg-gradient-to-r from-[#f08070] to-[#dc4353] h-full"
                    style={{ width: `${100 - thresholds.high}%` }}
                  />
                </div>
                {/* Labels under segments */}
                <div className="flex text-[11.5px] font-extrabold mt-1.5">
                  <div
                    className="text-center text-[#248a5b]"
                    style={{ width: `${thresholds.low}%` }}
                  >
                    LOW
                  </div>
                  <div
                    className="text-center text-[#b7780f]"
                    style={{ width: `${thresholds.high - thresholds.low}%` }}
                  >
                    MEDIUM
                  </div>
                  <div
                    className="text-center text-[#c93545]"
                    style={{ width: `${100 - thresholds.high}%` }}
                  >
                    HIGH
                  </div>
                </div>
                {/* Dynamic pointer */}
                <div className="relative h-7 mt-0.5">
                  <div
                    className="absolute -translate-x-1/2 flex flex-col items-center transition-all duration-300"
                    style={{ left: `${Math.min(97, Math.max(3, probValue))}%` }}
                  >
                    <span className="text-[11px] leading-none text-[#c93545]">▲</span>
                    <span className="text-[12px] font-extrabold text-[#19305c]">
                      {probValue.toFixed(0)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Probability Ring + What Does This Mean? */}
          <div className="xl:col-span-5 space-y-4">
            {/* Probability & Risk Highlight Card */}
            <div
              className={`rounded-2xl border p-5 bg-gradient-to-br ${riskColors.bg} ${riskColors.border} shadow-sm space-y-4`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                {/* Circular Gauge */}
                <div className="bg-white/90 rounded-2xl p-4 flex flex-col items-center shadow-xs border border-white">
                  <p className="text-[12.5px] font-bold text-[#2d4875] mb-2">
                    No-Show Probability
                  </p>
                  <div className="relative w-28 h-28 flex items-center justify-center">
                    <svg className="w-28 h-28 -rotate-90" viewBox="0 0 120 120">
                      <circle
                        cx="60"
                        cy="60"
                        r={radius}
                        stroke="#e9eff8"
                        strokeWidth="12"
                        fill="none"
                      />
                      <circle
                        cx="60"
                        cy="60"
                        r={radius}
                        stroke={riskColors.ring}
                        strokeWidth="12"
                        strokeLinecap="round"
                        fill="none"
                        strokeDasharray={circumference}
                        strokeDashoffset={strokeOffset}
                        className="transition-all duration-700"
                      />
                    </svg>
                    <span className="absolute text-[22px] font-extrabold text-[#19305c]">
                      {probValue.toFixed(1)}%
                    </span>
                  </div>
                </div>

                {/* Risk Category Box */}
                <div className="bg-white/90 rounded-2xl p-4 flex flex-col items-center justify-center text-center shadow-xs border border-white h-full">
                  <p className="text-[12.5px] font-bold text-[#2d4875] mb-2">Risk Category</p>
                  <AlertTriangle
                    className="w-8 h-8 mb-1"
                    style={{ color: riskColors.ring }}
                  />
                  <span
                    className="text-[24px] font-extrabold tracking-wide uppercase"
                    style={{ color: riskColors.ring }}
                  >
                    {computedRiskCategory}
                  </span>
                  <span
                    className={`mt-1.5 inline-block rounded-full px-3 py-0.5 text-[11px] font-bold ${riskColors.badgeBg}`}
                  >
                    {riskColors.pill}
                  </span>
                </div>
              </div>

              {/* Model Used Bar */}
              <div className="rounded-xl bg-white/85 border border-white px-4 py-2.5 flex items-center justify-between text-[12.5px]">
                <span className="flex items-center gap-2 font-semibold text-[#3e5882]">
                  <Database className="w-4 h-4 text-[#4b7bec]" />
                  Model Used
                </span>
                <span className="font-extrabold text-[#19305c]">{result.modelUsed}</span>
              </div>
            </div>

            {/* What does this mean? */}
            <div className="hc-card p-5 space-y-3">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-[#4b7bec]" />
                <h3 className="text-[15.5px] font-extrabold text-[#19305c]">
                  What does this mean?
                </h3>
              </div>
              <p className="text-[12.5px] text-[#3f5984] leading-relaxed">
                The <strong>{result.modelUsed}</strong> model estimated a{" "}
                <strong>{probValue.toFixed(1)}%</strong> probability that{" "}
                <strong>{formData.name}</strong> may miss this {formData.appointment_type}{" "}
                appointment, placing it in the <strong>{computedRiskCategory} Risk</strong>{" "}
                category (thresholds: &lt;{thresholds.low}% Low, {thresholds.low}%–
                {thresholds.high - 1}% Medium, ≥{thresholds.high}% High).
              </p>

              {/* Key Factors */}
              <div className="space-y-1.5">
                <p className="text-[12px] font-bold text-[#19305c]">Key Contributing Factors:</p>
                <ul className="space-y-1">
                  {result.factors.map((f) => (
                    <li
                      key={f.label}
                      className="flex items-center gap-2 text-[12px] text-[#35507c] bg-[#f6faff] rounded-lg px-2.5 py-1.5 border border-[#e3eefb]"
                    >
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          f.impact === "increases" ? "bg-[#e04f5f]" : "bg-[#2c9c6d]"
                        }`}
                      />
                      <span>{f.label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-[#eef4ff] border border-[#cfe0f8] px-3.5 py-2.5 flex items-start gap-2.5 text-[11.5px] text-[#305089]">
                <Info className="w-4 h-4 text-[#4b7bec] shrink-0 mt-0.5" />
                <span>
                  Note: {probValue.toFixed(1)}% is generated by a demonstration Scikit-learn model
                  trained on synthetic data. It supports scheduling outreach and is not a medical
                  decision.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      <PageFooter />
    </div>
  );
};
