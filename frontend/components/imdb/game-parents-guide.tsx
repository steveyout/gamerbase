'use client';

import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import Paper from '@mui/material/Paper';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import { alpha, useTheme } from '@mui/material/styles';

import { Iconify } from 'src/components/iconify';
import { api } from 'src/utils/api';

export interface ParentsGuideCategory {
  id: string;
  label: string;
  severity: 'none' | 'mild' | 'moderate' | 'severe';
  description: string;
}

export interface ParentsGuideData {
  esrb: string;
  pegi: string;
  certificateSummary: string;
  categories: ParentsGuideCategory[];
}

interface GameParentsGuideProps {
  gameSlug: string;
  gameTitle: string;
}

const SEVERITY_CONFIG: Record<string, { label: string; color: string; bg: string; percent: number }> = {
  none: { label: 'None', color: '#10B981', bg: 'rgba(16, 185, 129, 0.15)', percent: 5 },
  mild: { label: 'Mild', color: '#3B82F6', bg: 'rgba(59, 130, 246, 0.15)', percent: 35 },
  moderate: { label: 'Moderate', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.15)', percent: 70 },
  severe: { label: 'Severe', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.15)', percent: 100 },
};

export function GameParentsGuide({ gameSlug, gameTitle }: GameParentsGuideProps) {
  const theme = useTheme();
  const [data, setData] = useState<ParentsGuideData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function fetchGuide() {
      try {
        setLoading(true);
        const res = await api.get(`/games/${gameSlug}/parents-guide`);
        if (isMounted && res.data?.data) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Failed to fetch parents guide:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchGuide();
    return () => {
      isMounted = false;
    };
  }, [gameSlug]);

  if (loading) {
    return (
      <Card variant="outlined" sx={{ p: 3, my: 4, borderRadius: 2 }}>
        <Skeleton width="40%" height={32} />
        <Skeleton width="80%" height={20} sx={{ mt: 1, mb: 2 }} />
        <Stack spacing={1.5}>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} height={48} variant="rounded" />
          ))}
        </Stack>
      </Card>
    );
  }

  if (!data) return null;

  return (
    <Card
      variant="outlined"
      sx={{
        p: { xs: 2.5, md: 3 },
        my: 4,
        borderRadius: 2.5,
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      {/* Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        spacing={2}
        sx={{ mb: 2.5 }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box
            sx={{
              width: 5,
              height: 28,
              borderRadius: '2px',
              bgcolor: '#F5C518',
            }}
          />
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 900, letterSpacing: -0.5 }}>
              Parents Guide & Content Advisory
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
              Detailed age certificates and content severity scales for {gameTitle}
            </Typography>
          </Box>
        </Stack>

        {/* Certificate Badges */}
        <Stack direction="row" spacing={1}>
          <Chip
            icon={<Iconify icon="solar:shield-check-bold" width={16} />}
            label={`ESRB: ${data.esrb}`}
            sx={{
              fontWeight: 800,
              bgcolor: alpha(theme.palette.primary.main, 0.15),
              color: 'primary.main',
              border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
            }}
          />
          <Chip
            icon={<Iconify icon="solar:shield-warning-bold" width={16} />}
            label={`PEGI: ${data.pegi}`}
            sx={{
              fontWeight: 800,
              bgcolor: alpha('#F59E0B', 0.15),
              color: '#F59E0B',
              border: '1px solid rgba(245, 158, 11, 0.3)',
            }}
          />
        </Stack>
      </Stack>

      {/* Advisory Summary Alert */}
      <Box
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 2,
          bgcolor: alpha((theme.palette.background as any).neutral || theme.palette.action.hover, 0.8),
          border: '1px solid',
          borderColor: 'divider',
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <Iconify icon="solar:info-circle-bold" width={24} sx={{ color: '#F5C518', flexShrink: 0 }} />
        <Typography variant="body2" sx={{ color: 'text.primary', fontWeight: 600 }}>
          {data.certificateSummary}
        </Typography>
      </Box>

      {/* Category Severity Breakdown */}
      <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1.5, color: 'text.secondary', textTransform: 'uppercase', letterSpacing: 0.5 }}>
        Content Severity Breakdown
      </Typography>

      <Stack spacing={1.5}>
        {data.categories.map((cat) => {
          const config = SEVERITY_CONFIG[cat.severity] || SEVERITY_CONFIG.none;

          return (
            <Paper
              key={cat.id}
              variant="outlined"
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: 'background.paper',
                transition: 'border-color 0.2s',
                '&:hover': {
                  borderColor: config.color,
                },
              }}
            >
              <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" spacing={1} sx={{ mb: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                  {cat.label}
                </Typography>
                <Chip
                  label={config.label}
                  size="small"
                  sx={{
                    height: 22,
                    fontWeight: 900,
                    fontSize: 11,
                    color: config.color,
                    bgcolor: config.bg,
                    border: `1px solid ${alpha(config.color, 0.3)}`,
                  }}
                />
              </Stack>

              {/* Severity Progress Meter */}
              <Box sx={{ width: '100%', mb: 1 }}>
                <LinearProgress
                  variant="determinate"
                  value={config.percent}
                  sx={{
                    height: 6,
                    borderRadius: 3,
                    bgcolor: alpha(theme.palette.grey[500], 0.16),
                    '& .MuiLinearProgress-bar': {
                      borderRadius: 3,
                      bgcolor: config.color,
                    },
                  }}
                />
              </Box>

              <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                {cat.description}
              </Typography>
            </Paper>
          );
        })}
      </Stack>
    </Card>
  );
}
