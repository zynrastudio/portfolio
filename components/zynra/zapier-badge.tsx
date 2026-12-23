import Image from 'next/image';

export default function ZapierBadge({ className = '' }: { className?: string }) {
  return (
    <a
      href="https://zapier.com/partnerdirectory/preview/partner/zynra-studio/9519805f-ecdd-4706-aaf7-2424f16386cf"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Zynra Studio is a Zapier Silver Solution Partner. View our Zapier partner directory listing."
      className={`inline-block ${className}`}
    >
      <Image
        src="/image/zapier-silver-solution-partner.svg"
        alt="Zapier Silver Solution Partner"
        width={600}
        height={230}
        className="h-auto w-[180px]"
      />
    </a>
  );
}
