import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/** Mọi trang đều dựng sẵn lúc build nên đọc thẳng từ static assets, không cần KV hay R2. */
const config = defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
config.buildCommand = "npm run build:next";

export default config;
