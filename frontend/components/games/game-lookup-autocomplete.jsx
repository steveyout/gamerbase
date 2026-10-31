'use client';

import { useState, useEffect, useRef } from 'react';
import Box from '@mui/material/Box';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';

import { api } from 'src/utils/api';

const FALLBACK_POPULAR_GAMES = [
  {
    id: 1877,
    title: 'Cyberpunk 2077: Phantom Liberty',
    slug: 'cyberpunk-2077-phantom-liberty',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co6qj3.jpg',
    releaseYear: 2023,
    genres: ['Action RPG / Open World'],
    source: 'verified',
  },
  {
    id: 138090,
    title: 'Black Myth: Wukong',
    slug: 'black-myth-wukong',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co836x.jpg',
    releaseYear: 2024,
    genres: ['Action RPG / Soulslike'],
    source: 'verified',
  },
  {
    id: 119133,
    title: 'Elden Ring: Shadow of the Erdtree',
    slug: 'elden-ring',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co899f.jpg',
    releaseYear: 2024,
    genres: ['Action RPG / Soulslike'],
    source: 'verified',
  },
  {
    id: 205423,
    title: 'Resident Evil 4 Remake',
    slug: 'resident-evil-4-remake',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co644w.jpg',
    releaseYear: 2023,
    genres: ['Survival Horror / Action'],
    source: 'verified',
  },
  {
    id: 119171,
    title: "Baldur's Gate 3",
    slug: 'baldurs-gate-3',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co670h.jpg',
    releaseYear: 2023,
    genres: ['Isometric RPG / Fantasy'],
    source: 'verified',
  },
  {
    id: 205856,
    title: "Dragon's Dogma 2",
    slug: 'dragons-dogma-2',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co6s8k.jpg',
    releaseYear: 2024,
    genres: ['Action RPG / Fantasy'],
    source: 'verified',
  },
  {
    id: 184511,
    title: 'Warhammer 40,000: Space Marine 2',
    slug: 'warhammer-40k-space-marine-2',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co7k5x.jpg',
    releaseYear: 2024,
    genres: ['Third-Person Shooter / Sci-Fi Action'],
    source: 'verified',
  },
  {
    id: 26758,
    title: "Ghost of Tsushima: Director's Cut",
    slug: 'ghost-of-tsushima',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co215n.jpg',
    releaseYear: 2024,
    genres: ['Action Adventure / Open World'],
    source: 'verified',
  },
  {
    id: 222341,
    title: 'Silent Hill 2 Remake',
    slug: 'silent-hill-2-remake',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co5vMG.jpg',
    releaseYear: 2024,
    genres: ['Psychological Horror / Survival'],
    source: 'catalog',
  },
  {
    id: 187755,
    title: 'Alan Wake 2',
    slug: 'alan-wake-2',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co6jar.jpg',
    releaseYear: 2023,
    genres: ['Survival Horror / Thriller'],
    source: 'catalog',
  },
  {
    id: 252855,
    title: 'Star Wars Outlaws',
    slug: 'star-wars-outlaws',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co811s.jpg',
    releaseYear: 2024,
    genres: ['Action Adventure / Open World'],
    source: 'catalog',
  },
  {
    id: 19560,
    title: 'God of War Ragnarök',
    slug: 'god-of-war-ragnarok',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co5s5v.jpg',
    releaseYear: 2024,
    genres: ['Action Adventure / Hack and Slash'],
    source: 'catalog',
  },
  {
    id: 136625,
    title: 'Hogwarts Legacy',
    slug: 'hogwarts-legacy',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co5H39.jpg',
    releaseYear: 2023,
    genres: ['Action RPG / Open World'],
    source: 'catalog',
  },
  {
    id: 25076,
    title: 'Red Dead Redemption 2',
    slug: 'red-dead-redemption-2',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co1q1f.jpg',
    releaseYear: 2019,
    genres: ['Action Adventure / Open World'],
    source: 'catalog',
  },
  {
    id: 1911,
    title: 'Grand Theft Auto V',
    slug: 'grand-theft-auto-v',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co2lbv.jpg',
    releaseYear: 2015,
    genres: ['Action / Open World'],
    source: 'catalog',
  },
  {
    id: 103298,
    title: 'S.T.A.L.K.E.R. 2: Heart of Chornobyl',
    slug: 'stalker-2-heart-of-chornobyl',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co7zwj.jpg',
    releaseYear: 2024,
    genres: ['FPS / Survival Horror'],
    source: 'catalog',
  },
  {
    id: 138111,
    title: 'Final Fantasy XVI',
    slug: 'final-fantasy-xvi',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co5w3k.jpg',
    releaseYear: 2024,
    genres: ['Action RPG'],
    source: 'catalog',
  },
  {
    id: 268550,
    title: 'Monster Hunter Wilds',
    slug: 'monster-hunter-wilds',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co8ukc.jpg',
    releaseYear: 2025,
    genres: ['Action RPG / Co-op'],
    source: 'catalog',
  },
  {
    id: 250616,
    title: 'Helldivers 2',
    slug: 'helldivers-2',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co741o.jpg',
    releaseYear: 2024,
    genres: ['Third-Person Shooter / Co-op'],
    source: 'catalog',
  },
  {
    id: 165656,
    title: 'Dead Space Remake',
    slug: 'dead-space-remake',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co5esn.jpg',
    releaseYear: 2023,
    genres: ['Survival Horror / Sci-Fi'],
    source: 'catalog',
  },
  {
    id: 252822,
    title: 'Persona 3 Reload',
    slug: 'persona-3-reload',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co6Rde.jpg',
    releaseYear: 2024,
    genres: ['JRPG / Turn-Based'],
    source: 'catalog',
  },
  {
    id: 217590,
    title: "Assassin's Creed Mirage",
    slug: 'assassins-creed-mirage',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co5be7.jpg',
    releaseYear: 2023,
    genres: ['Action / Stealth'],
    source: 'catalog',
  },
  {
    id: 204350,
    title: 'Street Fighter 6',
    slug: 'street-fighter-6',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co5vst.jpg',
    releaseYear: 2023,
    genres: ['Fighting / Arcade'],
    source: 'catalog',
  },
  {
    id: 96437,
    title: 'Starfield',
    slug: 'starfield',
    coverUrl: 'https://images.igdb.com/igdb/image/upload/t_cover_small/co39vv.jpg',
    releaseYear: 2023,
    genres: ['Sci-Fi RPG / Open World'],
    source: 'catalog',
  },
];

