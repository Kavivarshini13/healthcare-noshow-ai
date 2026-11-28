import React from "react";
import {
  ArrowRight,
  BarChart3,
  Brain,
  Code2,
  FileText,
  Layers,
  Lightbulb,
  Lock,
  Mail,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from "lucide-react";
import { DoctorClipboardIllustration, LeafDecor } from "../components/Illustrations";
import { PageFooter } from "../components/PageFooter";

export const AboutPage: React.FC = () => {
  return (
    <div className="space-y-4 animate-fade-slide">
      {/* Project Overview Card */}
      <div className="hc-card p-5 sm:p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2.5 max-w-2xl">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#4b7bec] text-white flex items-center justify-center shadow-xs">
              <FileText className="w-5 h-5" />
            </span>
            <h2 className="text-[19px] font-extrabold text-[#19305c]">Project Overview</h2>
          </div>
          <p className="text-[14px] text-[#3b5684] leading-relaxed">
            Healthcare AI is an AI-driven system designed to estimate appointment no-show risk using
            appointment-related and scheduling data, and to help clinics send friendly,
            personalized appointment reminders so patients stay connected with their care.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0 bg-[#f3f8ff] border border-[#dce9f9] rounded-2xl px-4 py-2">
          <DoctorClipboardIllustration className="w-28 h-28" />
        </div>
      </div>

      {/* How It Works Flow Card */}
      <div className="hc-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#eef4ff] text-[#3b66df] flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </span>
          <div>
            <h2 className="text-[18px] font-extrabold text-[#19305c]">How It Works</h2>
            <p className="text-[12.5px] text-[#55709a]">
              From appointment details to a personalized AI-powered reminder.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
          {[
            {
              title: "Appointment Details",
              desc: "Enter patient and appointment scheduling information.",
              icon: FileText,
              cardBg: "bg-[#f2f7ff] border-[#cfe1f9]",
              iconBg: "bg-[#4b7bec] text-white",
            },
            {
              title: "Machine Learning Model",
              desc: "Process features, encode, scale, and predict no-show risk.",
              icon: Brain,
              cardBg: "bg-[#eefaf3] border-[#c4ebd6]",
              iconBg: "bg-[#3ca877] text-white",
            },
            {
              title: "No-Show Risk",
              desc: "Get the no-show probability and risk category (Low / Medium / High).",
              icon: BarChart3,
              cardBg: "bg-[#fff4f5] border-[#f6cfd4]",
              iconBg: "bg-[#e35d6a] text-white",
            },
            {
              title: "Personalized Reminder",
              desc: "Generate a friendly, supportive AI reminder for the patient.",
              icon: Mail,
              cardBg: "bg-[#f5f2ff] border-[#dcd3fb]",
              iconBg: "bg-[#7c5ce6] text-white",
            },
          ].map((step, idx) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className="relative flex">
                <div
                  className={`w-full rounded-2xl border p-4 flex items-start gap-3 ${step.cardBg}`}
                >
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${step.iconBg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <div>
                    <h3 className="text-[14px] font-extrabold text-[#19305c]">{step.title}</h3>
                    <p className="text-[12px] text-[#455f8a] mt-1 leading-snug">{step.desc}</p>
                  </div>
                </div>
                {idx < 3 && (
                  <ArrowRight className="hidden lg:block w-4 h-4 text-[#6d98d8] absolute -right-2.5 top-1/2 -translate-y-1/2 z-10" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom 3-Column Section: Tech Stack, Responsible AI, Project Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Technology Stack (Actual Stack Implemented) */}
        <div className="hc-card p-5 space-y-3.5">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#eef4ff] text-[#4b7bec] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-[15.5px] font-extrabold text-[#19305c]">Technology Stack</h3>
              <p className="text-[11.5px] text-[#55709a]">
                Actual technologies powering this application.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="rounded-xl bg-[#f6faff] border border-[#dce9f9] p-3 space-y-1">
              <div className="w-8 h-8 rounded-lg bg-[#e6f0ff] text-[#2b5ea8] flex items-center justify-center">
                <Code2 className="w-4 h-4" />
              </div>
              <p className="text-[13px] font-extrabold text-[#19305c]">Python + Flask</p>
              <p className="text-[11px] text-[#55709a]">Backend API &amp; Data Pipeline</p>
            </div>

            <div className="rounded-xl bg-[#fff8f0] border border-[#f5dfc1] p-3 space-y-1">
              <div className="w-8 h-8 rounded-lg bg-[#ffeed8] text-[#c76d16] flex items-center justify-center">
                <Brain className="w-4 h-4" />
              </div>
              <p className="text-[13px] font-extrabold text-[#19305c]">Scikit-learn</p>
              <p className="text-[11px] text-[#55709a]">ML Classification Models</p>
            </div>

            <div className="rounded-xl bg-[#f2f8ff] border border-[#cfe2fb] p-3 space-y-1">
              <div className="w-8 h-8 rounded-lg bg-[#dcebff] text-[#2b6cb0] flex items-center justify-center">
                <Layers className="w-4 h-4" />
              </div>
              <p className="text-[13px] font-extrabold text-[#19305c]">React + Vite</p>
              <p className="text-[11px] text-[#55709a]">Responsive Web Frontend</p>
            </div>

            <div className="rounded-xl bg-[#eefaf4] border border-[#c3ebd7] p-3 space-y-1">
              <div className="w-8 h-8 rounded-lg bg-[#d8f3e5] text-[#1e7b52] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
              <p className="text-[13px] font-extrabold text-[#19305c]">Generative AI</p>
              <p className="text-[11px] text-[#55709a]">Personalized NLG Reminders</p>
            </div>
          </div>
        </div>

        {/* Responsible AI & Privacy */}
        <div className="hc-card p-5 space-y-3.5">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#eef4ff] text-[#4b7bec] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-[15.5px] font-extrabold text-[#19305c]">
                Responsible AI &amp; Privacy
              </h3>
              <p className="text-[11.5px] text-[#55709a]">
                Committed to safe, transparent, ethical healthcare support.
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="rounded-xl bg-[#eefaf4] border border-[#cdecdb] p-3 flex items-start gap-2.5">
              <Users className="w-4 h-4 text-[#2c9c6d] shrink-0 mt-0.5" />
              <p className="text-[12px] text-[#234e3d]">
                Risk scores are intended for authorized scheduling staff with{" "}
                <strong>human oversight</strong> and must never be treated as medical decisions.
              </p>
            </div>
            <div className="rounded-xl bg-[#eefaf4] border border-[#cdecdb] p-3 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-[#2c9c6d] shrink-0 mt-0.5" />
              <p className="text-[12px] text-[#234e3d]">
                Patient reminders stay warm and supportive without exposing internal risk scores or
                model logic.
              </p>
            </div>
            <div className="rounded-xl bg-[#eefaf4] border border-[#cdecdb] p-3 flex items-start gap-2.5">
              <FileText className="w-4 h-4 text-[#2c9c6d] shrink-0 mt-0.5" />
              <p className="text-[12px] text-[#234e3d]">
                Data minimization: avoids unnecessary sensitive clinical information and protects
                patient privacy.
              </p>
            </div>
          </div>
        </div>

        {/* Project Goals */}
        <div className="hc-card p-5 space-y-3.5">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#eef4ff] text-[#4b7bec] flex items-center justify-center">
              <Target className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-[15.5px] font-extrabold text-[#19305c]">Project Goals</h3>
              <p className="text-[11.5px] text-[#55709a]">Key objectives of Healthcare AI.</p>
            </div>
          </div>

          <ol className="space-y-2.5">
            {[
              "Identify appointments with a higher risk of being missed.",
              "Support proactive, personalized reminders to improve attendance.",
              "Help healthcare providers optimize appointment management.",
              "Reduce wasted clinical capacity and improve patient care continuity.",
            ].map((goal, idx) => (
              <li
                key={goal}
                className="rounded-xl bg-[#f6faff] border border-[#dce9f9] px-3.5 py-2.5 flex items-center gap-3 text-[12.5px] font-medium text-[#2b4876]"
              >
                <span className="w-6 h-6 rounded-full bg-[#3ca877] text-white text-[12px] font-extrabold flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <span>{goal}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Bottom Summary Banner matching screenshot */}
      <div className="hc-card px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 bg-gradient-to-r from-[#eef5ff] to-[#eefaf3]">
        <div className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-full bg-white text-[#4b7bec] flex items-center justify-center shadow-xs">
            <Lightbulb className="w-4 h-4" />
          </span>
          <p className="text-[13.5px] font-bold text-[#19305c]">
            <span className="text-[#2b5ec7]">Machine Learning</span> predicts risk.{" "}
            <span className="text-[#238a5c]">Generative AI</span> creates the reminder.
          </p>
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
