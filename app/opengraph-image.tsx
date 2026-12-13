import { ImageResponse } from 'next/og';

export const alt = 'Zynra Studio: a 0→1 product studio for early AI founders';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  const ticks = [];
  for (let y = 0; y < 14; y++) {
    for (let x = 0; x < 22; x++) {
      const d = Math.hypot(x - 16, y - 4);
      const k = Math.max(0, 1 - d / 7);
      ticks.push(
        <div
          key={`${x}-${y}`}
          style={{
            position: 'absolute',
            left: 560 + x * 28,
            top: 20 + y * 28,
            width: 12 + k * 10,
            height: 1.5 + k * 1.2,
            background: k > 0.05 ? `rgba(212,255,63,${0.2 + k * 0.8})` : 'rgba(255,255,255,0.1)',
            transform: 'rotate(-36.87deg)',
          }}
        />,
      );
    }
  }
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0b0b0c', padding: 64, color: '#f2f2ef', position: 'relative' }}>
        {ticks}
        <div style={{ display: 'flex', fontSize: 28, letterSpacing: -0.5 }}>Zynra Studio</div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', fontSize: 84, lineHeight: 0.95, letterSpacing: -3.5, maxWidth: 900 }}>
            We ship AI products founders are proud of<span style={{ color: '#d4ff3f' }}>/</span>
          </div>
          <div style={{ display: 'flex', marginTop: 28, fontSize: 26, color: '#a3a3a8' }}>Design · Engineering · AI agents · GEO</div>
        </div>
      </div>
    ),
    size,
  );
}
