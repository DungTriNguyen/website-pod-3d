"use client";

import type { ReactNode } from "react";
import { fmt } from "@/domain/l10n";
import { useI18n } from "@/i18n/client";
import { type Channel, site } from "@/shared/config/site";
import { track } from "@/shared/lib/track";
import { chatUrl } from "./chat-url";
import { showToast } from "./toast";

/**
 * Bấm nút là web chép tin nhắn vào bộ nhớ tạm rồi mở kênh chat. Kênh nhận tin soạn sẵn thì tin đã nằm trong khung chat,
 * kênh khác (Zalo, Instagram) thì khách dán vào.
 */
export function ChannelButton({
  channel,
  message,
  location,
  className,
  children,
}: {
  channel: Channel;
  message: () => string;
  location: string;
  className?: string;
  children: ReactNode;
}) {
  const { ui } = useI18n();
  const onClick = (e: React.MouseEvent<HTMLElement>) => {
    track("contact_click", { channel: channel.id, location });
    const text = message();
    const names = { channel: channel.label, shop: site.name };
    if (e.currentTarget instanceof HTMLAnchorElement) e.currentTarget.href = chatUrl(channel, text)!;
    const copied = navigator.clipboard?.writeText(text) ?? Promise.reject(new Error("no clipboard"));
    if (channel.url && channel.prefill) {
      copied.catch(() => {});
      return showToast(fmt(ui.prefilled, names));
    }
    const next = fmt(channel.url ? ui.pasteIn : ui.linkSoon, names);
    copied.then(
      () => showToast(`${ui.copied} ${next}`),
      () => showToast(channel.url ? ui.copyFailed : next),
    );
  };
  return channel.url ? (
    <a href={channel.url} target="_blank" rel="noopener noreferrer" onClick={onClick} className={className}>
      {children}
    </a>
  ) : (
    <button type="button" onClick={onClick} className={className}>
      {children}
    </button>
  );
}
