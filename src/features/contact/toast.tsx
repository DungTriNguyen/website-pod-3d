"use client";

import { useEffect, useState } from "react";

const EVENT = "dozu:toast";
export const showToast = (message: string) => window.dispatchEvent(new CustomEvent(EVENT, { detail: message }));

/** Gắn một lần trong layout. Vùng aria-live luôn có sẵn để trình đọc màn hình đọc được thông báo. */
export function Toaster() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail);
      clearTimeout(timer);
      timer = setTimeout(() => setMessage(""), 5000);
    };
    window.addEventListener(EVENT, show);
    return () => {
      window.removeEventListener(EVENT, show);
      clearTimeout(timer);
    };
  }, []);
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4 lg:bottom-8"
    >
      {message && (
        <p className="max-w-md rounded-full bg-deep px-6 py-3 text-[0.9375rem] text-white dark:bg-white dark:text-ink">
          {message}
        </p>
      )}
    </div>
  );
}
