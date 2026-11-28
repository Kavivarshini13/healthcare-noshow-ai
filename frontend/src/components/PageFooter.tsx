import React from "react";
import { LeafDecor } from "./Illustrations";

export const PageFooter: React.FC = () => (
  <footer className="mt-5 flex flex-col sm:flex-row items-center justify-between gap-2 rounded-2xl border border-[#d6e5f8] bg-white/80 px-5 py-3 text-[12px] text-[#55709a]">
    <p className="font-medium">
      © 2026 Healthcare AI &nbsp;|&nbsp; Smarter Appointments. Healthier Tomorrows.
    </p>
    <div className="flex items-center gap-2">
      <span className="font-handwritten text-[16px] text-[#3d74cf]">
        Together for a Healthier Tomorrow <span className="text-[#ef6b78]">♥</span>
      </span>
      <LeafDecor className="w-5 h-5" />
    </div>
  </footer>
);
