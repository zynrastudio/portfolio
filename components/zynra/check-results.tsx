interface Props {
  domain: string;
  score: number;
  verdict: string;
  checks: { label: string; passed: boolean; detail: string }[];
}

export default function CheckResults({ domain, score, verdict, checks }: Props) {
  const failed = checks.filter((c) => !c.passed).length;
  return (
    <>
      <div className="grid gap-6 border-t border-line pt-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-4">
          <p className="z-label">{domain}</p>
          <p className="mt-3 text-[clamp(64px,8vw,112px)] font-medium leading-none tracking-[-0.05em] text-text-1">
            {score}
            <span className="text-2xl text-text-3">/100</span>
          </p>
        </div>
        <p className="text-xl leading-snug text-text-2 lg:col-span-8">
          {verdict} {failed > 0 && `${failed} of ${checks.length} checks need attention.`}
        </p>
      </div>

      <ul className="grid gap-px bg-line md:grid-cols-2">
        {checks.map((c) => (
          <li key={c.label} className="bg-ink-1 p-5">
            <p className="flex items-center gap-2 text-sm font-medium text-text-1">
              <span className={`font-mono text-xs ${c.passed ? 'text-volt' : 'text-red-400'}`}>{c.passed ? 'PASS' : 'FIX'}</span>
              {c.label}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-text-2">{c.detail}</p>
          </li>
        ))}
      </ul>
    </>
  );
}
