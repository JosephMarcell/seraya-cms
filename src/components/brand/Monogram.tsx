/** Interlaced "S" monogram — from the Stitch "Logo & Brand Identity" screen. */
export function Monogram({ className, title = "Seraya monogram" }: { className?: string; title?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" className={className} role={title ? "img" : undefined} aria-label={title || undefined} aria-hidden={title ? undefined : true}>
      <path fill="currentColor" d="M68 18c-14-6-32-3-38 9-5 10 2 20 18 25l12 4c10 3.2 14 8.5 11 15-3.5 7.5-15 11-28 8-7.5-1.8-13.5-5.5-17.5-10.5l-6.5 5.2c5.2 6.8 13.2 11.6 22.8 13.8 17.5 4 33.8-2.2 38.5-14.2 4.4-11.2-2.4-21.5-17.8-26.5l-12-4c-10.2-3.3-14.5-8.5-11.8-14.2 3.2-6.8 14.5-9.2 25.5-4.5 5.2 2.2 9.5 5.5 12.5 9.4l6.8-5.2C79 24.5 74 20.5 68 18z" />
      <path fill="currentColor" d="M56 12c-16-2.5-31 4.5-35.5 16.5-2.5 6.8-.5 13.8 4.8 19l6.2-5.6c-3-3.2-4.2-7.2-2.8-11.2 2.8-7.8 13.2-12 25.2-10.2 5.5.8 10.5 3 14.2 6.2l5.6-6.2C69 15.8 62.8 13 56 12zM75.5 52.5l-6.2 5.6c3.2 3.4 4.4 7.6 2.8 11.8-3 8-14.2 12.2-27 10-5.8-1-11-3.4-14.8-6.8l-5.6 6.2c5 4.6 11.6 7.8 19 9 17.2 2.8 32.5-4.5 36.8-16.8 2.4-6.8.4-13.8-5-19z" />
    </svg>
  );
}
