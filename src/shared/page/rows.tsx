/** Bảng hai cột tên và nội dung, dùng cho trang chính sách, liên hệ. */
export function Rows({ rows }: { rows: string[][] }) {
  return (
    <dl className="mt-10 max-w-4xl border-t border-line">
      {rows.map(([k, v]) => (
        <div key={k} className="grid gap-x-6 gap-y-1 border-b border-line py-5 sm:grid-cols-[14rem_1fr]">
          <dt className="font-semibold">{k}</dt>
          <dd className="max-w-[60ch] text-soft">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
