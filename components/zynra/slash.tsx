export default function Slash({ className = '' }: { className?: string }) {
  return (
    <span className={`text-volt ${className}`} aria-hidden="true">
      /
    </span>
  );
}