function deduplicateGames(lists) {
  const combined = [];
  const seenTitles = new Set();

  for (const list of lists) {
    for (const game of list) {
      if (!game || !game.title) continue;
      const norm = game.title.toLowerCase().trim();
      if (!seenTitles.has(norm)) {
        seenTitles.add(norm);
        combined.push(game);
      }
    }
  }
  return combined;
}

/**
 * GameLookupAutocomplete
 * Allows instant, debounced game lookup as user types from catalog & online database,
 * and preloads the game catalog so opening the dropdown immediately displays games.
 */
export function GameLookupAutocomplete({
  value,
  onChange,
  label = 'Select Game',
  placeholder = 'Type to search game (e.g. Cyberpunk 2077, Black Myth: Wukong, Silent Hill 2)...',
  required = false,
  error = false,
  helperText = '',
  fullWidth = true,
  disabled = false,
}) {
  const [inputValue, setInputValue] = useState(typeof value === 'string' ? value : value?.title || '');
  const [defaultOptions, setDefaultOptions] = useState(FALLBACK_POPULAR_GAMES);
  const [options, setOptions] = useState(FALLBACK_POPULAR_GAMES);
  const [loading, setLoading] = useState(false);
  const debounceTimer = useRef(null);

  // Preload catalog from backend on mount and merge with fallback list
  useEffect(() => {
    let active = true;

    const preloadCatalog = async () => {
      try {
        const res = await api.get('/games?limit=50').catch(() => ({ data: { data: [] } }));
        const localData = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
            ? res.data
            : [];

        const localGames = localData.map((item) => ({
          id: item.id,
          title: item.title,
          slug: item.slug,
          coverUrl: item.coverUrl || item.bannerUrl,
          releaseYear: item.releaseDate ? new Date(item.releaseDate).getFullYear() : null,
          genres: item.genre ? [item.genre] : [],
          source: 'verified',
        }));

        const merged = deduplicateGames([localGames, FALLBACK_POPULAR_GAMES]);
        if (active) {
          setDefaultOptions(merged);
          setOptions((prev) => (prev.length <= FALLBACK_POPULAR_GAMES.length ? merged : prev));
        }
      } catch {
        // Fallback already initialized
      }
    };

    preloadCatalog();
    return () => {
      active = false;
    };
  }, []);

  // Sync internal input value if external value changes
  useEffect(() => {
    if (typeof value === 'string') {
      setInputValue(value);
    } else if (value?.title) {
      setInputValue(value.title);
    } else if (value === null) {
      setInputValue('');
    }
  }, [value]);

  const searchGames = async (queryText) => {
    const trimmed = (queryText || '').trim();
    if (trimmed.length < 2) {
      setOptions(defaultOptions);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const lowerQuery = trimmed.toLowerCase();

      // 1. Search online game database (supports both raw array and { results: [] } response shapes)
      const igdbRes = await api
        .get(`/igdb/search?q=${encodeURIComponent(trimmed)}&limit=15`)
        .catch(() => ({ data: [] }));
      const rawIgdb = Array.isArray(igdbRes.data)
        ? igdbRes.data
        : Array.isArray(igdbRes.data?.results)
          ? igdbRes.data.results
          : [];

      const igdbGames = rawIgdb.map((item) => {
        const coverId = item.cover?.image_id;
        const coverUrl =
          item.coverUrl ||
          (coverId ? `https://images.igdb.com/igdb/image/upload/t_cover_small/${coverId}.jpg` : null);
        const releaseYear = item.first_release_date
          ? new Date(item.first_release_date * 1000).getFullYear()
          : item.releaseYear || null;
        const genreNames = Array.isArray(item.genres)
          ? item.genres.slice(0, 2).map((g) => (typeof g === 'string' ? g : g.name))
          : [];

        return {
          id: item.id,
          title: item.name || item.title,
          slug: item.slug,
          coverUrl,
          releaseYear,
          genres: genreNames,
          source: 'catalog',
        };
      });

      // 2. Also search local platform database
      const localRes = await api
        .get(`/games?q=${encodeURIComponent(trimmed)}&limit=15`)
        .catch(() => ({ data: { data: [] } }));
      const localData = Array.isArray(localRes.data?.data)
        ? localRes.data.data
        : Array.isArray(localRes.data)
          ? localRes.data
          : [];
      const localGames = localData.map((item) => ({
        id: item.id,
        title: item.title,
        slug: item.slug,
        coverUrl: item.coverUrl || item.bannerUrl,
        releaseYear: item.releaseDate ? new Date(item.releaseDate).getFullYear() : null,
        genres: item.genre ? [item.genre] : [],
        source: 'verified',
      }));

      // 3. Also match against preloaded/fallback catalog
      const matchingDefaults = defaultOptions.filter(
        (g) =>
          g.title.toLowerCase().includes(lowerQuery) ||
          (g.slug && g.slug.toLowerCase().includes(lowerQuery)) ||
          (g.genres && g.genres.some((genre) => genre.toLowerCase().includes(lowerQuery)))
      );

      const combined = deduplicateGames([localGames, igdbGames, matchingDefaults]);
      setOptions(combined.length > 0 ? combined : defaultOptions);
    } catch {
      setOptions(defaultOptions);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (event, newInputValue, reason) => {
    setInputValue(newInputValue);

    // When used as a controlled string field in crack submission forms, keep parent state synced as user types
    if (reason === 'input' && typeof value === 'string' && onChange) {
      const trimmed = newInputValue.trim();
      if (!trimmed) {
        onChange(null);
      } else {
        const generatedSlug = trimmed
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '');
        onChange({ title: newInputValue, slug: generatedSlug });
      }
    }

    if (reason === 'reset') return;

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (newInputValue.trim().length >= 2) {
      setLoading(true);
      debounceTimer.current = setTimeout(() => {
        searchGames(newInputValue);
      }, 250);
    } else {
      setOptions(defaultOptions);
      setLoading(false);
    }
  };

  const handleSelect = (event, selectedOption) => {
    if (!selectedOption) {
      if (onChange) onChange(null);
      return;
    }

    if (typeof selectedOption === 'string') {
      const generatedSlug = selectedOption
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      if (onChange) onChange({ title: selectedOption, slug: generatedSlug });
    } else if (onChange) {
      onChange(selectedOption);
    }
  };

  return (
    <Autocomplete
      freeSolo
      openOnFocus
      fullWidth={fullWidth}
      disabled={disabled}
      options={options}
      loading={loading}
      value={typeof value === 'string' ? value : value?.title || ''}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      onChange={handleSelect}
      filterOptions={(opts, state) => {
        const q = (state.inputValue || '').trim().toLowerCase();
        if (!q) return opts;
        const filtered = opts.filter(
          (opt) =>
            (typeof opt === 'string' ? opt : opt.title || '').toLowerCase().includes(q) ||
            (opt.slug && opt.slug.toLowerCase().includes(q)) ||
            (opt.genres && opt.genres.some((g) => g.toLowerCase().includes(q)))
        );
        return filtered.length > 0 ? filtered : opts;
      }}
      getOptionLabel={(option) => (typeof option === 'string' ? option : option?.title || '')}
      isOptionEqualToValue={(option, val) => {
        if (!option || !val) return false;
        const optTitle = typeof option === 'string' ? option : option.title;
        if (typeof val === 'string') return optTitle === val;
        return (option.id && option.id === val.id) || optTitle === val.title;
      }}
      renderOption={(props, option) => {
        const { key, ...restProps } = props;
        return (
          <Box
            component="li"
            key={option.id || option.slug || option.title}
            {...restProps}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              py: 1,
              px: 1.5,
              borderBottom: '1px solid rgba(255,255,255,0.04)',
              '&:hover': { bgcolor: 'rgba(0, 240, 255, 0.08)' },
            }}
          >
            <Avatar
              variant="rounded"
              src={option.coverUrl}
              sx={{
                width: 38,
                height: 48,
                borderRadius: 1,
                bgcolor: 'background.neutral',
                border: '1px solid rgba(255,255,255,0.1)',
              }}
            >
              <SportsEsportsIcon sx={{ fontSize: 20, color: 'text.disabled' }} />
            </Avatar>

            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
              >
                {option.title}
              </Typography>
              <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.25 }}>
                {option.releaseYear && (
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    {option.releaseYear}
                  </Typography>
                )}
                {option.genres && option.genres.length > 0 && (
                  <Chip
                    label={option.genres[0]}
                    size="small"
                    sx={{ height: 16, fontSize: 9.5, fontWeight: 700, bgcolor: 'background.neutral' }}
                  />
                )}
                {option.source === 'verified' && (
                  <Chip
                    label="Platform Verified"
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ height: 16, fontSize: 9.5, fontWeight: 800 }}
                  />
                )}
              </Stack>
            </Box>
          </Box>
        );
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label}
          placeholder={placeholder}
          required={required}
          error={error}
          helperText={helperText}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading ? <CircularProgress color="primary" size={20} /> : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
    />
  );
}
