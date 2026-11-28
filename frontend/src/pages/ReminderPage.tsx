import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCopy,
  CopyCheck,
  Cpu,
  Download,
  FileText,
  Heart,
  Info,
  Lightbulb,
  Mail,
  RotateCcw,
  Send,
  Settings,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import {
  AppointmentFieldsForm,
  validateAppointmentForm,
} from "../components/AppointmentFieldsForm";
import {
  AiRobotBadge,
  EmptyEnvelopeGraphic,
  HeartPulseCardGraphic,
  LeafDecor,
} from "../components/Illustrations";
import { PageFooter } from "../components/PageFooter";
import { generateReminderApi, sendSmsApi } from "../services/api";
import {
  DEFAULT_APPOINTMENT_DATA,
  MONTH_NAMES,
  type AppointmentFormData,
  type CommunicationChannel,
  type ReminderLanguage,
  type ReminderPreferences,
  type ReminderResult,
  type ReminderTone,
} from "../types";

interface ReminderPageProps {
  formData: AppointmentFormData;
  onChangeFormData: (data: AppointmentFormData) => void;
  onReminderGenerated: (data: AppointmentFormData, result: ReminderResult) => void;
}

type ReminderStage = "form" | "generating" | "result";

const DEFAULT_PREFS: ReminderPreferences = {
  tone: "Friendly & Supportive",
  channel: "SMS (Text Message)",
  include_health_tips: "Yes",
  language: "English",
};

function formatHour12(hour24: number): string {
  const h = Math.max(0, Math.min(23, hour24));
  const suffix = h < 12 ? "AM" : "PM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${suffix}`;
}

