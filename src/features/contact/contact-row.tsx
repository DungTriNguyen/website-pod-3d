"use client";

import { fmt } from "@/domain/l10n";
import { useI18n } from "@/i18n/client";
import { channels, site } from "@/shared/config/site";
import { cn } from "@/shared/lib/utils";
import { buttonClass } from "@/shared/ui";
import { ChannelButton } from "./channel-button";

/** Kênh đầu là nút lớn, các kênh còn lại là hàng chữ bên dưới. */
export function ContactRow({
  message,
  location,
  dark = false,
  className,
}: {
  message?: () => string;
  location: string;
  /** Nằm trên nền đậm */
  dark?: boolean;
  className?: string;
}) {
  const { ui, msg } = useI18n();
  const text = message ?? (() => fmt(msg.hello, { shop: site.name }));
  const [main, ...rest] = channels;
  return (
    <div className={className}>
      <ChannelButton
        channel={main}
        message={text}
        location={location}
        className={buttonClass(dark ? "light" : "primary", "w-full sm:w-auto sm:min-w-56")}
      >
        {fmt(ui.chat, { channel: main.label })}
      </ChannelButton>
      <p
        className={cn(
          "mt-3 flex flex-wrap items-center gap-x-3 text-[0.9375rem] sm:gap-x-4",
          dark ? "text-white" : "text-soft",
        )}
      >
        <span>{ui.chatVia}</span>
        {rest.map((c) => (
          <ChannelButton
            key={c.id}
            channel={c}
            message={text}
            location={location}
            className={cn(
              "min-h-11 underline underline-offset-4",
              dark ? "hover:text-sky" : "text-fg hover:text-accent",
              c.url && "inline-flex items-center",
            )}
          >
            {c.label}
          </ChannelButton>
        ))}
      </p>
    </div>
  );
}
