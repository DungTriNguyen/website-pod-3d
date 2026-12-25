"use client";

import { useI18n } from "@/i18n/client";
import { toggleTheme } from "@/shared/lib/theme";
import { track } from "@/shared/lib/track";

/** Công tắc đèn phòng ở đầu trang chủ: tắt đèn là cả web chuyển sang nền tối. */
export function LampSwitch({ className }: { className?: string }) {
  const { ui } = useI18n();
  return (
    <button
      type="button"
      onClick={(e) => {
        toggleTheme(e.currentTarget);
        track("lamp_switch");
      }}
      className={`flex min-h-14 items-center gap-3 rounded-full bg-white py-2 pr-6 pl-2 font-semibold text-ink ${className ?? ""}`}
    >
      <span
        aria-hidden
        className="flex h-10 w-18 rounded-full bg-red p-1.5 transition-colors duration-500 dark:bg-ink/30"
      >
        <span className="size-7 translate-x-8 rounded-full bg-white transition-transform duration-500 ease-out-soft dark:translate-x-0" />
      </span>
      <span className="dark:hidden">{ui.lightsOff}</span>
      <span className="hidden dark:inline">{ui.lightsOn}</span>
    </button>
  );
}
