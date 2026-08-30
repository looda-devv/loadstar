/** Inline form error — shakes once on appearance so it isn't missed. */
export default function FormError({ message }: { message: string }) {
  return (
    <p
      role="alert"
      key={message}
      className="flex animate-scale-in items-start gap-2 rounded-md border border-live/40 bg-live/10 px-3 py-2 text-sm text-live"
    >
      <svg className="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <path d="M12 8v5m0 3.5v.5M10.3 3.9L2.4 17.1A1.9 1.9 0 004 20h16a1.9 1.9 0 001.6-2.9L13.7 3.9a1.9 1.9 0 00-3.4 0z" />
      </svg>
      {message}
    </p>
  );
}
