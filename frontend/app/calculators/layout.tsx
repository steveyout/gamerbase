import type { Metadata } from 'next';
import { SoftwareAppJsonLd, BreadcrumbJsonLd } from 'src/components/seo/schema-markup';

export const metadata: Metadata = {
  title: 'PC Hardware Calculators - Bottleneck, PSU Wattage & Display Bandwidth',
  description:
    'Engineering-grade PC hardware multi-tools: CPU/GPU Bottleneck Calculator, PSU Wattage & ATX 3.0 transient spike headroom estimator, and HDMI 2.1 / DisplayPort 2.1 Bandwidth Engine.',
  alternates: {
    canonical: '/calculators',
  },
  openGraph: {
    title: 'Precision PC Hardware Calculators | GamerBase',
    description:
      'Eliminate guesswork with rigorous microarchitecture bottleneck tests, ATX 3.0 power excursion calculators, and uncompressed display bandwidth charts.',
    url: 'https://gamerbase.gg/calculators',
    images: ['/assets/gamerbase-app-icon.jpg'],
  },
};

export default function CalculatorsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SoftwareAppJsonLd
        name="GamerBase Precision Multi-Tool Calculators"
        description="CPU & GPU Bottleneck Engine, PSU Transient Spike Safety, and Display Bandwidth Calculator."
        url="https://gamerbase.gg/calculators"
      />
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.gg' },
          { name: 'Calculators', url: 'https://gamerbase.gg/calculators' },
        ]}
      />
      {children}
    </>
  );
}
