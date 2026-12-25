import { type ReactNode, ViewTransition } from "react";

/** Tên chung để ảnh trên thẻ nối liền với ảnh chính ở trang chi tiết khi chuyển trang */
export const morphName = (slug: string) => `mon-${slug}`;

/** Hai khối cùng tên ở trang cũ và trang mới sẽ biến hình sang nhau. Trình duyệt cũ thì đổi trang như thường. */
export function Morph({ name, children }: { name: string | null; children: ReactNode }) {
  if (!name) return children;
  return (
    <ViewTransition name={name} share="morph" default="none">
      {children}
    </ViewTransition>
  );
}
