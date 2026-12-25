"use client";

import { fmt } from "@/domain/l10n";
import { ContactRow } from "@/features/contact";
import { useI18n } from "@/i18n/client";
import { site } from "@/shared/config/site";
import { buttonClass } from "@/shared/ui";

export function ErrorView() {
  const { error } = useI18n().ui;
  return (
    <div className="wrap py-16 lg:py-24">
      <h1 className="text-title">{error.title}</h1>
      <p className="mt-3 mb-8 max-w-[50ch] text-soft">{fmt(error.text, { shop: site.name })}</p>
      <button type="button" onClick={() => location.reload()} className={buttonClass("outline", "mb-6")}>
        {error.cta}
      </button>
      <ContactRow location="error" />
    </div>
  );
}
