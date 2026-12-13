export default function ZRule({ className = '' }: { className?: string }) {
  return (
    <div className={`flex h-4 w-full text-line-strong ${className}`} aria-hidden="true">
      <i className="w-1/4 border-t border-current" />
      <svg width="20" height="16" viewBox="0 0 20 16" className="flex-none">
        <path d="M0 0.5 L20 15.5" stroke="currentColor" fill="none" />
      </svg>
      <b className="flex-1 border-b border-current" />
    </div>
  );
}
