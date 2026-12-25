import { llmsText } from "@/views/llms";

export const dynamic = "force-static";
export const GET = () => new Response(llmsText(), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
