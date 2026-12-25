export type Theme = "light" | "dark";
const KEY = "dozu:theme";
const EVENT = "dozu:theme";
/** Màu thanh trình duyệt trên điện thoại, trùng --color-bg trong globals.css */
export const themeColors = { light: "white", dark: "rgb(23 22 40)" } as const;

/** Chạy trong <head> trước khi trang vẽ, nên không bị chớp trắng. Chưa chọn lần nào thì theo cài đặt của máy. */
export const themeScript = `(function(d){try{var t=localStorage.getItem("${KEY}")}catch(e){}
if(t!=="light"&&t!=="dark")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";d.dataset.theme=t})(document.documentElement)`;

const root = () => document.documentElement;
export const getTheme = (): Theme => (root().dataset.theme === "dark" ? "dark" : "light");
export function subscribeTheme(notify: () => void) {
  window.addEventListener(EVENT, notify);
  return () => window.removeEventListener(EVENT, notify);
}

function apply(theme: Theme) {
  root().dataset.theme = theme;
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", themeColors[theme]));
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Trình duyệt chặn lưu trữ: vẫn đổi được cho lần xem này
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Đổi nền. Bóng tối hoặc ánh sáng lan ra từ chỗ khách bấm, nơi nào không hỗ trợ thì đổi ngay. */
export function toggleTheme(from: Element) {
  const next = getTheme() === "dark" ? "light" : "dark";
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still || !document.startViewTransition) return apply(next);
  const box = from.getBoundingClientRect();
  const el = root();
  el.style.setProperty("--wipe-x", `${box.left + box.width / 2}px`);
  el.style.setProperty("--wipe-y", `${box.top + box.height / 2}px`);
  el.dataset.wipe = "";
  document.startViewTransition(() => apply(next)).finished.finally(() => delete el.dataset.wipe);
}
