import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0b0b0c' }}>
        <svg width="132" height="106" viewBox="115 140 270 220">
          <path d="M125 150 L375 150 L175 300 L375 300 L375 350 L125 350 L325 200 L125 200 Z" fill="#f2f2ef" />
          <path d="M375 150 L175 300" stroke="#d4ff3f" strokeWidth="34" />
        </svg>
      </div>
    ),
    size,
  );
}
