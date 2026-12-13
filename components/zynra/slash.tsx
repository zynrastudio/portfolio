export default function Slash({ className = '' }: { className?: string }) {
  return (
    <span className={`z-slash-in text-volt ${className}`} aria-hidden="true">
      /
    </span>
  );
}
