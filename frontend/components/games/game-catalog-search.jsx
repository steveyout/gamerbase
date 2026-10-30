'use client';

import { useRouter } from 'next/navigation';
import Box from '@mui/material/Box';
import { GameLookupAutocomplete } from './game-lookup-autocomplete';

export function GameCatalogSearch() {
  const router = useRouter();

  const handleSelect = (selected) => {
    if (!selected) return;
    const slug = typeof selected === 'string'
      ? selected.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
      : selected.slug;

    if (slug) {
      router.push(`/games/${slug}`);
    }
  };

  return (
    <Box sx={{ width: { xs: '100%', sm: 360 } }}>
      <GameLookupAutocomplete
        label="Find Any PC Game"
        placeholder="Search thousands of titles..."
        onChange={handleSelect}
      />
    </Box>
  );
}
