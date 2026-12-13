export default function ZRule({ className = '' }: { className?: string }) {
  return (
    <div className={`z-rule flex h-4 w-full text-line-strong ${className}`} aria-hidden="true">
      <i className="z-rule-a w-1/4 border-t border-current" />
      <svg width="20" height="16" viewBox="0 0 20 16" className="flex-none">
        <path className="z-rule-d" d="M0 0.5 L20 15.5" stroke="currentColor" fill="none" pathLength={1} />
      </svg>
      <b className="z-rule-b flex-1 border-b border-current" />
    </div>
  );
}
