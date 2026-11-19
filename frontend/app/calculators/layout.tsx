import type { Metadata } from 'next';
import { SoftwareAppJsonLd, BreadcrumbJsonLd } from 'src/components/seo/schema-markup';

export const metadata: Metadata = {
  title: 'PC Hardware Calculators - Bottleneck, PSU Wattage & Display Bandwidth',
  description:
    'PC hardware tools: CPU and GPU bottleneck estimator, PSU wattage calculator with ATX 3.0 headroom, and HDMI 2.1 / DisplayPort 2.1 bandwidth calculator.',
  alternates: {
    canonical: '/calculators',
  },
  openGraph: {
    title: 'PC Hardware Calculators | GamerBase',
    description:
      'Calculate CPU and GPU balance, PSU wattage headroom, and display bandwidth requirements for your PC.',
    url: 'https://gamerbase.co/calculators',
    images: ['/assets/gamerbase-app-icon.jpg'],
  },
};

export default function CalculatorsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SoftwareAppJsonLd
        name="GamerBase Precision Multi-Tool Calculators"
        description="CPU & GPU Bottleneck Engine, PSU Transient Spike Safety, and Display Bandwidth Calculator."
        url="https://gamerbase.co/calculators"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Calculators', url: 'https://gamerbase.co/calculators' },
        ]}
      />
      {children}
    </>
  );
}
