'use client';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { alpha, useTheme } from '@mui/material/styles';

import axiosInstance from 'src/utils/axios';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function AdPlacementSlot({ zone = 'home_mid_banner', sx }) {
  const theme = useTheme();
  const [ad, setAd] = useState(null);

  useEffect(() => {
    let mounted = true;
    axiosInstance
      .get('/api/v1/ads', { params: { zone, limit: 1 } })
      .then((res) => {
        const list = res.data?.data || [];
        if (mounted && list.length > 0) {
          setAd(list[0]);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [zone]);

  if (!ad) return null;

  const accent = ad.accentColor || '#00A76F';

  const handleAdClick = async () => {
    try {
      await axiosInstance.post(`/api/v1/ads/${ad.id}/click`);
    } catch {
      // Ignore telemetry error on navigation
    }
    if (ad.targetUrl) {
      window.open(ad.targetUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <Card
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 2.5,
        border: `1px solid ${alpha(accent, 0.35)}`,
        background: `linear-gradient(135deg, ${alpha('#090D16', 0.96)} 0%, ${alpha(accent, 0.08)} 100%)`,
        boxShadow: `0 12px 32px -8px ${alpha('#000000', 0.6)}`,
        p: { xs: 2.5, md: 3 },
        ...sx,
      }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={3}
        alignItems={{ xs: 'flex-start', md: 'center' }}
        justifyContent="space-between"
      >
        {ad.imageUrl && (
          <Box
            component="img"
            src={ad.imageUrl}
            alt={ad.title}
            sx={{
              width: { xs: '100%', md: 200 },
              height: { xs: 140, md: 112 },
              objectFit: 'cover',
              borderRadius: 1.5,
              border: `1px solid ${alpha(accent, 0.25)}`,
              flexShrink: 0,
            }}
          />
        )}

        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }} flexWrap="wrap">
            <Chip
              size="small"
              label={ad.badgeText || 'SPONSORED'}
              sx={{
                height: 20,
                fontSize: '0.65rem',
                fontWeight: 900,
                letterSpacing: 0.8,
                bgcolor: alpha(accent, 0.16),
                color: accent,
                border: `1px solid ${alpha(accent, 0.4)}`,
              }}
            />
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              • Partner: {ad.sponsorName}
            </Typography>
          </Stack>

          <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5, color: 'common.white' }}>
            {ad.headline || ad.title}
          </Typography>

          {ad.description && (
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
              }}
            >
              {ad.description}
            </Typography>
          )}
        </Box>

        <Button
          variant="contained"
          onClick={handleAdClick}
          endIcon={<Iconify icon="solar:arrow-right-up-bold" />}
          sx={{
            flexShrink: 0,
            bgcolor: accent,
            color: '#090D16',
            fontWeight: 900,
            px: 3,
            py: 1.2,
            '&:hover': {
              bgcolor: alpha(accent, 0.85),
            },
          }}
        >
          {ad.ctaText || 'Learn More'}
        </Button>
      </Stack>
    </Card>
  );
}