export const ReminderPage: React.FC<ReminderPageProps> = ({
  formData,
  onChangeFormData,
  onReminderGenerated,
}) => {
  const [prefs, setPrefs] = useState<ReminderPreferences>(DEFAULT_PREFS);
  const [stage, setStage] = useState<ReminderStage>("form");
  const [errors, setErrors] = useState<Partial<Record<keyof AppointmentFormData, string>>>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [genProgress, setGenProgress] = useState<number>(25);
  const [result, setResult] = useState<ReminderResult | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [smsNotice, setSmsNotice] = useState<{ open: boolean; message: string }>({
    open: false,
    message: "",
  });

  useEffect(() => {
    if (stage !== "generating") return;
    setGenProgress(22);
    const t1 = window.setTimeout(() => setGenProgress(50), 380);
    const t2 = window.setTimeout(() => setGenProgress(78), 820);
    const t3 = window.setTimeout(() => setGenProgress(100), 1350);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [stage]);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const validationErrors = validateAppointmentForm(formData);
    setErrors(validationErrors);
    setApiError(null);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setStage("generating");
    const minDelay = new Promise((resolve) => setTimeout(resolve, 1650));

    try {
      const [reminderRes] = await Promise.all([
        generateReminderApi(formData, prefs),
        minDelay,
      ]);
      setResult(reminderRes);
      onReminderGenerated(formData, reminderRes);
      setStage("result");
    } catch (err) {
      await minDelay;
      setApiError(
        err instanceof Error ? err.message : "Failed to generate reminder. Please try again."
      );
      setStage("form");
    }
  };

  const handleReset = () => {
    onChangeFormData({ ...DEFAULT_APPOINTMENT_DATA });
    setPrefs({ ...DEFAULT_PREFS });
    setErrors({});
    setApiError(null);
    setResult(null);
    setStage("form");
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy via textarea
      const ta = document.createElement("textarea");
      ta.value = result.message;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownload = () => {
    if (!result) return;
    const content = [
      `Healthcare AI - Personalized Appointment Reminder`,
      `Patient: ${formData.name}`,
      `Phone: ${formData.phone_number}`,
      `Appointment: ${formData.appointment_type} (${formData.day_of_week}, ${formatHour12(formData.appointment_hour)})`,
      `Channel: ${result.channel} | Tone: ${result.tone} | Language: ${result.language}`,
      `Engine: ${result.engine}`,
      `------------------------------------------------------------`,
      ``,
      result.message,
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `appointment-reminder-${formData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSendSms = async () => {
    if (!result) return;
    const status = await sendSmsApi(formData.phone_number, result.message);
    setSmsNotice({
      open: true,
      message: status.message,
    });
  };

  const activeGenStep = genProgress < 40 ? 1 : genProgress < 65 ? 2 : genProgress < 95 ? 3 : 4;

  return (
    <div className="space-y-4 animate-fade-slide">
      {/* Header Sub-Banner */}
      <div className="hc-card px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#f87d91] to-[#e4536b] text-white flex items-center justify-center shadow-sm shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[18px] sm:text-[20px] font-extrabold text-[#19305c]">
              Generate Personalized Reminder
            </h2>
            <p className="text-[12.5px] text-[#55709a]">
              Use Generative AI to create a friendly, personalized reminder message for the patient.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl bg-gradient-to-r from-[#eaf8f1] to-[#dff4ea] border border-[#c5ead8] px-4 py-2 shrink-0">
          <LeafDecor className="w-7 h-7" />
          <p className="text-[12.5px] font-semibold text-[#235c47] leading-tight">
            Kind reminders.
            <br />
            Healthier tomorrows.
          </p>
        </div>
      </div>

      {apiError && (
        <div className="rounded-xl border border-[#f5c2c7] bg-[#fff2f3] px-4 py-3 text-[13px] font-medium text-[#b4232c] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{apiError}</span>
        </div>
      )}

      {/* STAGE 1: FORM */}
      {stage === "form" && (
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Column 1: Patient & Appointment Details */}
            <div className="lg:col-span-5 hc-card p-5 space-y-3">
              <div className="flex items-center gap-2 pb-2 border-b border-[#e3eefb]">
                <span className="w-7 h-7 rounded-lg bg-[#4b7bec] text-white flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </span>
                <h3 className="text-[15px] font-extrabold text-[#19305c]">
                  Patient &amp; Appointment Details
                </h3>
              </div>

              <AppointmentFieldsForm
                value={formData}
                onChange={onChangeFormData}
                errors={errors}
                layout="single-column"
              />
            </div>

            {/* Column 2: Reminder Preferences + Preview */}
            <div className="lg:col-span-4 space-y-4">
              <div className="hc-card p-5 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-[#e3eefb]">
                  <span className="w-7 h-7 rounded-lg bg-[#eef4ff] text-[#4b7bec] flex items-center justify-center">
                    <Settings className="w-4 h-4" />
                  </span>
                  <h3 className="text-[15px] font-extrabold text-[#19305c]">
                    Reminder Preferences
                  </h3>
                </div>

                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <label className="text-[12.5px] font-semibold text-[#314c78]">
                      Reminder Tone
                    </label>
                    <select
                      value={prefs.tone}
                      onChange={(e) =>
                        setPrefs({ ...prefs, tone: e.target.value as ReminderTone })
                      }
                      className="w-full rounded-xl border border-[#cfe0f5] bg-[#f8fbff] px-3 py-2 text-[13.5px] font-medium text-[#1b2f52] focus:border-[#4b7bec] focus:bg-white focus:outline-none"
                    >
                      <option value="Friendly & Supportive">Friendly &amp; Supportive</option>
                      <option value="Short & Formal">Short &amp; Formal</option>
                      <option value="Health Tips">Health Tips</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[12.5px] font-semibold text-[#314c78]">
                      Communication Channel
                    </label>
                    <select
                      value={prefs.channel}
                      onChange={(e) =>
                        setPrefs({
                          ...prefs,
                          channel: e.target.value as CommunicationChannel,
                        })
                      }
                      className="w-full rounded-xl border border-[#cfe0f5] bg-[#f8fbff] px-3 py-2 text-[13.5px] font-medium text-[#1b2f52] focus:border-[#4b7bec] focus:bg-white focus:outline-none"
                    >
                      <option value="SMS (Text Message)">SMS (Text Message)</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Email">Email</option>
                      <option value="Voice Call Script">Voice Call Script</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[12.5px] font-semibold text-[#314c78]">
                      Include Health Tips?
                    </label>
                    <select
                      value={prefs.include_health_tips}
                      onChange={(e) =>
                        setPrefs({
                          ...prefs,
                          include_health_tips: e.target.value as "Yes" | "No",
                        })
                      }
                      className="w-full rounded-xl border border-[#cfe0f5] bg-[#f8fbff] px-3 py-2 text-[13.5px] font-medium text-[#1b2f52] focus:border-[#4b7bec] focus:bg-white focus:outline-none"
                    >
                      <option value="Yes">Yes</option>
                      <option value="No">No</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[12.5px] font-semibold text-[#314c78]">Language</label>
                    <select
                      value={prefs.language}
                      onChange={(e) =>
                        setPrefs({
                          ...prefs,
                          language: e.target.value as ReminderLanguage,
                        })
                      }
                      className="w-full rounded-xl border border-[#cfe0f5] bg-[#f8fbff] px-3 py-2 text-[13.5px] font-medium text-[#1b2f52] focus:border-[#4b7bec] focus:bg-white focus:outline-none"
                    >
                      <option value="English">English</option>
                      <option value="Spanish">Spanish</option>
                      <option value="French">French</option>
                      <option value="Hindi">Hindi</option>
                      <option value="Tamil">Tamil</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Reminder Preview Placeholder Card */}
              <div className="hc-card p-5 flex flex-col items-center text-center space-y-2.5 bg-gradient-to-b from-white to-[#f6faff]">
                <div className="w-full flex items-center gap-2 pb-1 border-b border-[#e3eefb]">
                  <Mail className="w-4 h-4 text-[#4b7bec]" />
                  <span className="text-[13.5px] font-extrabold text-[#19305c]">
                    Reminder Preview
                  </span>
                </div>
                <EmptyEnvelopeGraphic className="w-24 h-24" />
                <p className="text-[12px] text-[#55709a] max-w-xs">
                  Fill in the appointment details and preferences, then click{" "}
                  <strong>Generate AI Reminder</strong> to create your personalized message.
                </p>
              </div>
            </div>

            {/* Column 3: Why AI Reminder + Example Templates */}
            <div className="lg:col-span-3 space-y-4">
              <div className="hc-card p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-[#4b7bec]" />
                  <h3 className="text-[14.5px] font-extrabold text-[#19305c]">Why AI Reminder?</h3>
                </div>
                <ul className="space-y-2">
                  {[
                    "Personalized messages based on patient details.",
                    "Improves appointment attendance.",
                    "Builds stronger patient engagement.",
                    "Supports healthier communities.",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-[12px] font-medium text-[#2d4875]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#34a876] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="hc-card p-4 space-y-2.5">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#4b7bec]" />
                  <h3 className="text-[14.5px] font-extrabold text-[#19305c]">
                    Example Templates
                  </h3>
                </div>

                <div className="space-y-2.5 text-[11.5px] text-[#455e88]">
                  <div className="rounded-xl bg-[#f4f8ff] border border-[#e0ecfb] p-2.5">
                    <p className="font-bold text-[#19305c] mb-0.5">“Friendly &amp; Supportive”</p>
                    <p>
                      “Hi [Name]! Just a reminder about your appointment on [Day] at [Time]. We
                      look forward to seeing you!”
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#f4f8ff] border border-[#e0ecfb] p-2.5">
                    <p className="font-bold text-[#19305c] mb-0.5">“Short &amp; Formal”</p>
                    <p>
                      “Reminder: You have an appointment on [Day] at [Time]. Please confirm or
                      contact the clinic.”
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#f4f8ff] border border-[#e0ecfb] p-2.5">
                    <p className="font-bold text-[#19305c] mb-0.5">“With Health Tips”</p>
                    <p>
                      “Hi [Name]! Your health matters. Don&apos;t forget your appointment at [Time].
                      A small step today for a healthier tomorrow!”
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Action Bar */}
          <div className="hc-card px-5 py-3.5 flex flex-wrap items-center justify-center sm:justify-between gap-3">
            <div className="flex items-center gap-2 text-[12.5px] text-[#4c6794]">
              <Sparkles className="w-4 h-4 text-[#4b7bec]" />
              <span>
                Powered by Generative AI — tailored for{" "}
                <strong>{formData.name || "your patient"}</strong>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="hc-btn-secondary font-bold text-[13.5px] py-2 px-5 rounded-xl flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset</span>
              </button>
              <button
                type="submit"
                className="hc-btn-primary text-white font-bold text-[13.5px] py-2 px-6 rounded-xl flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Generate AI Reminder</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* STAGE 2: ANIMATED 4-STEP AI GENERATION PROCESS */}
      {stage === "generating" && (
        <div className="hc-card p-6 space-y-5 animate-fade-slide">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#e6efff] text-[#3b66df] flex items-center justify-center">
              <Settings className="w-5 h-5 animate-spin" />
            </div>
            <div>
              <h3 className="text-[16.5px] font-extrabold text-[#19305c]">
                Generating Your Personalized Reminder
              </h3>
              <p className="text-[12.5px] text-[#55709a]">
                Please wait while our AI creates a customized message using your appointment details.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
            {/* Step 1 */}
            <div className="relative flex">
              <div
                className={`w-full rounded-2xl border p-4 text-center transition-all ${
                  activeGenStep >= 1
                    ? "bg-[#f8fbff] border-[#b7d3f5] shadow-xs"
                    : "bg-[#f9fbfe] border-[#e4eef9] opacity-60"
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-[#dbeafe] text-[#2563eb] flex items-center justify-center mx-auto mb-2.5">
                  <FileText className="w-6 h-6" />
                </div>
                <p className="text-[13px] font-extrabold text-[#19305c] mb-2">
                  1. Appointment Information
                </p>
                <div className="rounded-xl bg-white border border-[#e3eefb] p-2.5 text-[11.5px] text-left text-[#405982] space-y-0.5">
                  <p>
                    <strong>Patient:</strong> {formData.name}
                  </p>
                  <p>
                    <strong>Day:</strong> {formData.day_of_week} (
                    {MONTH_NAMES[formData.appointment_month - 1]})
                  </p>
                  <p>
                    <strong>Time:</strong> {formatHour12(formData.appointment_hour)}
                  </p>
                  <p>
                    <strong>Type:</strong> {formData.appointment_type}
                  </p>
                  <p>
                    <strong>Language:</strong> {prefs.language}
                  </p>
                </div>
              </div>
              <ArrowRight className="hidden lg:block w-5 h-5 text-[#6b9ae2] absolute -right-3.5 top-1/2 -translate-y-1/2 z-10" />
            </div>

            {/* Step 2 */}
            <div className="relative flex">
              <div
                className={`w-full rounded-2xl border p-4 text-center transition-all ${
                  activeGenStep >= 2
                    ? "bg-[#f9f7ff] border-[#cbbff6] shadow-xs"
                    : "bg-[#f9fbfe] border-[#e4eef9] opacity-60"
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-[#ede9fe] text-[#6d28d9] flex items-center justify-center mx-auto mb-2.5">
                  <FileText className="w-6 h-6" />
                </div>
                <p className="text-[13px] font-extrabold text-[#19305c] mb-2">2. Prompt Template</p>
                <div className="rounded-xl bg-white border border-[#eae4fc] p-2.5 text-[11.5px] text-[#405982]">
                  Creating a structured prompt with tone ({prefs.tone}), channel ({prefs.channel}),
                  and appointment context...
                </div>
              </div>
              <ArrowRight className="hidden lg:block w-5 h-5 text-[#6b9ae2] absolute -right-3.5 top-1/2 -translate-y-1/2 z-10" />
            </div>

            {/* Step 3 */}
            <div className="relative flex">
              <div
                className={`w-full rounded-2xl border p-4 text-center transition-all ${
                  activeGenStep >= 3
                    ? "bg-[#f3fbf8] border-[#a9e2cc] shadow-xs"
                    : "bg-[#f9fbfe] border-[#e4eef9] opacity-60"
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-[#d8f3e7] text-[#1c8759] flex items-center justify-center mx-auto mb-2.5">
                  <Cpu className="w-6 h-6" />
                </div>
                <p className="text-[13px] font-extrabold text-[#19305c] mb-2">3. Generative AI</p>
                <div className="rounded-xl bg-white border border-[#d6efe5] p-2.5 text-[11.5px] text-[#405982]">
                  Sending request to AI model... Generating personalized, supportive content...
                </div>
              </div>
              <ArrowRight className="hidden lg:block w-5 h-5 text-[#6b9ae2] absolute -right-3.5 top-1/2 -translate-y-1/2 z-10" />
            </div>

            {/* Step 4 */}
            <div className="flex">
              <div
                className={`w-full rounded-2xl border p-4 text-center transition-all ${
                  activeGenStep >= 4
                    ? "bg-[#fff7f9] border-[#f4c6cf] shadow-xs"
                    : "bg-[#f9fbfe] border-[#e4eef9] opacity-60"
                }`}
              >
                <div className="w-12 h-12 rounded-full bg-[#fde4e9] text-[#d94662] flex items-center justify-center mx-auto mb-2.5">
                  <Mail className="w-6 h-6" />
                </div>
                <p className="text-[13px] font-extrabold text-[#19305c] mb-2">
                  4. Personalized Reminder
                </p>
                <div className="rounded-xl bg-white border border-[#f8dce2] p-2.5 text-[11.5px] text-[#405982]">
                  {activeGenStep >= 4
                    ? "Finalizing your personalized reminder message..."
                    : "Waiting for AI completion..."}
                </div>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-3 rounded-full bg-[#e3edf9] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#5b8def] to-[#3b66df] transition-all duration-300"
                  style={{ width: `${genProgress}%` }}
                />
              </div>
              <span className="text-[13px] font-extrabold text-[#19305c] w-11 text-right">
                {genProgress}%
              </span>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <p className="text-[12.5px] font-semibold text-[#314c78]">
                Generating your personalized reminder...
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef4ff] border border-[#cfe0f8] px-3 py-1 text-[11.5px] font-bold text-[#3b66df]">
                <Sparkles className="w-3.5 h-3.5" />
                Powered by Generative AI
              </span>
            </div>
          </div>
        </div>
      )}

      {/* STAGE 3: GENERATED REMINDER RESULT */}
      {stage === "result" && result && (
        <div className="space-y-4 animate-fade-slide">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left summary + quick edit */}
            <div className="lg:col-span-5 hc-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#e3eefb]">
                <h3 className="text-[15px] font-extrabold text-[#19305c]">
                  Appointment &amp; Preferences
                </h3>
                <button
                  type="button"
                  onClick={() => setStage("form")}
                  className="rounded-lg border border-[#c7daf5] bg-[#f5f9ff] px-3 py-1 text-[12px] font-bold text-[#355890] hover:bg-[#eaf2ff] cursor-pointer"
                >
                  Edit Details
                </button>
              </div>

              <div className="space-y-2 text-[12.5px]">
                {[
                  ["Patient", `${formData.name} (${formData.phone_number})`],
                  ["Appointment Type", formData.appointment_type],
                  [
                    "Schedule",
                    `${formData.day_of_week}, ${MONTH_NAMES[formData.appointment_month - 1]} (Week ${formData.appointment_week}) at ${formatHour12(formData.appointment_hour)}`,
                  ],
                  ["Tone", result.tone],
                  ["Channel", result.channel],
                  ["Language", result.language],
                  ["Health Tips", prefs.include_health_tips],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="flex items-start justify-between gap-3 rounded-xl bg-[#f7faff] border border-[#e2eefb] px-3 py-2"
                  >
                    <span className="text-[#5c769e] font-semibold shrink-0">{label}</span>
                    <span className="font-bold text-[#19305c] text-right">{val}</span>
                  </div>
                ))}
              </div>

              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => handleGenerate()}
                  className="flex-1 hc-btn-primary text-white text-[13px] font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Regenerate</span>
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

            {/* Right AI Generated Reminder Card */}
            <div className="lg:col-span-7 hc-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <AiRobotBadge className="w-9 h-9" />
                  <div>
                    <h3 className="text-[15.5px] font-extrabold text-[#19305c] tracking-wide uppercase">
                      AI Generated Reminder
                    </h3>
                    <p className="text-[11px] font-medium text-[#5c769e]">
                      Engine: {result.engine}
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e5f7ee] border border-[#b4e4cb] px-3 py-1 text-[12px] font-bold text-[#1e7b52]">
                  <CheckCircle2 className="w-4 h-4" />
                  Generated Successfully!
                </span>
              </div>

              {/* Message Display Box */}
              <div className="relative rounded-2xl border border-[#cce4de] bg-gradient-to-br from-[#f1faf7] via-[#f6fbff] to-[#eef6fe] p-5 shadow-inner">
                <div className="whitespace-pre-line text-[14px] leading-relaxed font-medium text-[#1b3158] pr-2">
                  {result.message}
                </div>

                <div className="mt-4 pt-3 border-t border-[#d8eae5] flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[#2b4d7c]">
                    <Heart className="w-4 h-4 text-[#e05263] fill-current" />
                    Take care. Stay healthy!
                  </span>
                  <div className="flex items-center gap-2">
                    <HeartPulseCardGraphic className="w-16 h-12" />
                    <span className="font-handwritten text-[15px] text-[#3d74cf] leading-tight">
                      Your Health
                      <br />
                      Matters Always <span className="text-[#ef6b78]">♥</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Copy, Download, Send via SMS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded-xl border border-[#c7daf5] bg-[#f5f9ff] hover:bg-[#e8f1ff] text-[#254b87] font-bold text-[13px] py-2.5 px-3.5 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <CopyCheck className="w-4 h-4 text-[#2c9c6d]" />
                      <span className="text-[#2c9c6d]">Copied!</span>
                    </>
                  ) : (
                    <>
                      <ClipboardCopy className="w-4 h-4" />
                      <span>Copy Message</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="rounded-xl border border-[#c7daf5] bg-[#f5f9ff] hover:bg-[#e8f1ff] text-[#254b87] font-bold text-[13px] py-2.5 px-3.5 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </button>

                <button
                  type="button"
                  onClick={handleSendSms}
                  className="rounded-xl border border-[#c4c6f5] bg-[#eef0ff] hover:bg-[#e1e4ff] text-[#3a4199] font-bold text-[13px] py-2.5 px-3.5 flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Send via SMS</span>
                </button>
              </div>
            </div>
          </div>

          {/* Bottom 2 informational cards matching screenshot */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="hc-card px-5 py-3.5 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#eaf2ff] text-[#4b7bec] flex items-center justify-center shrink-0">
                <Lightbulb className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-[13.5px] font-extrabold text-[#19305c]">
                  Machine Learning + Generative AI
                </h4>
                <p className="text-[12px] text-[#55709a]">
                  Machine Learning predicts the no-show risk. Generative AI creates personalized
                  communication to improve attendance.
                </p>
              </div>
            </div>
            <div className="hc-card px-5 py-3.5 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-full bg-[#e6f7ef] text-[#2c9c6d] flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-[13.5px] font-extrabold text-[#19305c]">
                  Better Appointments, Healthier Communities
                </h4>
                <p className="text-[12px] text-[#55709a]">
                  Kind, personalized reminders lead to better appointment attendance and healthier
                  lives.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Honest SMS Gateway Notice Modal */}
      {smsNotice.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1a2b4c]/40 backdrop-blur-xs p-4">
          <div className="hc-card max-w-md w-full p-5 space-y-3.5 animate-fade-slide">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-[#fff4de] text-[#b46d0d] flex items-center justify-center shrink-0">
                  <Info className="w-5 h-5" />
                </span>
                <div>
                  <h4 className="text-[15px] font-extrabold text-[#19305c]">
                    SMS Gateway Not Configured
                  </h4>
                  <p className="text-[11.5px] text-[#5c769e]">
                    Target recipient: {formData.phone_number}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSmsNotice({ open: false, message: "" })}
                className="p-1 rounded-lg text-[#5c769e] hover:bg-[#eef4ff] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] text-[#35507c] leading-relaxed">{smsNotice.message}</p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  handleCopy();
                  setSmsNotice({ open: false, message: "" });
                }}
                className="hc-btn-primary text-white text-[12.5px] font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Copy Message Instead</span>
              </button>
              <button
                type="button"
                onClick={() => setSmsNotice({ open: false, message: "" })}
                className="hc-btn-secondary text-[12.5px] font-bold px-4 py-2 rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <PageFooter />
    </div>
  );
};
