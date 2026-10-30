'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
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

/**
 * GameLookupAutocomplete
 * Allows instant, debounced game lookup as user types from catalog & online database.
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
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceTimer = useRef(null);

  // Sync internal input value if external value changes
  useEffect(() => {
    if (typeof value === 'string') {
      setInputValue(value);
    } else if (value?.title) {
      setInputValue(value.title);
    }
  }, [value]);

  const searchGames = async (queryText) => {
    if (!queryText || queryText.trim().length < 2) {
      setOptions([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      // 1. Search online game database
      const igdbRes = await api.get(`/igdb/search?q=${encodeURIComponent(queryText.trim())}&limit=8`).catch(() => ({ data: { results: [] } }));
      const igdbGames = (igdbRes.data?.results || []).map((item) => {
        const coverId = item.cover?.image_id;
        const coverUrl = coverId ? `https://images.igdb.com/igdb/image/upload/t_cover_small/${coverId}.jpg` : null;
        const releaseYear = item.first_release_date ? new Date(item.first_release_date * 1000).getFullYear() : null;
        const genreNames = (item.genres || []).slice(0, 2).map((g) => g.name);

        return {
          id: item.id,
          title: item.name,
          slug: item.slug,
          coverUrl,
          releaseYear,
          genres: genreNames,
          source: 'catalog',
        };
      });

      // 2. Also search local platform database
      const localRes = await api.get(`/games?q=${encodeURIComponent(queryText.trim())}&limit=5`).catch(() => ({ data: { data: [] } }));
      const localData = Array.isArray(localRes.data?.data) ? localRes.data.data : Array.isArray(localRes.data) ? localRes.data : [];
      const localGames = localData.map((item) => ({
        id: item.id,
        title: item.title,
        slug: item.slug,
        coverUrl: item.coverUrl || item.bannerUrl,
        releaseYear: item.releaseDate ? new Date(item.releaseDate).getFullYear() : null,
        genres: item.genre ? [item.genre] : [],
        source: 'verified',
      }));

      // Combine with local verified first, deduplicate by title
      const combined = [...localGames];
      const seenTitles = new Set(localGames.map((g) => g.title.toLowerCase().trim()));

      for (const igdbGame of igdbGames) {
        const norm = igdbGame.title.toLowerCase().trim();
        if (!seenTitles.has(norm)) {
          seenTitles.add(norm);
          combined.push(igdbGame);
        }
      }

      setOptions(combined);
    } catch {
      setOptions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (event, newInputValue, reason) => {
    setInputValue(newInputValue);

    if (reason === 'reset') return;

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (newInputValue.trim().length >= 2) {
      setLoading(true);
      debounceTimer.current = setTimeout(() => {
        searchGames(newInputValue);
      }, 280);
    } else {
      setOptions([]);
      setLoading(false);
    }
  };

  const handleSelect = (event, selectedOption) => {
    if (!selectedOption) {
      onChange(null);
      return;
    }

    if (typeof selectedOption === 'string') {
      const generatedSlug = selectedOption.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      onChange({ title: selectedOption, slug: generatedSlug });
    } else {
      onChange(selectedOption);
    }
  };

  return (
    <Autocomplete
      freeSolo
      fullWidth={fullWidth}
      disabled={disabled}
      options={options}
      loading={loading}
      value={typeof value === 'string' ? value : value?.title || ''}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      onChange={handleSelect}
      getOptionLabel={(option) => (typeof option === 'string' ? option : option.title || '')}
      isOptionEqualToValue={(option, val) => {
        if (typeof val === 'string') return option.title === val;
        return option.id === val.id || option.title === val.title;
      }}
      renderOption={(props, option) => {
        const { key, ...restProps } = props;
        return (
          <Box
            component="li"
            key={option.id || option.title}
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
              <Typography variant="subtitle2" sx={{ fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
