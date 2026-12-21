import type { MetadataRoute } from 'next';
import { SITE_DESCRIPTION, SITE_NAME } from '@/lib/site';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Ilmbit: Islamic Learning Platform for Kids',
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    start_url: '/',
    display: 'standalone',
    background_color: '#FFF7E8',
    theme_color: '#095F46',
    icons: [
      { src: '/icon.png', sizes: '232x232', type: 'image/png' },
      { src: '/apple-icon.png', sizes: '220x220', type: 'image/png' },
    ],
  };
}
