export function Monogram({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 96 64" fill="none" aria-hidden="true">
    <path d="M8 56V8L32 32L56 8V56M56 8H65C95 8 95 56 65 56H56" stroke="currentColor" strokeWidth="8" strokeLinejoin="miter" />
  </svg>;
}
