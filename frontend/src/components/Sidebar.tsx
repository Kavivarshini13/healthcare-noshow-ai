import React from "react";
import {
  BarChart3,
  BellRing,
  Info,
  LayoutDashboard,
  Search,
  X,
} from "lucide-react";
import type { NavPage } from "../types";
import { DoctorClipboardIllustration, HeartPulseLogo } from "./Illustrations";

interface SidebarProps {
  activePage: NavPage;
  onSelectPage: (page: NavPage) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavPage; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "predict", label: "Predict No-Show", icon: Search },
  { id: "reminder", label: "AI Reminder", icon: BellRing },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "about", label: "About", icon: Info },
];

const SIDEBAR_META: Record<NavPage, { badge: string; quote: string }> = {
  dashboard: {
    badge: "Healthy People\nHappier Communities ♥",
    quote: "“Small reminders today, healthier tomorrows.”",
  },
  predict: {
    badge: "Better Visits\nBrighter Lives ♥",
    quote: "“Small reminders today, healthier tomorrows.”",
  },
  reminder: {
    badge: "Healthy People\nHappier Communities ♥",
    quote: "“Small reminders today, healthier tomorrows.”",
  },
  analytics: {
    badge: "Healthy People\nHappier Communities ♥",
    quote: "“Data for Healthier Tomorrows.”",
  },
  about: {
    badge: "Healthy People\nHappier Communities ♥",
    quote: "“Smarter care through responsible AI.”",
  },
};

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  onSelectPage,
  mobileOpen,
  onCloseMobile,
}) => {
  const meta = SIDEBAR_META[activePage];

  const content = (
    <div className="flex flex-col h-full bg-gradient-to-b from-[#f8fbff] via-[#f3f8ff] to-[#e9f2fe] border-r border-[#d7e5f7] px-3.5 py-5 select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-1 mb-6">
        <button
          type="button"
          onClick={() => {
            onSelectPage("dashboard");
            onCloseMobile();
          }}
          className="flex flex-col items-center w-full text-center group cursor-pointer"
        >
          <HeartPulseLogo className="w-12 h-12 mb-1.5 transition-transform group-hover:scale-105" />
          <span className="text-[19px] font-extrabold tracking-tight text-[#2552a8]">
            Healthcare AI
          </span>
          <span className="text-[11px] font-medium text-[#4f678e] leading-tight mt-0.5">
            Smarter Appointments
            <br />
            Healthier Tomorrows
          </span>
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-[#4f678e] hover:bg-white/70"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="space-y-1.5 flex-1" aria-label="Primary Navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectPage(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] font-semibold transition-all cursor-pointer ${
                isActive
                  ? "bg-gradient-to-r from-[#4b7bec] to-[#3b66df] text-white shadow-[0_6px_16px_-4px_rgba(59,102,223,0.48)]"
                  : "text-[#31476b] hover:bg-white/80 hover:text-[#2552a8]"
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? "text-white" : "text-[#3e5882]"}`} />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Doctor Illustration + Quote */}
      <div className="mt-4 pt-3 flex flex-col items-center text-center">
        <div className="relative w-full flex items-center justify-center">
          <span className="absolute left-0 top-1 font-handwritten text-[15px] leading-tight text-[#3d74cf] whitespace-pre-line text-left -rotate-6">
            {meta.badge}
          </span>
          <DoctorClipboardIllustration className="w-32 h-32 ml-8" />
        </div>
        <div className="w-full rounded-xl bg-white/80 border border-[#d4e3f6] px-3 py-2.5 shadow-sm -mt-2">
          <p className="text-[12px] font-semibold text-[#2d4875] leading-snug">{meta.quote}</p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block w-[236px] shrink-0 sticky top-0 h-screen">
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1a2b4c]/35 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative w-[256px] max-w-[82vw] h-full z-10 shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  );
};
