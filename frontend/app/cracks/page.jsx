'use client';

import { MainLayout } from 'src/layouts/main';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';
import { UnifiedGamesCatalog } from 'src/components/games/unified-games-catalog';

export default function CracksPage() {
  return (
    <MainLayout>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.co' },
          { name: 'Games & DRM Watch', url: 'https://gamerbase.co/games' },
          { name: 'Crack Status', url: 'https://gamerbase.co/cracks' },
        ]}
      />

      <UnifiedGamesCatalog initialStatus="cracked" initialView="table" />
    </MainLayout>
  );
}
