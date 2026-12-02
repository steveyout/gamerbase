'use client';

import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import MuiLink from '@mui/material/Link';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';

import { getSafeGameCover } from 'src/utils/game-image';

export interface VoiceActorCredit {
  gameSlug: string;
  gameTitle: string;
  characterName: string;
  roleType: string;
  notableWorks?: string | null;
  coverUrl?: string | null;
  releaseDate?: string | null;
  genre?: string | null;
  userRating?: number | null;
}

export interface VoiceActorProfile {
  id: number;
  name: string;
  slug: string;
  shortBio?: string | null;
  biography?: string | null;
  avatarUrl?: string | null;
  wikipediaUrl?: string | null;
  wikidataId?: string | null;
  notableWorks?: string | null;
}

export interface VoiceActorProfileResponse {
  actor: VoiceActorProfile;
  credits: VoiceActorCredit[];
}

export function VoiceActorDetailView({ actor, credits }: VoiceActorProfileResponse) {
  const avatarSrc =
    actor.avatarUrl ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(actor.name)}&background=0284c7&color=fff&size=256&bold=true`;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      <Breadcrumbs aria-label="breadcrumb" sx={{ mb: 3 }}>
        <MuiLink component={Link} underline="hover" color="inherit" href="/">
          Home
        </MuiLink>
        <MuiLink component={Link} underline="hover" color="inherit" href="/games/">
          Games
        </MuiLink>
        <Typography color="text.primary" fontWeight={700}>
          {actor.name}
        </Typography>
      </Breadcrumbs>

      {/* Hero & Biography Card */}
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 2.5, md: 4 },
          borderRadius: 3,
          bgcolor: 'background.paper',
          borderColor: 'divider',
          mb: 4,
        }}
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 2.5, md: 4 }} alignItems={{ sm: 'flex-start' }}>
          <Avatar
            src={avatarSrc}
            alt={actor.name}
            sx={{
              width: { xs: 104, md: 136 },
              height: { xs: 104, md: 136 },
              border: '3px solid',
              borderColor: 'secondary.main',
              boxShadow: 4,
              flexShrink: 0,
            }}
          >
            {actor.name.charAt(0)}
          </Avatar>

          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
              <Chip
                icon={<RecordVoiceOverIcon sx={{ fontSize: '15px !important' }} />}
                label={actor.shortBio || 'Voice Actor & Performer'}
                color="secondary"
                size="small"
                sx={{ fontWeight: 800, maxWidth: '100%' }}
              />
              <Chip
                icon={<SportsEsportsIcon sx={{ fontSize: '15px !important' }} />}
                label={`${credits.length} Credited Title${credits.length === 1 ? '' : 's'}`}
                color="primary"
                variant="outlined"
                size="small"
                sx={{ fontWeight: 800 }}
              />
            </Stack>

            <Typography variant="h3" component="h1" sx={{ fontWeight: 900, mb: 1.5 }}>
              {actor.name}
            </Typography>

            <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.75 }}>
              Biography
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', lineHeight: 1.75, mb: 2 }}>
              {actor.biography ||
                `${actor.name} is a credited voice and performance capture artist featured across PC gaming releases tracked on GamerBase.`}
            </Typography>

            {actor.notableWorks && (
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                <strong>Notable Works:</strong> {actor.notableWorks}
              </Typography>
            )}

            {actor.wikipediaUrl && (
              <Button
                component="a"
                href={actor.wikipediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="small"
                variant="outlined"
                endIcon={<OpenInNewIcon fontSize="small" />}
                sx={{ fontWeight: 700, textTransform: 'none' }}
              >
                Read Full Article on Wikipedia
              </Button>
            )}
          </Box>
        </Stack>
      </Paper>

      {/* Credited Games & Characters */}
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 2.5, md: 3.5 },
          borderRadius: 3,
          bgcolor: 'background.paper',
          borderColor: 'divider',
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2.5 }}>
          <SportsEsportsIcon color="primary" />
          <Box>
            <Typography variant="h5" component="h2" sx={{ fontWeight: 900 }}>
              Video Game Voice Credits
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Characters voiced by {actor.name} across GamerBase&apos;s PC gaming catalog.
            </Typography>
          </Box>
        </Stack>

        <Divider sx={{ mb: 3 }} />

        {credits.length > 0 ? (
          <Grid container spacing={2.5}>
            {credits.map((credit) => {
              const year = credit.releaseDate ? String(credit.releaseDate).slice(0, 4) : null;
              const coverSrc = getSafeGameCover(credit.coverUrl, credit.gameTitle);

              return (
                <Grid item xs={12} sm={6} md={4} key={`${credit.gameSlug}-${credit.characterName}`}>
                  <Paper
                    component={Link}
                    href={`/games/${credit.gameSlug}/`}
                    variant="outlined"
                    sx={{
                      display: 'flex',
                      gap: 2,
                      p: 2,
                      height: '100%',
                      borderRadius: 2.5,
                      bgcolor: 'background.neutral',
                      textDecoration: 'none',
                      color: 'inherit',
                      transition: 'all 0.2s',
                      '&:hover': {
                        borderColor: 'primary.main',
                        transform: 'translateY(-2px)',
                        boxShadow: 4,
                      },
                    }}
                  >
                    <Box
                      component="img"
                      src={coverSrc}
                      alt={credit.gameTitle}
                      sx={{
                        width: 68,
                        height: 92,
                        borderRadius: 1.5,
                        objectFit: 'cover',
                        flexShrink: 0,
                        bgcolor: 'background.paper',
                      }}
                    />
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <Chip
                        label={credit.roleType || 'Cast Member'}
                        size="small"
                        color="secondary"
                        sx={{ height: 20, fontSize: '0.65rem', fontWeight: 800, mb: 0.75 }}
                      />
                      <Typography variant="subtitle1" sx={{ fontWeight: 900, lineHeight: 1.25 }}>
                        {credit.characterName}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 700, mt: 0.25 }}>
                        {credit.gameTitle}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
                        {[year, credit.genre].filter(Boolean).join(' • ') || 'View Game Benchmarks & DRM'}
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        ) : (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography variant="body1" sx={{ color: 'text.secondary', mb: 2 }}>
              No linked game credits indexed for {actor.name} yet.
            </Typography>
            <Button component={Link} href="/games/" variant="contained" color="primary" sx={{ fontWeight: 800 }}>
              Browse PC Games Catalog
            </Button>
          </Box>
        )}
      </Paper>
    </Container>
  );
}
