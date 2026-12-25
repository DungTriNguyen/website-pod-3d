/** Danh sách món vừa xem, chỉ nằm trên máy khách. */
const KEY = "dozu:seen";
const LIMIT = 12;

export function readSeen(): string[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list.filter((s): s is string => typeof s === "string").slice(0, LIMIT) : [];
  } catch {
    return [];
  }
}
const write = (list: string[]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Trình duyệt chặn lưu trữ thì thôi, web vẫn chạy bình thường
  }
};
export const addSeen = (slug: string) => write([slug, ...readSeen().filter((s) => s !== slug)].slice(0, LIMIT));
export const clearSeen = () => write([]);
