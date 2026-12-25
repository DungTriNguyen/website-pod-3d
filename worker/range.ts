/**
 * Trả về đúng đoạn byte trình duyệt xin. Kho file tĩnh của Cloudflare Workers luôn trả cả file,
 * còn Safari trên iPhone không chịu phát video nếu máy chủ không trả từng đoạn.
 */
export async function withRange(request: Request, file: Response) {
  const headers = new Headers(file.headers);
  headers.set("Accept-Ranges", "bytes");
  const whole = () => new Response(file.body, { status: file.status, headers });
  const asked = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("Range") ?? "");
  if (file.status !== 200 || request.method !== "GET" || !asked || (!asked[1] && !asked[2])) return whole();

  const bytes = await file.arrayBuffer();
  const size = bytes.byteLength;
  // "-500" là 500 byte cuối, "500-" là từ byte 500 tới hết
  const start = asked[1] ? Number(asked[1]) : Math.max(0, size - Number(asked[2]));
  const end = asked[1] && asked[2] ? Math.min(Number(asked[2]), size - 1) : size - 1;
  headers.delete("Content-Length");
  if (start > end) {
    headers.set("Content-Range", `bytes */${size}`);
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  return new Response(bytes.slice(start, end + 1), { status: 206, headers });
}
