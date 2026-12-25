import { describe, expect, it } from "vitest";
import { withRange } from "../../worker/range";

const get = async (range?: string, status = 200) => {
  const request = new Request("https://x.vn/v.mp4", { headers: range ? { Range: range } : {} });
  const file = new Response("0123456789", { status, headers: { "Content-Type": "video/mp4", "Content-Length": "10" } });
  const res = await withRange(request, file);
  return [res.status, res.headers.get("Content-Range"), await res.text(), res.headers.get("Content-Type")];
};

describe("video trên iPhone", () => {
  it("hai byte đầu, cách Safari dò máy chủ", async () =>
    expect(await get("bytes=0-1")).toEqual([206, "bytes 0-1/10", "01", "video/mp4"]));
  it("từ giữa tới hết", async () => expect((await get("bytes=7-")).slice(0, 3)).toEqual([206, "bytes 7-9/10", "789"]));
  it("đoạn cuối", async () => expect((await get("bytes=-3")).slice(0, 3)).toEqual([206, "bytes 7-9/10", "789"]));
  it("xin quá cỡ file", async () => {
    expect((await get("bytes=5-999")).slice(0, 3)).toEqual([206, "bytes 5-9/10", "56789"]);
    expect((await get("bytes=50-")).slice(0, 2)).toEqual([416, "bytes */10"]);
  });
  it("không xin đoạn nào, hoặc file không có, thì trả nguyên", async () => {
    expect((await get()).slice(0, 3)).toEqual([200, null, "0123456789"]);
    expect((await get("bytes=0-1", 404))[0]).toBe(404);
  });
});
