import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { getArticle, getArticles } from '@/lib/notion-articles';
import { coverStyle, mainTag, type CoverPattern } from '@/lib/insight-cover';

export const revalidate = 900;

export async function generateStaticParams() {
  const articles = await getArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

const size = { width: 1200, height: 630 };

function titleSize(title: string) {
  if (title.length <= 40) return 80;
  if (title.length <= 64) return 68;
  return 58;
}

function Mark({ pattern, cx, cy, k, color }: { pattern: CoverPattern; cx: number; cy: number; k: number; color: string }) {
  const line = (w: number, h: number, rotate = 0) => (
    <div style={{ position: 'absolute', left: cx - w / 2, top: cy - h / 2, width: w, height: h, background: color, transform: `rotate(${rotate}deg)` }} />
  );
  if (pattern === 'dots') {
    const d = 3 + k * 5;
    return <div style={{ position: 'absolute', left: cx - d / 2, top: cy - d / 2, width: d, height: d, borderRadius: d, background: color }} />;
  }
  if (pattern === 'crosses') {
    const w = 8 + k * 8;
    const h = 1.5 + k * 1.2;
    return (
      <div style={{ display: 'flex', position: 'absolute', left: 0, top: 0 }}>
        {line(w, h)}
        {line(h, w)}
      </div>
    );
  }
  if (pattern === 'dashes') return line(10 + k * 12, 1.5 + k * 1.2);
  return line(12 + k * 10, 1.5 + k * 1.2, -36.87);
}

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return new Response('Not found', { status: 404 });

  const [geist, geistMono] = await Promise.all([
    readFile(join(process.cwd(), 'assets/fonts/Geist-Medium.ttf')),
    readFile(join(process.cwd(), 'assets/fonts/GeistMono-Medium.ttf')),
  ]);

  const tag = mainTag(article);
  const style = coverStyle(tag);
  const marks = [];
  for (let y = 0; y < 14; y++) {
    for (let x = 0; x < 22; x++) {
      const k = Math.max(0, 1 - Math.hypot(x - style.spot.x, y - style.spot.y) / 7);
      const color = k > 0.05 ? `rgba(${style.rgb},${0.2 + k * 0.8})` : 'rgba(255,255,255,0.1)';
      marks.push(<Mark key={`${x}-${y}`} pattern={style.pattern} cx={574 + x * 28} cy={34 + y * 28} k={k} color={color} />);
    }
  }

  const fontSize = titleSize(article.title);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: '#0b0b0c',
          padding: 64,
          color: '#f2f2ef',
          position: 'relative',
          fontFamily: 'Geist',
        }}
      >
        {marks}
        <div style={{ display: 'flex', alignItems: 'center', fontFamily: 'Geist Mono', fontSize: 20, letterSpacing: 1.6, textTransform: 'uppercase', color: '#a3a3a8' }}>
          <svg width="40" height="40" viewBox="80 80 340 340" style={{ marginRight: 18 }}>
            <rect x="80" y="80" width="340" height="340" rx="72" fill="#1a1a1d" />
            <path d="M125 150 L375 150 L175 300 L375 300 L375 350 L125 350 L325 200 L125 200 Z" fill="#f2f2ef" />
            <path d="M375 150 L175 300" stroke="#d4ff3f" strokeWidth="34" />
          </svg>
          Zynra Studio · Insights
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              alignSelf: 'flex-start',
              fontFamily: 'Geist Mono',
              fontSize: 22,
              letterSpacing: 2,
              textTransform: 'uppercase',
              color: '#0b0b0c',
              background: style.accent,
              padding: '8px 14px',
            }}
          >
            {tag}
          </div>
          <div style={{ display: 'flex', marginTop: 28, fontSize, lineHeight: 1, letterSpacing: -0.045 * fontSize, maxWidth: 1040 }}>
            {article.title}
          </div>
          <div style={{ display: 'flex', marginTop: 28, fontFamily: 'Geist Mono', fontSize: 20, letterSpacing: 1.6, textTransform: 'uppercase', color: '#6f6f75' }}>
            zynra.studio/insights
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Geist', data: geist, weight: 500, style: 'normal' },
        { name: 'Geist Mono', data: geistMono, weight: 500, style: 'normal' },
      ],
    },
  );
}
