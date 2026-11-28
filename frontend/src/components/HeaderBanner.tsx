import React from "react";
import { Menu } from "lucide-react";
import type { NavPage } from "../types";
import { CalendarCheckBadge, LeafDecor } from "./Illustrations";

interface HeaderBannerProps {
  activePage: NavPage;
  onOpenMobileMenu: () => void;
}

export const HeaderBanner: React.FC<HeaderBannerProps> = ({
  activePage,
  onOpenMobileMenu,
}) => {
  const isAbout = activePage === "about";
  const isAnalytics = activePage === "analytics";

  return (
    <header className="relative overflow-hidden rounded-2xl border border-[#d4e4f7] bg-gradient-to-r from-[#eef5fe] via-[#f7fbff] to-[#e9f4fb] px-4 py-3.5 sm:px-6 sm:py-4 shadow-[0_6px_22px_-8px_rgba(42,87,154,0.12)]">
      {/* Subtle decorative wave background */}
      <div
        className="pointer-events-none absolute -right-12 -top-10 w-56 h-56 rounded-full bg-[#d8ebfc]/45 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative flex items-center justify-between gap-3">
        {/* Left mobile menu + leaf decor */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl bg-white/90 border border-[#cde0f6] text-[#2552a8] hover:bg-white shadow-xs"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <LeafDecor className="w-10 h-10 hidden sm:block" />
        </div>

        {/* Centered Title Block */}
        <div className="text-center flex-1 min-w-0">
          <h1 className="text-[17px] sm:text-[22px] font-extrabold text-[#19305c] tracking-tight truncate">
            {isAbout
              ? "About Healthcare AI"
              : "AI-Driven Healthcare Appointment No-Show Prediction"}
          </h1>
          <p className="text-[12px] sm:text-[13.5px] font-semibold text-[#2d5394] mt-0.5">
            {isAbout
              ? "Smarter appointments. Better care."
              : isAnalytics
                ? "Machine Learning + Generative AI for Healthier Communities"
                : "Machine Learning + Generative AI Personalized Reminder System"}
          </p>
          {!isAbout && (
            <p className="text-[11px] font-medium text-[#57729b] mt-0.5 hidden sm:block">
              {isAnalytics
                ? "Insights Today  |  Better Appointments Tomorrow"
                : "Smarter Predictions  |  Personalized Reminders  |  Healthier Communities"}
            </p>
          )}
        </div>

        {/* Right handwritten badge + calendar checkmark */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <span className="font-handwritten text-[16px] leading-tight text-[#3d74cf] text-right -rotate-3">
            Your Health
            <br />
            Matters <span className="text-[#ef6b78]">♥</span>
          </span>
          <CalendarCheckBadge className="w-11 h-11" />
          <span className="font-handwritten text-[15px] leading-tight text-[#3d74cf] -rotate-2 hidden xl:block">
            Better Care
            <br />
            Brighter Tomorrows
          </span>
        </div>
      </div>
    </header>
  );
};
