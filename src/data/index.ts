import "server-only";

/**
 * Trang chỉ lấy dữ liệu qua file này. Đổi từ file sang database (D1) thì viết lại các file trong thư mục này,
 * giao diện giữ nguyên. Dữ liệu sai cấu trúc hoặc thiếu ảnh sẽ báo lỗi ngay lúc build.
 */
export { getMedia } from "./media";
export {
  categorySlugs,
  collectionSlugs,
  getCategories,
  getCollectionProducts,
  getCollections,
  getFaq,
  getFeatured,
  getHeroSlides,
  getImageCredits,
  getProduct,
  getProducts,
  getRelated,
  getReviews,
  getSampleReviews,
  getSeasonal,
  hasSamples,
} from "./catalog";
export { getPolicies, getPolicy, getPolicyById, terms } from "./policies";
export { getMorePosts, getPost, getPosts } from "./posts";
