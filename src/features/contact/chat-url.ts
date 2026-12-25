import type { Channel } from "@/shared/config/site";

/** Messenger và Telegram nhận tin soạn sẵn qua ?text=. */
export const chatUrl = (channel: Channel, text: string) => {
  if (!channel.url) return null;
  if (!channel.prefill) return channel.url;
  const url = new URL(channel.url);
  url.searchParams.set("text", text);
  // Hai ứng dụng này đọc dấu + thành dấu cộng, nên khoảng trắng phải là %20
  return url.toString().replace(/\+/g, "%20");
};
