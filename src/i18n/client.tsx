"use client";

import { type ReactNode, createContext, useContext } from "react";
import type { ClientDict } from "./index";
import { type RouteName, href } from "./routes";

const Context = createContext<ClientDict | null>(null);

export function I18nProvider({ dict, children }: { dict: ClientDict; children: ReactNode }) {
  return <Context value={dict}>{children}</Context>;
}

/** Chữ và đường link theo ngôn ngữ của trang đang xem, dùng trong component máy khách. */
export function useI18n() {
  const t = useContext(Context);
  if (!t) throw new Error("useI18n phải nằm trong I18nProvider");
  return { ...t, to: (route: RouteName, id?: string) => href(t.locale, route, id) };
}
