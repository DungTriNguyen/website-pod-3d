"use client";

import { useI18n } from "@/i18n/client";
import { toggleTheme } from "@/shared/lib/theme";
import { track } from "@/shared/lib/track";

/**
 * Công tắc nền sáng tối: mặt trời trượt sang thành trăng khuyết.
 * Phỏng theo MarbleSwitch của Fragma UI (MIT, xem THIRD_PARTY.md), vẽ lại bằng CSS phẳng, không dùng WebGL.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { ui } = useI18n();
  return (
    <button
      type="button"
      onClick={(e) => {
        toggleTheme(e.currentTarget);
        track("theme_toggle");
      }}
      className={`group grid h-11 place-items-center px-1 ${className ?? ""}`}
    >
      <span className="sr-only dark:hidden">{ui.toDark}</span>
      <span className="sr-only hidden dark:inline">{ui.toLight}</span>
      <span aria-hidden className="block h-7 w-13 rounded-full bg-sky p-1 transition-colors duration-500 dark:bg-red">
        <span className="relative block size-5 overflow-hidden rounded-full bg-red transition-[translate,background-color] duration-500 ease-out-soft dark:translate-x-6 dark:bg-white">
          <span className="absolute inset-0 translate-x-full -translate-y-1/4 rounded-full bg-red transition-[translate] duration-500 ease-out-soft dark:translate-x-[38%]" />
        </span>
      </span>
    </button>
  );
}
