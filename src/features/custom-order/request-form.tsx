"use client";

import { useState } from "react";
import { type CustomRequest, customFields } from "@/domain/message";
import { ContactRow } from "@/features/contact";
import { useI18n } from "@/i18n/client";
import { customMessage } from "@/i18n/message";
import { site } from "@/shared/config/site";

const empty: CustomRequest = { what: "", size: "", color: "", quantity: "1", date: "", budget: "" };
const types: Partial<Record<keyof CustomRequest, string>> = { quantity: "number", date: "date" };
const fields = customFields.filter((key) => key !== "what");
const input = "mt-2 h-12 w-full min-w-0 border border-edge bg-bg px-4 placeholder:text-soft";

/** Web không nhận file. Khách điền form, tin nhắn tự soạn, ảnh và file gửi thẳng trong khung chat. */
export function RequestForm() {
  const t = useI18n();
  const { ui } = t;
  const [r, setR] = useState(empty);
  const set = (key: keyof CustomRequest) => (e: { target: { value: string } }) => setR({ ...r, [key]: e.target.value });
  const text = customMessage(r, site.name, t);
  return (
    <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
      <form onSubmit={(e) => e.preventDefault()} className="grid gap-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="what" className="font-semibold">
            {ui.formWhat}
          </label>
          <textarea
            id="what"
            rows={4}
            value={r.what}
            onChange={set("what")}
            placeholder={ui.formWhatHint}
            className={`${input} h-auto py-3`}
          />
        </div>
        {fields.map((key) => {
          const [label, hint] = ui.formFields[key];
          const number = types[key] === "number";
          return (
            <div key={key}>
              <label htmlFor={key} className="font-semibold">
                {label}
              </label>
              <input
                id={key}
                type={types[key] ?? "text"}
                min={number ? 1 : undefined}
                inputMode={number ? "numeric" : undefined}
                value={r[key]}
                onChange={set(key)}
                placeholder={hint}
                className={input}
              />
            </div>
          );
        })}
      </form>
      <div className="self-start bg-panel p-5 md:p-8 lg:sticky lg:top-28">
        <h2 className="text-xl font-semibold">{ui.formMessage}</h2>
        <p className="mt-4 bg-bg p-4 break-words whitespace-pre-line">{text}</p>
        <p className="mt-4 text-[0.9375rem] text-soft">{ui.formNote}</p>
        <ContactRow message={() => text} location="custom_order" className="mt-5" />
      </div>
    </div>
  );
}
