import openNext from "../.open-next/worker.js";
import { withRange } from "./range";

type Env = { ASSETS: { fetch: (request: Request) => Promise<Response> } };

/** Cửa vào trên Cloudflare: video đi qua withRange, còn lại giao cho Next.js (OpenNext). Khai báo ở wrangler.jsonc. */
const worker = {
  async fetch(request: Request, env: Env, context: unknown): Promise<Response> {
    if (new URL(request.url).pathname.startsWith("/media/video/"))
      return withRange(request, await env.ASSETS.fetch(new Request(request.url, { method: request.method })));
    return openNext.fetch(request, env, context);
  },
};
export default worker;
