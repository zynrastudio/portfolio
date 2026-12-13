export default function ZLogo({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="100 125 300 250" className={className} aria-hidden="true">
      <path d="M125 150 L375 150 L175 300 L375 300 L375 350 L125 350 L325 200 L125 200 Z" fill="currentColor" />
      <path d="M375 150 L175 300" stroke="var(--z-volt)" strokeWidth="28" />
    </svg>
  );
}
