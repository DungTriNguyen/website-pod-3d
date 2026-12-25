/** Ghi sự kiện đo lường vào dataLayer nếu có. Chưa gắn công cụ đo thì không làm gì. */
export function track(event: string, data: Record<string, string | number> = {}) {
  (window as unknown as { dataLayer?: unknown[] }).dataLayer?.push({ event, ...data });
}
