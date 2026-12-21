import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// The preview card shown when an Ilmbit link is shared (WhatsApp, Facebook, X, LinkedIn, search).
export const alt = 'Ilmbit: Islamic learning platform for kids and children';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function Image() {
  const root = process.cwd();
  const [font, photo, logo] = await Promise.all([
    readFile(join(root, 'public/fonts/Headlines-Bold.otf')),
    readFile(join(root, 'public/images/og-photo.jpg')),
    readFile(join(root, 'src/app/icon.png')),
  ]);
  const photoSrc = `data:image/jpeg;base64,${photo.toString('base64')}`;
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`;

  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', background: '#095F46', fontFamily: 'Headlines' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 700, padding: '64px 56px 60px 72px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={64} height={64} alt="" style={{ borderRadius: 16, background: '#FFF7E8' }} />
            <span style={{ fontSize: 40, color: '#FFF7E8' }}>Ilmbit</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 66, lineHeight: 1.12, color: '#ffffff' }}>Islamic learning</span>
            <span style={{ fontSize: 66, lineHeight: 1.12, color: '#ffffff' }}>platform for</span>
            <span style={{ fontSize: 66, lineHeight: 1.12, color: '#EAD08A' }}>kids and children.</span>
            <span style={{ marginTop: 22, fontSize: 26, lineHeight: 1.35, color: 'rgba(236, 253, 245, 0.85)' }}>
              Live one-to-one lessons, quizzes and badges, and a note to parents after every class.
            </span>
          </div>
          <div style={{ display: 'flex' }}>
            <span style={{ display: 'flex', border: '3px dashed #EAD08A', borderRadius: 999, padding: '12px 26px', fontSize: 24, color: '#ffffff' }}>
              First 10 students: first month free
            </span>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photoSrc} width={500} height={630} alt="" style={{ objectFit: 'cover', borderTopLeftRadius: 60, borderBottomLeftRadius: 60 }} />
      </div>
    ),
    { ...size, fonts: [{ name: 'Headlines', data: font, style: 'normal', weight: 700 }] },
  );
}
