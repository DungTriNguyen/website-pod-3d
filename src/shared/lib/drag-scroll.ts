import { type RefObject, useEffect } from "react";
import { calm } from "./gsap";

/** Kéo quá chừng này mới tính là kéo, ít hơn vẫn là bấm */
const SLOP = 6;

/** Vị trí cuộn mà tấm này nằm đúng chỗ, theo scroll-snap-align khai trong CSS */
function restOf(box: HTMLElement, child: HTMLElement) {
  const at = child.offsetLeft - (child.offsetParent === box ? 0 : box.offsetLeft);
  if (getComputedStyle(child).scrollSnapAlign.includes("center")) return at - (box.clientWidth - child.offsetWidth) / 2;
  return at - (parseFloat(getComputedStyle(box).scrollPaddingLeft) || 0);
}

/**
 * Kéo dải trượt ngang bằng chuột: nắm, kéo, thả là dải trôi theo đà rồi dừng đúng một tấm.
 * Ngón tay và bàn di chuột vẫn dùng cuộn có sẵn của trình duyệt. Bấm vào link hay nút trong dải vẫn chạy như thường.
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    let id = -1;
    let from = { x: 0, left: 0 };
    let last = { x: 0, t: 0 };
    let speed = 0;
    let dragging = false;
    let settle = () => {};

    const down = (e: PointerEvent) => {
      const free = (e.target as Element).closest("video, iframe, input, select, textarea");
      if (e.pointerType !== "mouse" || e.button !== 0 || free || box.scrollWidth <= box.clientWidth) return;
      id = e.pointerId;
      from = { x: e.clientX, left: box.scrollLeft };
      last = { x: e.clientX, t: e.timeStamp };
      speed = 0;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - from.x;
      if (!dragging) {
        if (Math.abs(dx) < SLOP) return;
        dragging = true;
        settle();
        from = { x: e.clientX, left: box.scrollLeft };
        box.dataset.dragging = "";
        box.setPointerCapture(id);
        return;
      }
      box.scrollLeft = from.left - dx;
      const dt = e.timeStamp - last.t;
      if (dt > 0) speed = speed * 0.4 + ((e.clientX - last.x) / dt) * 0.6;
      last = { x: e.clientX, t: e.timeStamp };
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      if (!dragging) return;
      dragging = false;
      // Dừng tay rồi mới thả thì không còn đà
      const push = e.timeStamp - last.t > 80 ? 0 : speed * 320;
      const max = box.scrollWidth - box.clientWidth;
      // Một lần kéo đi xa nhất một khung hình, để không vọt qua nhiều tấm
      const goal = Math.max(from.left - box.clientWidth, Math.min(from.left + box.clientWidth, box.scrollLeft - push));
      const rests = [...box.children].map((c) => Math.max(0, Math.min(max, restOf(box, c as HTMLElement))));
      const left = rests.reduce((a, b) => (Math.abs(b - goal) < Math.abs(a - goal) ? b : a), rests[0]);
      box.scrollTo({ left, behavior: calm() ? "instant" : "smooth" });
      // Trôi xong mới bật lại chế độ tự dừng của trình duyệt, nếu không dải sẽ giật về
      const done = () => {
        clearTimeout(timer);
        box.removeEventListener("scrollend", done);
        delete box.dataset.dragging;
        settle = () => {};
      };
      const timer = setTimeout(done, 900);
      box.addEventListener("scrollend", done);
      settle = done;
    };
    // Vừa kéo xong thì cú nhả chuột không được tính là bấm vào link
    const click = (e: MouseEvent) => {
      if (!("dragging" in box.dataset) || Math.abs(e.clientX - from.x) < SLOP) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const noGhost = (e: DragEvent) => e.preventDefault();

    box.dataset.drag = "";
    box.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    box.addEventListener("click", click, true);
    box.addEventListener("dragstart", noGhost);
    return () => {
      settle();
      box.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      box.removeEventListener("click", click, true);
      box.removeEventListener("dragstart", noGhost);
    };
  }, [ref]);
}
