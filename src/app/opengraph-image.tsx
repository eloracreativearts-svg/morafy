import { ImageResponse } from 'next/og'
import { markPath, markViewBox } from '@/components/ui/logoPaths'

export const alt = 'MORAFY — Signage, Visual Branding, Printing & Fabrication, Jodhpur'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: 'linear-gradient(150deg, #64152F 0%, #4A1025 45%, #2A0B17 100%)',
          color: '#F6F1EA',
          fontFamily: 'serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <svg width="78" height="48" viewBox={markViewBox}>
            <path fill="#D8C2A0" fillRule="evenodd" d={markPath} />
          </svg>
          <div style={{ fontSize: 34, letterSpacing: 10 }}>MORAFY</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', fontSize: 84, lineHeight: 1, letterSpacing: -1 }}>
          <span>Crafting brand identities</span>
          <span style={{ color: '#D8C2A0', fontStyle: 'italic' }}>into reality.</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, letterSpacing: 4, color: '#D8C2A0' }}>
          <span>SIGNAGE · BRANDING · PRINTING · FABRICATION</span>
          <span>JODHPUR, INDIA</span>
        </div>
      </div>
    ),
    size,
  )
}
