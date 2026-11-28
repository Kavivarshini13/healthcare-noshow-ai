import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Calendar,
  CalendarDays,
  CheckCircle2,
  Cpu,
  Info,
  Lightbulb,
  ShieldCheck,
  Target,
  TrendingDown,
  Trophy,
  Users,
} from "lucide-react";
import { LeafDecor } from "../components/Illustrations";
import { PageFooter } from "../components/PageFooter";
import type { AnalyticsResponse, ModelMetric, ModelName } from "../types";

interface AnalyticsPageProps {
  analytics: AnalyticsResponse | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export const AnalyticsPage: React.FC<AnalyticsPageProps> = ({
  analytics,
  loading,
  error,
  onRetry,
}) => {
  const [selectedModelName, setSelectedModelName] = useState<ModelName>("Gradient Boosting");

  const activeMetric: ModelMetric | undefined = useMemo(() => {
    if (!analytics?.models.length) return undefined;
    return (
      analytics.models.find((m) => m.model === selectedModelName) ?? analytics.models[0]
    );
  }, [analytics, selectedModelName]);

  if (loading) {
    return (
      <div className="hc-card p-10 flex flex-col items-center justify-center gap-3 text-center">
        <div className="w-10 h-10 rounded-full border-3 border-[#4b7bec] border-t-transparent animate-spin" />
        <p className="text-[14px] font-bold text-[#19305c]">
          Loading Scikit-learn Model Analytics...
        </p>
        <p className="text-[12px] text-[#5c769e]">
          Retrieving evaluation metrics and confusion matrices.
        </p>
      </div>
    );
  }

  if (error || !analytics || !activeMetric) {
    return (
      <div className="hc-card p-8 text-center space-y-3">
        <p className="text-[15px] font-bold text-[#c42b3c]">
          {error || "Unable to load analytics data."}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="hc-btn-primary text-white text-[13px] font-bold px-5 py-2 rounded-xl cursor-pointer"
        >
          Retry Loading Analytics
        </button>
      </div>
    );
  }

  const { summary, models } = analytics;
  const cm = activeMetric.confusionMatrix;
  const cmMax = Math.max(cm.tn, cm.fp, cm.fn, cm.tp, 1);

  const cellStyle = (val: number) => {
    const ratio = val / cmMax;
    if (ratio >= 0.7) return "bg-[#234385] text-white";
    if (ratio >= 0.4) return "bg-[#4f78c4] text-white";
    if (ratio >= 0.18) return "bg-[#9ebce8] text-[#19305c]";
    return "bg-[#d8e7fa] text-[#19305c]";
  };

  return (
    <div className="space-y-4 animate-fade-slide">
      {/* Top Sub-Header Banner */}
      <div className="hc-card px-5 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#eef4ff] border border-[#cde0f8] text-[#3b66df] flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[18px] sm:text-[20px] font-extrabold text-[#19305c]">
                Analytics &amp; Model Results
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#fff4de] border border-[#f2d69b] px-2.5 py-0.5 text-[11px] font-bold text-[#9c5d09]">
                Demonstration Dataset
              </span>
            </div>
            <p className="text-[12.5px] text-[#55709a]">
              Explore model performance, confusion matrix, and key insights from our Scikit-learn
              evaluation split.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-2xl bg-[#f3f8ff] border border-[#d6e5f8] px-4 py-2 shrink-0">
          <CalendarDays className="w-5 h-5 text-[#4b7bec]" />
          <div className="text-[12px]">
            <p className="font-semibold text-[#5c769e]">Trained / Evaluated</p>
            <p className="font-extrabold text-[#19305c]">{analytics.trainedAt}</p>
          </div>
        </div>
      </div>

      {/* Synthetic Demonstration Data Disclosure */}
      <div className="rounded-xl border border-[#cfe0f8] bg-[#eef5ff] px-4 py-2.5 flex items-center gap-2.5 text-[12px] text-[#2c4b82]">
        <Info className="w-4 h-4 text-[#4b7bec] shrink-0" />
        <span>
          <strong>Demonstration Data Notice:</strong> {summary.datasetDescription}
        </span>
      </div>

      {/* 4 KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="hc-card p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#e4f7ef] text-[#2c9c6d] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[12px] font-semibold text-[#55709a]">Total Appointments (Demo)</p>
            <p className="text-[22px] font-extrabold text-[#19305c] leading-tight">
              {summary.totalAppointments.toLocaleString()}
            </p>
            <p className="text-[11px] font-semibold text-[#2c9c6d]">
              {summary.testSetSize.toLocaleString()} stratified test samples
            </p>
          </div>
        </div>

        <div className="hc-card p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#e8f0fe] text-[#3b66df] flex items-center justify-center shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[12px] font-semibold text-[#55709a]">No-Show Rate (Demo)</p>
            <p className="text-[22px] font-extrabold text-[#19305c] leading-tight">
              {summary.noShowRate}%
            </p>
            <p className="text-[11px] font-semibold text-[#2c9c6d] inline-flex items-center gap-1">
              <TrendingDown className="w-3.5 h-3.5" />
              {summary.noShowCount.toLocaleString()} simulated misses
            </p>
          </div>
        </div>

        <div className="hc-card p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#e8f0fe] text-[#3b66df] flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[12px] font-semibold text-[#55709a]">
              Model Accuracy ({activeMetric.model})
            </p>
            <p className="text-[22px] font-extrabold text-[#19305c] leading-tight">
              {activeMetric.accuracy.toFixed(2)}%
            </p>
            <p className="text-[11px] font-semibold text-[#4b7bec]">
              ROC-AUC: {activeMetric.rocAuc.toFixed(2)}%
            </p>
          </div>
        </div>

        <div className="hc-card p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#e4f7ef] text-[#2c9c6d] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[12px] font-semibold text-[#55709a]">Appointments Supported</p>
            <p className="text-[16px] font-extrabold text-[#19305c] leading-tight">
              Healthier Communities
            </p>
            <p className="text-[11px] font-semibold text-[#2c9c6d]">
              Proactive AI Outreach Ready
            </p>
          </div>
        </div>
      </div>

      {/* Model Comparison Table + Selected Model Card */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 hc-card p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#eef4ff] text-[#4b7bec] flex items-center justify-center">
                <Cpu className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-[15.5px] font-extrabold text-[#19305c]">
                  Machine Learning Model Comparison
                </h3>
                <p className="text-[12px] text-[#55709a]">
                  Measured performance on the synthetic test dataset. Click any model row to inspect
                  its confusion matrix.
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#dce9f9]">
            <table className="w-full text-left border-collapse text-[13px]">
              <thead>
                <tr className="bg-[#eff5fe] text-[#304a77] border-b border-[#dce9f9]">
                  <th className="py-2.5 px-3.5 font-bold">Model</th>
                  <th className="py-2.5 px-3 font-bold">Accuracy</th>
                  <th className="py-2.5 px-3 font-bold">Precision</th>
                  <th className="py-2.5 px-3 font-bold">Recall</th>
                  <th className="py-2.5 px-3 font-bold">F1 Score</th>
                  <th className="py-2.5 px-3 font-bold">ROC-AUC</th>
                </tr>
              </thead>
              <tbody>
                {models.map((row) => {
                  const isSelected = row.model === activeMetric.model;
                  return (
                    <tr
                      key={row.model}
                      onClick={() => setSelectedModelName(row.model)}
                      className={`border-b border-[#eaf2fb] last:border-b-0 cursor-pointer transition-colors ${
                        isSelected
                          ? "bg-[#e3edfd] font-extrabold text-[#19305c]"
                          : "bg-white hover:bg-[#f6faff] text-[#2e4875]"
                      }`}
                    >
                      <td className="py-2.5 px-3.5 flex items-center gap-2">
                        <span>{row.model}</span>
                        {row.model === "Gradient Boosting" && (
                          <span className="rounded-full bg-[#3b66df] text-white text-[10px] font-bold px-2 py-0.5">
                            Default
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3">{row.accuracy.toFixed(2)}%</td>
                      <td className="py-2.5 px-3">{row.precision.toFixed(2)}%</td>
                      <td className="py-2.5 px-3">{row.recall.toFixed(2)}%</td>
                      <td className="py-2.5 px-3">{row.f1Score.toFixed(2)}%</td>
                      <td className="py-2.5 px-3">{row.rocAuc.toFixed(2)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Model Card */}
        <div className="xl:col-span-4 hc-card p-5 space-y-3 bg-gradient-to-br from-[#f8fbff] to-[#eef8f3]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#e4f7ef] text-[#2c9c6d] flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[12px] font-bold text-[#2b6b4f]">Selected Model</p>
              <h3 className="text-[16px] font-extrabold text-[#19305c]">{activeMetric.model}</h3>
            </div>
          </div>

          <ul className="space-y-2 text-[12.5px] font-semibold text-[#2d4875]">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2c9c6d] shrink-0" />
              <span>Recall: {activeMetric.recall.toFixed(2)}% (No-Show Detection)</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2c9c6d] shrink-0" />
              <span>F1 Score: {activeMetric.f1Score.toFixed(2)}%</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2c9c6d] shrink-0" />
              <span>ROC-AUC: {activeMetric.rocAuc.toFixed(2)}%</span>
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#2c9c6d] shrink-0" />
              <span>Evaluated with Scikit-learn Stratified Split</span>
            </li>
          </ul>

          <div className="rounded-xl bg-white/90 border border-[#d6e7f4] p-3 text-[11.5px] italic text-[#385483]">
            “We prioritize models with strong recall and ROC-AUC to better identify potential
            no-shows and enable proactive, supportive reminders.”
          </div>
        </div>
      </div>

      {/* Confusion Matrix + Key Insights */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Confusion Matrix */}
        <div className="xl:col-span-6 hc-card p-5 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#eef4ff] text-[#3b66df] flex items-center justify-center">
              <Target className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-[15.5px] font-extrabold text-[#19305c]">
                Confusion Matrix - {activeMetric.model}
              </h3>
              <p className="text-[12px] text-[#55709a]">
                Shows the correct and incorrect predictions made on the test dataset.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            {/* Matrix Grid */}
            <div className="flex-1 max-w-md">
              <div className="text-center text-[12px] font-bold text-[#35507c] mb-1.5 pl-16">
                Predicted
              </div>
              <div className="grid grid-cols-[64px_1fr_1fr] gap-2 items-center">
                <div />
                <div className="text-center text-[12px] font-bold text-[#4c6794]">Attend</div>
                <div className="text-center text-[12px] font-bold text-[#4c6794]">No-Show</div>

                {/* Actual Attend Row */}
                <div className="text-right pr-2 text-[12px] font-bold text-[#35507c]">
                  <span className="block text-[10px] text-[#6d85ad]">Actual</span>
                  Attend
                </div>
                <div
                  className={`rounded-xl py-5 px-3 text-center transition-colors ${cellStyle(cm.tn)}`}
                >
                  <p className="text-[19px] font-extrabold">{cm.tn.toLocaleString()}</p>
                  <p className="text-[11px] font-semibold opacity-90">(TN)</p>
                </div>
                <div
                  className={`rounded-xl py-5 px-3 text-center transition-colors ${cellStyle(cm.fp)}`}
                >
                  <p className="text-[19px] font-extrabold">{cm.fp.toLocaleString()}</p>
                  <p className="text-[11px] font-semibold opacity-90">(FP)</p>
                </div>

                {/* Actual No-Show Row */}
                <div className="text-right pr-2 text-[12px] font-bold text-[#35507c]">No-Show</div>
                <div
                  className={`rounded-xl py-5 px-3 text-center transition-colors ${cellStyle(cm.fn)}`}
                >
                  <p className="text-[19px] font-extrabold">{cm.fn.toLocaleString()}</p>
                  <p className="text-[11px] font-semibold opacity-90">(FN)</p>
                </div>
                <div
                  className={`rounded-xl py-5 px-3 text-center transition-colors ${cellStyle(cm.tp)}`}
                >
                  <p className="text-[19px] font-extrabold">{cm.tp.toLocaleString()}</p>
                  <p className="text-[11px] font-semibold opacity-90">(TP)</p>
                </div>
              </div>
            </div>

            {/* Color Scale Legend */}
            <div className="hidden sm:flex flex-col items-center gap-1 text-[10.5px] font-bold text-[#5c769e]">
              <span>Count</span>
              <span className="text-[10px]">{cmMax.toLocaleString()}</span>
              <div className="w-3.5 h-36 rounded-full bg-gradient-to-b from-[#234385] via-[#6d95db] to-[#d8e7fa] border border-[#c7daf5]" />
              <span className="text-[10px]">0</span>
            </div>
          </div>

          <div className="rounded-xl bg-[#eef4ff] border border-[#d6e5f8] px-3.5 py-2.5 flex items-center gap-2 text-[12px] text-[#355485]">
            <Info className="w-4 h-4 text-[#4b7bec] shrink-0" />
            <span>
              The confusion matrix evaluates {summary.testSetSize.toLocaleString()} held-out test
              records from the synthetic demonstration dataset.
            </span>
          </div>
        </div>

        {/* Key Insights */}
        <div className="xl:col-span-6 hc-card p-5 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#eef4ff] text-[#4b7bec] flex items-center justify-center">
                <Lightbulb className="w-4 h-4" />
              </span>
              <h3 className="text-[15.5px] font-extrabold text-[#19305c]">Key Insights</h3>
            </div>

            <ul className="space-y-2.5 text-[13px] text-[#2d4875]">
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2c9c6d] shrink-0 mt-0.5" />
                <span>
                  The model correctly predicted <strong>{cm.tn.toLocaleString()}</strong> attended
                  appointments (True Negatives).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2c9c6d] shrink-0 mt-0.5" />
                <span>
                  It correctly identified <strong>{cm.tp.toLocaleString()}</strong> no-shows (True
                  Positives).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2c9c6d] shrink-0 mt-0.5" />
                <span>
                  There were <strong>{cm.fp.toLocaleString()}</strong> appointments incorrectly
                  flagged as no-show (False Positives).
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#2c9c6d] shrink-0 mt-0.5" />
                <span>
                  There were <strong>{cm.fn.toLocaleString()}</strong> no-shows incorrectly
                  predicted as attended (False Negatives).
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-[#fff5f6] to-[#ffecee] border border-[#f6cad0] p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-white text-[#e04f5f] flex items-center justify-center shrink-0 shadow-xs">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-[13.5px] font-extrabold text-[#b32837]">Goal</h4>
              <p className="text-[12px] text-[#6d3239]">
                Minimize missed no-shows (False Negatives) to improve patient engagement, reminder
                targeting, and clinic resource planning.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Interactive Visual Charts (No-Show Trends & Model Metric Bars) */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Chart 1: No-Show Rate by Waiting Days */}
        <div className="hc-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[15px] font-extrabold text-[#19305c]">
                No-Show Rate by Waiting Days (Demo Data)
              </h3>
              <p className="text-[12px] text-[#55709a]">
                Longer lead times between scheduling and visit correlate with higher missed rates.
              </p>
            </div>
          </div>
          <div className="space-y-2.5 pt-1">
            {summary.byWaitingDays.map((bucket) => (
              <div key={bucket.label} className="space-y-1">
                <div className="flex justify-between text-[12px] font-bold text-[#2d4875]">
                  <span>
                    {bucket.label}{" "}
                    <span className="font-normal text-[#6b83aa]">
                      ({bucket.total.toLocaleString()} appts)
                    </span>
                  </span>
                  <span className="text-[#3b66df]">{bucket.noShowRate}%</span>
                </div>
                <div className="h-3 rounded-full bg-[#e6effb] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#5b8def] to-[#3b66df]"
                    style={{ width: `${Math.min(100, bucket.noShowRate * 1.8)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 2: No-Show Rate by Appointment Type & SMS Impact */}
        <div className="hc-card p-5 space-y-4">
          <div>
            <h3 className="text-[15px] font-extrabold text-[#19305c]">
              No-Show Rate by Appointment Type &amp; SMS (Demo Data)
            </h3>
            <p className="text-[12px] text-[#55709a]">
              Comparison across clinic departments and whether an SMS reminder was received.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {summary.bySms.map((item) => (
              <div
                key={item.label}
                className={`rounded-xl border p-3 ${
                  item.label.includes("Yes")
                    ? "bg-[#eefaf3] border-[#bde6cf]"
                    : "bg-[#fff5f6] border-[#f4c9cf]"
                }`}
              >
                <p className="text-[12px] font-bold text-[#35507c]">{item.label}</p>
                <p className="text-[20px] font-extrabold text-[#19305c]">{item.noShowRate}%</p>
                <p className="text-[11px] text-[#5c769e]">
                  {item.total.toLocaleString()} appointments
                </p>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {summary.byAppointmentType.map((item) => (
              <div key={item.label} className="flex items-center gap-3 text-[12px]">
                <span className="w-36 truncate font-semibold text-[#2d4875]">{item.label}</span>
                <div className="flex-1 h-2.5 rounded-full bg-[#e6effb] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#52b788] to-[#3c976d]"
                    style={{ width: `${Math.min(100, item.noShowRate * 2.2)}%` }}
                  />
                </div>
                <span className="w-11 text-right font-extrabold text-[#19305c]">
                  {item.noShowRate}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Banner matching screenshot */}
      <div className="hc-card px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 bg-gradient-to-r from-[#f4f9ff] to-[#eef8f3]">
        <div className="flex items-center gap-3">
          <LeafDecor className="w-8 h-8" />
          <div>
            <p className="text-[13.5px] font-extrabold text-[#19305c]">
              Smarter Predictions. Healthier Communities.
            </p>
            <p className="text-[12px] text-[#55709a]">
              Using AI responsibly to support better healthcare for everyone.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <LeafDecor className="w-6 h-6" />
          <span className="font-handwritten text-[16px] text-[#3d74cf]">
            Together for a Healthier Tomorrow <span className="text-[#ef6b78]">♥</span>
          </span>
        </div>
      </div>

      <PageFooter />
    </div>
  );
};
