export default function Slash({ className = '' }: { className?: string }) {
  return (
    <span className={`z-slash-in text-volt-text ${className}`} aria-hidden="true">
      /
    </span>
  );
}
