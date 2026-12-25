/**
 * Các bước nối nhau bằng một sợi nhựa. Sợi được kéo dần theo tay cuộn (data-fx="thread", xem src/features/motion);
 * không có hiệu ứng thì sợi hiện sẵn.
 */
export function Steps({ steps, level: Heading = "h3" }: { steps: string[][]; level?: "h3" | "h4" }) {
  return (
    <ol>
      {steps.map(([title, text], i) => (
        <li key={title} className="relative grid grid-cols-[3rem_1fr] gap-x-5 pb-10 last:pb-0 lg:gap-x-7">
          {i < steps.length - 1 && (
            <svg
              aria-hidden
              viewBox="0 0 48 100"
              preserveAspectRatio="none"
              className="absolute top-6 left-0 h-full w-12 fill-none stroke-red"
            >
              <path
                data-fx="thread"
                d={i % 2 ? "M24 0 C48 30 0 70 24 100" : "M24 0 C0 30 48 70 24 100"}
                strokeWidth="4"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          )}
          <span
            aria-hidden
            className="relative z-10 grid size-12 place-items-center rounded-full bg-sky text-lg font-semibold text-ink"
          >
            {i + 1}
          </span>
          <div className="pt-2">
            <Heading className="text-xl leading-snug font-semibold">{title}</Heading>
            <p className="mt-1.5 max-w-[52ch] text-soft">{text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
