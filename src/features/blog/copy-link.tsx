"use client";

import { Link2 } from "lucide-react";
import { showToast } from "@/features/contact";
import { useI18n } from "@/i18n/client";
import { track } from "@/shared/lib/track";
import { buttonClass } from "@/shared/ui";

export function CopyLink() {
  const { ui } = useI18n();
  return (
    <button
      type="button"
      onClick={() => {
        track("copy_link");
        (navigator.clipboard?.writeText(location.href.split("#")[0]) ?? Promise.reject(new Error("no clipboard"))).then(
          () => showToast(ui.linkCopied),
          () => showToast(ui.linkFailed),
        );
      }}
      className={buttonClass("outline")}
    >
      <Link2 aria-hidden className="size-5" />
      {ui.copyLink}
    </button>
  );
}
