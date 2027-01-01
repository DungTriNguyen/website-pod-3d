import { z } from "zod";
import { type ColorKey, colors, occasions, techniques, tileTones } from "./product";

/**
 * Cấu trúc dữ liệu trong src/content. Chỉ tầng data dùng file này, để thư viện zod không bị gửi xuống máy khách.
 */

/** Chữ hai ngôn ngữ. Viết một chuỗi, hoặc thiếu "en", thì tiếng Anh tạm dùng bản tiếng Việt (npm test sẽ nhắc chỗ thiếu). */
export const l10n = z.union([
  z.string().transform((s) => ({ vi: s, en: s })),
  z
    .object({ vi: z.string().min(1), en: z.string().min(1).optional() })
    .strict()
    .transform(({ vi, en }) => ({ vi, en: en ?? vi })),
]);
const l10nList = z.object({ vi: z.array(z.string()), en: z.array(z.string()) }).strict();

const id = z.string().regex(/^[a-z0-9-]+$/);
const slugs = z.object({ vi: id, en: id }).strict();
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const colorKeys = Object.keys(colors) as [ColorKey, ...ColorKey[]];

const variantSchema = z.object({
  key: id,
  label: l10n,
  color: z.enum(colorKeys),
  /** Mã ảnh trong media-manifest, ảnh đầu là ảnh chính. Bao nhiêu ảnh cũng được */
  images: z.array(z.string()).min(1),
});

const sizeSchema = z.object({
  key: id,
  label: l10n,
  price: z.number().int().positive(),
  /** rộng, sâu, cao (cm). Đồ phẳng như áo thì sâu = 0 */
  cm: z.tuple([z.number().positive(), z.number().min(0), z.number().positive()]),
  grams: z.number().int().positive().nullable(),
});

const videoSchema = z
  .object({
    /** Đường dẫn file MP4 trong public, ví dụ /media/video/den-nam.mp4 */
    src: z
      .string()
      .regex(/^\/media\/.+\.mp4$/)
      .optional(),
    /** Mã video YouTube, 11 ký tự sau watch?v= */
    youtube: z
      .string()
      .regex(/^[\w-]{11}$/)
      .optional(),
    /** Mã ảnh bìa trong media-manifest */
    poster: z.string(),
    label: l10n,
    seconds: z.number().int().positive(),
    date: day,
  })
  .strict()
  .refine((v) => !!v.src !== !!v.youtube, "Mỗi video cần đúng một trong hai: src hoặc youtube");

export const productSchema = z
  .object({
    slug: id,
    sku: z.string(),
    name: l10n,
    kind: l10n,
    category: z.string(),
    technique: z.enum(techniques),
    occasions: z.array(z.enum(occasions)),
    /** Từ khách hay gõ khi tìm món này */
    keywords: l10nList.default({ vi: [], en: [] }),
    summary: l10n,
    description: l10n,
    /** Khách chọn theo màu (hiện chấm màu) hay theo hình (hiện ảnh nhỏ) */
    pickBy: z.enum(["mau", "hinh"]).default("mau"),
    /** Chữ trên nhóm nút chọn: "Màu", "Mẫu" hoặc "Con" */
    variantLabel: l10n.default({ vi: "Màu", en: "Colour" }),
    variants: z.array(variantSchema).min(1),
    photos: z.array(z.string()).default([]),
    videos: z.array(videoSchema).default([]),
    night: z.string().nullable().default(null),
    sizes: z.array(sizeSchema).min(1),
    leadDays: z.tuple([z.number().int(), z.number().int()]),
    specs: z.array(z.tuple([l10n, l10n])),
    care: l10n,
    inBox: l10n,
    /** Dịch vụ in tên: tắt thì khách không thấy gì về in tên */
    nameService: z
      .object({ enabled: z.boolean(), extra: z.number().int(), max: z.number().int() })
      .default({ enabled: false, extra: 0, max: 0 }),
    /** Số nhỏ hiện trước ở trang chủ, null = không ghim */
    pin: z.number().int().nullable().default(null),
    /** Ngày sửa gần nhất, dùng cho sitemap */
    updated: day.optional(),
    /** Hàng mẫu, phải thay trước khi mở web */
    demo: z.boolean().default(false),
  })
  .strict();

export const categorySchema = z
  .object({ id, slug: slugs, name: l10n, blurb: l10n, cover: z.string(), tone: z.enum(tileTones) })
  .strict();

