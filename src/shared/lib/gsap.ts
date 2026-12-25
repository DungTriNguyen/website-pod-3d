/** Tải GSAP lúc máy rảnh, sau khi trang đã hiện xong, nên không làm chậm lần mở đầu. */
export async function loadGsap() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
  gsap.registerPlugin(ScrollTrigger);
  // Thanh địa chỉ trên điện thoại thụt ra thụt vào thì không tính lại vị trí, tránh giật
  ScrollTrigger.config({ ignoreMobileResize: true });
  return { gsap, ScrollTrigger };
}
type Gsap = Awaited<ReturnType<typeof loadGsap>>;

export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Chạy một nhóm hiệu ứng khi máy rảnh, trả về hàm dọn dẹp cho useEffect.
 * Khách bật "giảm chuyển động" thì không tải gì cả và trang hiện ở trạng thái hoàn chỉnh.
 */
export function whenIdle(run: (g: Gsap) => void) {
  if (calm()) return;
  let stop = () => {};
  let left = false;
  const start = () =>
    loadGsap().then((g) => {
      if (left) return;
      const context = g.gsap.context(() => run(g));
      stop = () => context.revert();
    });
  // Safari chưa có requestIdleCallback
  const idle = "requestIdleCallback" in window;
  const id = idle ? window.requestIdleCallback(start, { timeout: 1500 }) : setTimeout(start, 300);
  return () => {
    left = true;
    if (idle) window.cancelIdleCallback(id as number);
    else clearTimeout(id);
    stop();
  };
}
