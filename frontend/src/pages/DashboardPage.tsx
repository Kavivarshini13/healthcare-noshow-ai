import React from "react";
import {
  Activity,
  ArrowRight,
  BarChart3,
  BellRing,
  CalendarCheck,
  Search,
  Sparkles,
  TrendingDown,
  Users,
} from "lucide-react";
import { DoctorPatientIllustration, LeafDecor } from "../components/Illustrations";
import { PageFooter } from "../components/PageFooter";
import type {
  AnalyticsResponse,
  NavPage,
  SessionPredictionItem,
} from "../types";

interface DashboardPageProps {
  analytics: AnalyticsResponse | null;
  history: SessionPredictionItem[];
  reminderCount: number;
  onNavigate: (page: NavPage) => void;
  onSelectHistoryForReminder: (item: SessionPredictionItem) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  analytics,
  history,
  reminderCount,
  onNavigate,
  onSelectHistoryForReminder,
}) => {
  const gbModel =
    analytics?.models.find((m) => m.model === "Gradient Boosting") ?? analytics?.models[0];

  return (
    <div className="space-y-4 animate-fade-slide">
      {/* Welcome Overview Hero Card */}
      <div className="hc-card p-5 sm:p-6 flex flex-col lg:flex-row items-center justify-between gap-5 bg-gradient-to-r from-white via-[#f7fbff] to-[#eef8f3]">
        <div className="space-y-2.5 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#e6f7ee] border border-[#bfe6d1] px-3 py-1 text-[11.5px] font-bold text-[#1d7850]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Scikit-learn ML + Personalized AI Reminders</span>
          </div>
          <h2 className="text-[20px] sm:text-[24px] font-extrabold text-[#19305c] leading-snug">
            Welcome to Healthcare AI Operations Dashboard
          </h2>
          <p className="text-[13.5px] text-[#4b6591] leading-relaxed">
            Predict appointment no-show likelihood in real time using our trained Scikit-learn
            classification models, inspect risk thresholds, and craft warm, personalized patient
            reminders across multiple channels and languages.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate("predict")}
              className="hc-btn-primary text-white text-[13.5px] font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 cursor-pointer"
            >
              <Search className="w-4 h-4" />
              <span>Predict No-Show Risk</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate("reminder")}
              className="rounded-xl bg-[#e7f7ef] border border-[#a5dec1] text-[#1c734e] hover:bg-[#d8f3e5] text-[13.5px] font-bold px-5 py-2.5 flex items-center gap-2 transition-colors cursor-pointer"
            >
              <BellRing className="w-4 h-4" />
              <span>Generate AI Reminder</span>
            </button>
          </div>
        </div>

        <div className="w-full max-w-[270px] shrink-0">
          <DoctorPatientIllustration className="w-full h-36" />
        </div>
      </div>

      {/* 4 Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="hc-card p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#e8f0fe] text-[#3b66df] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[12px] font-semibold text-[#55709a]">Demo Dataset Records</p>
            <p className="text-[22px] font-extrabold text-[#19305c]">
              {analytics ? analytics.summary.totalAppointments.toLocaleString() : "—"}
            </p>
            <p className="text-[11px] font-semibold text-[#4b7bec]">Synthetic training cohort</p>
          </div>
        </div>

        <div className="hc-card p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#fff2f3] text-[#e04f5f] flex items-center justify-center shrink-0">
            <TrendingDown className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[12px] font-semibold text-[#55709a]">Baseline No-Show Rate</p>
            <p className="text-[22px] font-extrabold text-[#19305c]">
              {analytics ? `${analytics.summary.noShowRate}%` : "—"}
            </p>
            <p className="text-[11px] font-semibold text-[#c93545]">Synthetic benchmark rate</p>
          </div>
        </div>

        <div className="hc-card p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#e4f7ef] text-[#2c9c6d] flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[12px] font-semibold text-[#55709a]">Gradient Boosting Accuracy</p>
            <p className="text-[22px] font-extrabold text-[#19305c]">
              {gbModel ? `${gbModel.accuracy.toFixed(1)}%` : "—"}
            </p>
            <p className="text-[11px] font-semibold text-[#2c9c6d]">
              {gbModel ? `Recall ${gbModel.recall.toFixed(1)}%` : "Evaluating..."}
            </p>
          </div>
        </div>

        <div className="hc-card p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#f3efff] text-[#6d48d6] flex items-center justify-center shrink-0">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[12px] font-semibold text-[#55709a]">Session Activity</p>
            <p className="text-[22px] font-extrabold text-[#19305c]">
              {history.length} / {reminderCount}
            </p>
            <p className="text-[11px] font-semibold text-[#6d48d6]">
              Predictions / AI Reminders
            </p>
          </div>
        </div>
      </div>

      {/* Quick Navigation Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate("predict")}
          className="hc-card p-5 text-left hover:border-[#7aa9eb] hover:-translate-y-0.5 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="w-10 h-10 rounded-xl bg-[#e8f0fe] text-[#3b66df] flex items-center justify-center">
              <Search className="w-5 h-5" />
            </span>
            <ArrowRight className="w-4 h-4 text-[#6d98d8] group-hover:translate-x-1 transition-transform" />
          </div>
          <h3 className="text-[15.5px] font-extrabold text-[#19305c]">Predict No-Show Risk</h3>
          <p className="text-[12.5px] text-[#55709a] mt-1">
            Run our 8-step Scikit-learn pipeline on 14 patient &amp; appointment features with
            configurable Low/Medium/High thresholds.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("reminder")}
          className="hc-card p-5 text-left hover:border-[#7ad1ab] hover:-translate-y-0.5 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="w-10 h-10 rounded-xl bg-[#e5f7ee] text-[#2c9c6d] flex items-center justify-center">
              <BellRing className="w-5 h-5" />
            </span>
            <ArrowRight className="w-4 h-4 text-[#52b788] group-hover:translate-x-1 transition-transform" />
          </div>
          <h3 className="text-[15.5px] font-extrabold text-[#19305c]">AI Personalized Reminder</h3>
          <p className="text-[12.5px] text-[#55709a] mt-1">
            Create warm, multilingual reminders across SMS, WhatsApp, Email, or Voice scripts with
            optional health tips.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("analytics")}
          className="hc-card p-5 text-left hover:border-[#a293f2] hover:-translate-y-0.5 transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="w-10 h-10 rounded-xl bg-[#f1eeff] text-[#6d48d6] flex items-center justify-center">
              <BarChart3 className="w-5 h-5" />
            </span>
            <ArrowRight className="w-4 h-4 text-[#7c5ce6] group-hover:translate-x-1 transition-transform" />
          </div>
          <h3 className="text-[15.5px] font-extrabold text-[#19305c]">Analytics &amp; Metrics</h3>
          <p className="text-[12.5px] text-[#55709a] mt-1">
            Compare Logistic Regression, Decision Tree, Random Forest, and Gradient Boosting with
            live confusion matrices.
          </p>
        </button>
      </div>

      {/* Recent Session Predictions Table */}
      <div className="hc-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <LeafDecor className="w-6 h-6" />
            <h3 className="text-[15.5px] font-extrabold text-[#19305c]">
              Recent Appointment Assessments
            </h3>
          </div>
          <span className="text-[11.5px] font-semibold text-[#5c769e]">
            {history.length === 0
              ? "Run a prediction to populate session history"
              : `${history.length} assessment(s) in current session`}
          </span>
        </div>

        {history.length === 0 ? (
          <div className="rounded-xl bg-[#f6faff] border border-[#e0ecfb] p-6 text-center space-y-2">
            <p className="text-[13.5px] font-semibold text-[#314c78]">
              No predictions have been run in this session yet.
            </p>
            <p className="text-[12px] text-[#5c769e]">
              Click &ldquo;Predict No-Show Risk&rdquo; to evaluate a patient appointment and send
              a personalized reminder.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#dce9f9]">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#eff5fe] text-[#304a77] border-b border-[#dce9f9]">
                  <th className="py-2.5 px-3.5 font-bold">Time</th>
                  <th className="py-2.5 px-3 font-bold">Patient</th>
                  <th className="py-2.5 px-3 font-bold">Department</th>
                  <th className="py-2.5 px-3 font-bold">Day</th>
                  <th className="py-2.5 px-3 font-bold">Probability</th>
                  <th className="py-2.5 px-3 font-bold">Risk</th>
                  <th className="py-2.5 px-3 font-bold text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {history.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-[#eaf2fb] last:border-b-0 hover:bg-[#f7faff]"
                  >
                    <td className="py-2.5 px-3.5 text-[#5c769e]">{item.timestamp}</td>
                    <td className="py-2.5 px-3 font-bold text-[#19305c]">{item.patientName}</td>
                    <td className="py-2.5 px-3 text-[#35507c]">{item.appointmentType}</td>
                    <td className="py-2.5 px-3 text-[#35507c]">{item.dayOfWeek}</td>
                    <td className="py-2.5 px-3 font-extrabold text-[#19305c]">
                      {item.probability.toFixed(1)}%
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          item.riskCategory === "High"
                            ? "bg-[#fde3e6] text-[#c42b3c]"
                            : item.riskCategory === "Medium"
                              ? "bg-[#fef0d1] text-[#b46d0d]"
                              : "bg-[#dcf5e8] text-[#1c7c52]"
                        }`}
                      >
                        {item.riskCategory}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => onSelectHistoryForReminder(item)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#e8f0fe] hover:bg-[#d8e7fd] text-[#2c57b5] px-2.5 py-1 text-[11.5px] font-bold cursor-pointer"
                      >
                        <BellRing className="w-3 h-3" />
                        <span>Create Reminder</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <PageFooter />
    </div>
  );
};