export const collectionSchema = z
  .object({
    id,
    slug: slugs,
    name: l10n,
    /** Một câu dưới tên */
    lead: l10n,
    /** Đoạn viết riêng cho bộ này, mỗi phần tử là một đoạn */
    body: z.array(l10n).min(1),
    cover: z.string(),
    coverAlt: l10n,
    products: z.array(z.string()).min(1),
    /** Hiện ở trang chủ trong khoảng ngày này. Bộ đầu tiên còn hạn được chọn lúc build */
    season: z.object({ from: day, to: day }).strict().nullable().default(null),
  })
  .strict();

export const faqSchema = z
  .object({
    id,
    title: l10n,
    /** home: câu này hiện thêm ở cuối trang chủ. Viết {reportDays} thì web điền số trong terms.json */
    items: z.array(z.object({ q: l10n, a: l10n, home: z.boolean().default(false) }).strict()).min(1),
  })
  .strict();

export const reviewSchema = z
  .object({
    /** Tên khách đồng ý cho hiện */
    author: z.string(),
    text: l10n,
    stars: z.number().int().min(1).max(5),
    date: day,
    product: z.string(),
    channel: z.enum(["Zalo", "Messenger", "Instagram", "Telegram"]),
    /** Ảnh khách chụp, mã trong media-manifest */
    photo: z.string().nullable().default(null),
    /** Lời ví dụ để xem bố cục. Trên thẻ luôn có nhãn, và cả loạt tự ẩn khi có đánh giá thật đầu tiên */
    sample: z.boolean().default(false),
  })
  .strict();

export const topicIds = ["kien-thuc", "meo", "tin-tuc"] as const;
/** Phần khai báo ở đầu mỗi bài viết .md */
export const postSchema = z
  .object({
    title: z.string().max(90),
    slug: id,
    summary: z.string().min(60).max(200),
    topic: z.enum(topicIds),
    cover: z.string(),
    coverAlt: z.string(),
    date: day,
    updated: day.optional(),
    products: z.array(z.string()).default([]),
  })
  .strict();

/** Phần khai báo ở đầu mỗi trang chính sách .md */
export const policySchema = z
  .object({ title: z.string(), slug: id, summary: z.string().min(40).max(200), order: z.coerce.number(), updated: day })
  .strict();

/** Các con số trong chính sách, dùng chung cho trang chính sách, hỏi đáp và trang sản phẩm */
export const termsSchema = z
  .object({
    /** Báo hàng lỗi trong bao nhiêu ngày từ lúc nhận */
    reportDays: z.number().int().positive(),
    /** Đổi ý trong bao nhiêu ngày từ lúc nhận */
    changeMindDays: z.number().int().positive(),
    /** Hoàn tiền trong bao nhiêu ngày làm việc */
    refundDays: z.number().int().positive(),
    /** Trả lời khiếu nại trong bao nhiêu ngày làm việc */
    replyDays: z.number().int().positive(),
    /** Phần trăm cọc khi đặt làm riêng */
    depositPercent: z.number().int().min(0).max(100),
    /** Bảo hành phần điện của đèn, tính bằng tháng */
    lampMonths: z.number().int().positive(),
    /** Giao hàng mất từ mấy tới mấy ngày */
    shipFrom: z.number().int().positive(),
    shipTo: z.number().int().positive(),
    /** Xóa ảnh và file mẫu của khách sau bao nhiêu ngày */
    keepFilesDays: z.number().int().positive(),
  })
  .strict();

/** Ảnh nền đầu trang chủ, đúng 4 ảnh vì nhịp đổi ảnh trong globals.css tính cho 4 ảnh */
export const heroSchema = z
  .array(
    z
      .object({
        /** Mã ảnh trong media-manifest, nên là ảnh ngang */
        image: z.string(),
        /** slug của món trong ảnh, tên và giá món hiện ở hàng dưới cùng */
        product: z.string(),
        /** Phần ảnh giữ lại khi khung cắt bớt, như object-position của CSS, ví dụ "50% 8%" */
        focus: z.string().optional(),
      })
      .strict(),
  )
  .length(4);

export const imageSourceSchema = z
  .object({
    id,
    /** Địa chỉ tải ảnh gốc. Ảnh tự chụp thì bỏ trống url và page */
    url: z.url().optional(),
    /** Trang gốc để ghi công và kiểm tra giấy phép */
    page: z.url().optional(),
    author: z.string(),
    license: z.enum(["Unsplash License", "CC BY 4.0", "CC BY-SA 4.0", "Ảnh của Dozu"]),
    /** Khung cắt 4:5 theo phần của ảnh gốc: [trái, trên, rộng]. Bỏ trống thì giữ nguyên ảnh */
    crop: z.tuple([z.number(), z.number(), z.number()]).optional(),
    /** Mẫu 3D gốc nếu ảnh chụp một thiết kế có giấy phép riêng */
    work: z.string().optional(),
  })
  .strict();
