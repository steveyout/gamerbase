import type { Metadata } from 'next';
import { SoftwareAppJsonLd, BreadcrumbJsonLd } from 'src/components/seo/schema-markup';

export const metadata: Metadata = {
  title: 'Can I Run It? PC Hardware Compatibility & FPS Engine',
  description:
    'Test if your PC can run any modern PC game with instantaneous WebGL canvas GPU & CPU hardware detection and official system requirements.',
  alternates: {
    canonical: '/can-i-run-it',
  },
  openGraph: {
    title: 'Can I Run It? Instant PC Hardware Compatibility Engine | GamerBase',
    description:
      'Check system requirements against your rig in seconds. WebGL automated GPU probe, minimum vs recommended clearances, and estimated framerates.',
    url: 'https://gamerbase.co/can-i-run-it',
    images: ['/assets/gamerbase-app-icon.jpg'],
  },
};

export default function CanIRunItLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SoftwareAppJsonLd
        name="GamerBase 'Can I Run It' Compatibility Engine"
        description="Instantaneous WebGL GPU/CPU hardware compatibility checker against official PC game requirements."
        url="https://gamerbase.co/can-i-run-it"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Can I Run It', url: 'https://gamerbase.co/can-i-run-it' },
        ]}
      />
      {children}
    </>
  );
}
