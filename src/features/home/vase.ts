/** Hình chiếc bình xoắn, tính sẵn thành từng lớp nhựa để vẽ bằng SVG. Khung vẽ rộng 400, cao 520. */
export const LAYERS = 44;
const HEIGHT = 8.4;
export const BED = 474;
const CENTER = 200;
/** Nửa bề ngang tại các mốc chiều cao, từ đáy lên miệng */
const profile = [58, 88, 106, 104, 86, 62, 52, 66];
const RIDGES = 9;

const halfWidth = (t: number) => {
  const at = t * (profile.length - 1);
  const i = Math.min(profile.length - 2, Math.floor(at));
  const k = (1 - Math.cos((at - i) * Math.PI)) / 2;
  return profile[i] * (1 - k) + profile[i + 1] * k;
};
const round = (n: number) => Math.round(n * 10) / 10;

export type Layer = { x: number; y: number; w: number; h: number; ridges: string };

export const layers: Layer[] = Array.from({ length: LAYERS }, (_, i) => {
  const t = i / (LAYERS - 1);
  const half = halfWidth(t);
  const y = round(BED - (i + 1) * HEIGHT);
  let ridges = "";
  // Rãnh xoắn: mỗi lớp lệch một chút so với lớp dưới, rãnh càng gần mép càng hẹp
  for (let k = 0; k < RIDGES; k++) {
    const angle = (k / RIDGES) * Math.PI * 2 + t * 2.1;
    const facing = Math.cos(angle);
    if (facing < 0.08) continue;
    const w = 15 * facing * (half / 100);
    ridges += `M${round(CENTER + Math.sin(angle) * half * 0.97 - w / 2)} ${round(y + HEIGHT / 2)}h${round(w)}`;
  }
  return { x: round(CENTER - half), y, w: round(half * 2), h: HEIGHT, ridges };
});

/** Đường viền của cả chiếc bình, dùng cho hình "đã cắt lớp" trước khi in */
export const outline = `M${layers.map((l) => `${l.x} ${l.y + HEIGHT / 2}`).join("L")}L${[...layers]
  .reverse()
  .map((l) => `${round(l.x + l.w)} ${l.y + HEIGHT / 2}`)
  .join("L")}Z`;

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => n * n * (3 - 2 * n);
const part = (p: number, from: number, to: number) => clamp((p - from) / (to - from));

/** Vị trí cuộn (0 tới 1) thành trạng thái hình vẽ. Bốn bước chữ bên cạnh mỗi bước chiếm một phần tư. */
export function scene(p: number) {
  const printed = part(p, 0.1, 0.52);
  const at = printed * LAYERS;
  const current = Math.min(LAYERS - 1, Math.floor(at));
  const { x, y, w } = layers[current];
  const k = at - current;
  // Lớp chẵn đi từ trái sang, lớp lẻ đi từ phải về
  const head = current % 2 ? x + w * (1 - k) : x + w * k;
  const lift = ease(part(p, 0.55, 0.66));
  return {
    step: Math.min(3, Math.floor(p * 4)),
    printed,
    /** Số lớp đã in, phần lẻ là lớp đang in dở */
    at,
    nozzle: { x: head, y: y - lift * 190, opacity: 1 - lift },
    ghost: p < 0.52 ? 1 : 0,
    lift: lift * 16,
    zoom: 1 + ease(part(p, 0.76, 0.92)) * 1.5,
  };
}
