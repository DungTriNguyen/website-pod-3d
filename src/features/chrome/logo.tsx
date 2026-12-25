/** Hai bản logo, CSS chọn bản hợp với nền nên không bị nháy lúc mở trang. */
export function Logo({ alt = "", className }: { alt?: string; className: string }) {
  return (
    <>
      <img src="/brand/dozu-ngang.svg" alt={alt} width={124} height={36} className={`${className} dark:hidden`} />
      <img
        src="/brand/dozu-ngang-trang.svg"
        alt={alt}
        width={124}
        height={36}
        className={`${className} hidden dark:block`}
      />
    </>
  );
}
