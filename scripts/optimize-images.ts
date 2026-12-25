/**
 * assets-src/<mã ảnh>.{jpg,png,webp} thành:
 *  - public/media/<mã ảnh>-<rộng>.webp với các cỡ 400, 800, 1200, 1600 (không phóng to quá ảnh gốc)
 *  - một mục trong src/content/generated/media-manifest.json cho tầng data
 * Chạy: npm run images
 *
 * Chỉ thêm ảnh mới hoặc thay ảnh trùng mã. Ảnh đã nén từ trước vẫn giữ nguyên dù assets-src không còn ảnh gốc.
 * Muốn bỏ hẳn một ảnh: npm run images -- --remove <mã ảnh>
 */
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { parse } from "node:path";
import sharp from "sharp";

const SRC = "assets-src";
const MEDIA = "public/media";
const MANIFEST = "src/content/generated/media-manifest.json";
const WIDTHS = [400, 800, 1200, 1600];

type Entry = { width: number; height: number; widths: number[]; blur: string };
const manifest: Record<string, Entry> = JSON.parse(await readFile(MANIFEST, "utf8").catch(() => "{}"));
type Source = { id: string; crop?: [number, number, number] };
const sources: Source[] = JSON.parse(await readFile("src/content/image-sources.json", "utf8"));

const removeFiles = (id: string) =>
  Promise.all((manifest[id]?.widths ?? []).map((w) => rm(`${MEDIA}/${id}-${w}.webp`, { force: true })));
const save = () => {
  const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)));
  return writeFile(MANIFEST, `${JSON.stringify(sorted, null, 2)}\n`);
};

/** Khung cắt 4:5 khai báo trong image-sources.json; không khai báo thì lấy cả ảnh. */
function cropBox(id: string, width: number, height: number) {
  const crop = sources.find((s) => s.id === id)?.crop;
  if (!crop) return { left: 0, top: 0, width, height };
  const left = Math.round(crop[0] * width);
  const top = Math.round(crop[1] * height);
  const w = Math.min(Math.round(crop[2] * width), width - left, Math.floor((height - top) * 0.8));
  return { left, top, width: w, height: Math.floor(w / 0.8) };
}

async function optimize(file: string, id: string): Promise<Entry> {
  // autoOrient áp hướng xoay EXIF, ghi WebP thì bỏ toàn bộ metadata (vị trí chụp, máy chụp)
  const full = await sharp(file).autoOrient().toColorspace("srgb").toBuffer({ resolveWithObject: true });
  const { data, info } = await sharp(full.data)
    .extract(cropBox(id, full.info.width, full.info.height))
    .resize({ width: WIDTHS.at(-1), withoutEnlargement: true })
    .flatten({ background: "#eaf5fa" })
    .raw()
    .toBuffer({ resolveWithObject: true });
  const base = () => sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } });
  const widths = [...new Set([...WIDTHS.filter((w) => w < info.width), info.width])];
  // Ảnh cũ trùng mã có thể có cỡ khác, dọn trước khi ghi bản mới
  await removeFiles(id);
  await Promise.all(
    widths.map((w) => base().resize({ width: w }).webp({ quality: 76 }).toFile(`${MEDIA}/${id}-${w}.webp`)),
  );
  const blur = await base().resize({ width: 12 }).webp({ quality: 40 }).toBuffer();
  return {
    width: info.width,
    height: info.height,
    widths,
    blur: `data:image/webp;base64,${blur.toString("base64")}`,
  };
}

await mkdir(MEDIA, { recursive: true });
const [flag, ...names] = process.argv.slice(2);
if (flag === "--remove") {
  for (const id of names) {
    if (!manifest[id]) throw new Error(`Không có ảnh nào mang mã ${id}`);
    await removeFiles(id);
    delete manifest[id];
  }
  await save();
  console.log(`Đã bỏ ${names.join(", ")}`);
} else {
  const files = (await readdir(SRC).catch(() => [])).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort();
  const own: string[] = [];
  let added = 0;
  for (const file of files) {
    const id = parse(file).name;
    if (!/^[a-z0-9-]+$/.test(id))
      throw new Error(`Tên ảnh "${file}" chỉ được có chữ thường không dấu, số và dấu gạch ngang`);
    if (!manifest[id]) added++;
    manifest[id] = await optimize(`${SRC}/${file}`, id);
    if (!sources.some((s) => s.id === id)) own.push(id);
  }
  await save();
  console.log(
    `${files.length} ảnh trong ${SRC}: ${added} ảnh mới, ${files.length - added} ảnh thay bản cũ. Cả web có ${Object.keys(manifest).length} ảnh.`,
  );
  if (own.length)
    console.log(
      `Các ảnh sau chưa ghi nguồn, web hiểu là ảnh Dozu tự chụp: ${own.join(", ")}.\nNếu lấy của người khác thì khai báo trong src/content/image-sources.json để hiện ở trang Nguồn ảnh.`,
    );
}
