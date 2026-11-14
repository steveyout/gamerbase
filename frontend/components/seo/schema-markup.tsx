import React from 'react';

export interface GameSchemaProps {
  game?: any;
  title?: string;
  description?: string;
  releaseDate?: string;
  developer?: string;
  publisher?: string;
  coverUrl?: string;
  rating?: number;
  ratingCount?: number;
  genres?: string[];
  platforms?: string[];
}

export function GameJsonLd(props: GameSchemaProps) {
  const g: any = props.game || {};
  const title = g.title || props.title || 'Game';
  const description =
    g.description ||
    props.description ||
    `${title} system requirements, real-world benchmarks, and community discussions on GamerBase.`;
  const coverUrl = g.coverUrl || props.coverUrl;
  const releaseDate = g.releaseDate || props.releaseDate;
  const developer = g.developer || props.developer;
  const publisher = g.publisher || props.publisher;
  const rating = g.userRating ?? props.rating;
  const ratingCount = g.ratingCount ?? props.ratingCount ?? 100;
  const genres = g.genres || props.genres || [];
  const platforms = g.platforms || props.platforms || ['PC (Microsoft Windows)'];

  const minReq = g.requirements?.find((r: any) => r.type === 'MINIMUM');

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'VideoGame',
    name: title,
    description,
    ...(coverUrl && { image: coverUrl }),
    ...(releaseDate && { datePublished: releaseDate }),
    ...(genres.length > 0 && { genre: genres }),
    gamePlatform: platforms,
    ...(developer && {
      author: {
        '@type': 'Organization',
        name: developer,
      },
    }),
    ...(publisher && {
      publisher: {
        '@type': 'Organization',
        name: publisher,
      },
    }),
    ...(rating && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: typeof rating === 'number' ? rating.toFixed(1) : rating,
        bestRating: '10',
        worstRating: '1',
        ratingCount,
      },
    }),
    applicationCategory: 'Game',
    operatingSystem: 'Windows 10, Windows 11',
    memoryRequirements: minReq?.minRamGb ? `${minReq.minRamGb} GB RAM` : '8 GB RAM',
    processorRequirements: minReq?.cpuLabel || 'Intel Core i5 / AMD Ryzen 5',
    storageRequirements: minReq?.storageGb ? `${minReq.storageGb} GB` : '70 GB',
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function BenchmarkJsonLd({
  gameTitle,
  gpuName,
  resolution,
  qualityPreset,
  avgFps,
  p1Fps,
  driverVersion,
  os,
}: {
  gameTitle: string;
  gpuName: string;
  resolution: string;
  qualityPreset: string;
  avgFps: number;
  p1Fps?: number;
  driverVersion?: string;
  os?: string;
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: `${gameTitle} Performance on ${gpuName} (${resolution} ${qualityPreset})`,
    description: `Crowdsourced gaming benchmark test: ${gameTitle} running on ${gpuName} achieves ${avgFps} average FPS at ${resolution} ${qualityPreset} preset.`,
    author: {
      '@type': 'Organization',
      name: 'GamerBase Benchmark Telemetry',
      url: 'https://gamerbase.co/benchmarks',
    },
    publisher: {
      '@type': 'Organization',
      name: 'GamerBase',
      url: 'https://gamerbase.co',
      logo: {
        '@type': 'ImageObject',
        url: 'https://gamerbase.co/icon-512.png',
        width: 512,
        height: 512,
      },
    },
    about: [
      { '@type': 'VideoGame', name: gameTitle },
      { '@type': 'Product', name: gpuName, category: 'Graphics Processing Unit' },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function FaqJsonLd({
  faqs,
  items,
}: {
  faqs?: Array<{ question: string; answer: string }>;
  items?: Array<{ question: string; answer: string }>;
}) {
  const list = faqs || items || [];
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: list.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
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

export function BreadcrumbJsonLd({
  items,
}: {
  items: Array<{ name: string; url: string }>;
}) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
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

export function WebSiteJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://gamerbase.co/#website',
    name: 'GamerBase',
    alternateName: 'GamerBase Intelligence & Compatibility Platform',
    url: 'https://gamerbase.co',
    description:
      'All-in-one gaming intelligence: Gamerbase Game Database & Backlog, "Can I Run It" compatibility engine, crowdsourced telemetry benchmarks, Reddit-style community discussions, and precision hardware calculators.',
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
      '@id': 'https://gamerbase.co/#organization',
      name: 'GamerBase Intelligence Lab',
      url: 'https://gamerbase.co',
      logo: {
        '@type': 'ImageObject',
        '@id': 'https://gamerbase.co/#logo',
        url: 'https://gamerbase.co/icon-512.png',
        contentUrl: 'https://gamerbase.co/icon-512.png',
        caption: 'GamerBase Official Logo',
        width: 512,
        height: 512,
      },
      image: 'https://gamerbase.co/icon-512.png',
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

export function OrganizationJsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': 'https://gamerbase.co/#organization',
    name: 'GamerBase',
    alternateName: 'GamerBase Gaming Intelligence',
    legalName: 'GamerBase Platform',
    url: 'https://gamerbase.co',
    logo: {
      '@type': 'ImageObject',
      '@id': 'https://gamerbase.co/#logo',
      url: 'https://gamerbase.co/icon-512.png',
      contentUrl: 'https://gamerbase.co/icon-512.png',
      caption: 'GamerBase Official Brand Icon',
      width: 512,
      height: 512,
    },
    image: 'https://gamerbase.co/icon-512.png',
    description:
      'GamerBase is the premier gaming intelligence platform featuring system requirement validation, crowdsourced real-world framerate telemetry, hardware calculators, and DRM crack tracking.',
    knowsAbout: [
      'PC Gaming Hardware',
      'Graphics Processing Unit Benchmarks',
      'System Requirements Validation',
      'Can I Run It Compatibility Engine',
      'Game DRM & Denuvo Crack Tracking',
      'PC Bottleneck Diagnostics',
    ],
    sameAs: [
      'https://twitter.com/GamerBaseGG',
      'https://github.com/gamerbase',
      'https://discord.gg/gamerbase',
    ],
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
