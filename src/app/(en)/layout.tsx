import type { ReactNode } from "react";
import "@fontsource-variable/lexend";
import "../globals.css";
import { Shell, shellMetadata, shellViewport } from "@/views/shell";

export const metadata = shellMetadata("en");
export const viewport = shellViewport;

export default function Layout({ children }: { children: ReactNode }) {
  return <Shell locale="en">{children}</Shell>;
}
