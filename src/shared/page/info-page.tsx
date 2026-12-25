import type { ReactNode } from "react";
import { type Locale, type RouteName, href } from "@/i18n";
import { Breadcrumb } from "./breadcrumb";

/** Khung chung cho trang chữ. */
export function InfoPage({
  locale,
  route,
  title,
  lead,
  children,
}: {
  locale: Locale;
  route: RouteName;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="wrap pt-4 pb-20 lg:pt-6 lg:pb-28">
      <Breadcrumb locale={locale} items={[{ name: title, path: href(locale, route) }]} />
      <h1 className="mt-2 text-title">{title}</h1>
      {lead && <p className="mt-3 max-w-[56ch] text-lg text-soft">{lead}</p>}
      {children}
    </div>
  );
}
