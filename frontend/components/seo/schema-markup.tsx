import React from 'react';

interface GameSchemaProps {
  game: {
    title: string;
    description?: string | null;
    slug: string;
    releaseDate?: string | null;
    genre?: string | null;
    developer?: string | null;
    publisher?: string | null;
    coverUrl?: string | null;
    userRating?: number;
    ratingCount?: number;
    requirements?: Array<{
      tier: string;
      cpuLabel?: string;
      gpuLabel?: string;
      minRamGb?: number;
      minVramGb?: number;
      storageGb?: number;
      os?: string;
    }>;
  };
}

export function GameJsonLd({ game }: GameSchemaProps) {
  const minReq = game.requirements?.find((r) => r.tier === 'minimum');
  const recReq = game.requirements?.find((r) => r.tier === 'recommended');

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: game.title,
    description: game.description || `${game.title} system requirements and compatibility specs.`,
    url: `https://gamerbase.co/games/${game.slug}`,
    image: game.coverUrl,
    genre: game.genre,
    author: game.developer ? { '@type': 'Organization', name: game.developer } : undefined,
    publisher: game.publisher ? { '@type': 'Organization', name: game.publisher } : undefined,
    datePublished: game.releaseDate,
    aggregateRating: game.userRating
      ? {
          '@type': 'AggregateRating',
          ratingValue: game.userRating,
          bestRating: 10,
          worstRating: 1,
          ratingCount: game.ratingCount || 100,
        }
      : undefined,
    applicationCategory: 'Game',
    operatingSystem: 'Windows 10, Windows 11',
    memoryRequirements: minReq?.minRamGb ? `${minReq.minRamGb} GB RAM` : '8 GB RAM',
    processorRequirements: minReq?.cpuLabel || 'Intel Core i5 / AMD Ryzen 5',
    storageRequirements: minReq?.storageGb ? `${minReq.storageGb} GB` : '70 GB',
    gamePlatform: ['PC (Microsoft Windows)'],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function BreadcrumbJsonLd({ items }: { items: { name: string; url: string }[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function FaqJsonLd({ faqs }: { faqs: Array<{ question: string; answer: string }> }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function GpuProductJsonLd({
  model,
  brand,
  vramGb,
  syntheticScore,
}: {
  model: string;
  brand: string;
  vramGb?: number;
  syntheticScore?: number;
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: model,
    brand: {
      '@type': 'Brand',
      name: brand,
    },
    description: `${model} gaming graphics card with ${vramGb || 12}GB VRAM and synthetic gaming score of ${syntheticScore || 18000}.`,
    category: 'Graphics Card (GPU)',
    offers: {
      '@type': 'AggregateOffer',
      priceCurrency: 'USD',
      lowPrice: '329.99',
      highPrice: '1599.99',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function WebSiteJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'GamerBase',
    alternateName: 'GamerBase Intelligence & Compatibility Engine',
    url: 'https://gamerbase.co',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://gamerbase.co/games?search={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
    publisher: {
      '@type': 'Organization',
      name: 'GamerBase Intelligence Lab',
      url: 'https://gamerbase.co',
      logo: 'https://gamerbase.co/assets/gamerbase-app-icon.jpg',
      sameAs: [
        'https://twitter.com/GamerBaseGG',
        'https://github.com/gamerbase',
        'https://discord.gg/gamerbase',
      ],
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function SoftwareAppJsonLd({
  name,
  description,
  url,
  category = 'UtilitiesApplication',
}: {
  name: string;
  description: string;
  url: string;
  category?: string;
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name,
    description,
    url,
    applicationCategory: category,
    operatingSystem: 'Web, Windows, macOS, Linux',
    offers: {
      '@type': 'Offer',
      price: '0.00',
      priceCurrency: 'USD',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
