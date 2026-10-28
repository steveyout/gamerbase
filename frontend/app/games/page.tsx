import Link from 'next/link';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Stack from '@mui/material/Stack';
import Chip from '@mui/material/Chip';
import Rating from '@mui/material/Rating';
import Button from '@mui/material/Button';
import SpeedIcon from '@mui/icons-material/Speed';
import { MainLayout } from 'src/layouts/main';
import { AdSlot } from 'src/components/monetization/ad-slot';
import { HardwareProbeBar } from 'src/components/hardware/hardware-probe-bar';
import { IgdbSearchDrawer } from 'src/components/games/igdb-search-drawer';
import { BreadcrumbJsonLd } from 'src/components/seo/schema-markup';

export const revalidate = 3600; // ISR: 1 hour

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';

async function getGames() {
  try {
    const res = await fetch(`${API_URL}/games?limit=24`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    return data.data || data;
  } catch (error) {
    console.error('Failed to load games catalog:', error);
    return [];
  }
}

export const metadata = {
  title: 'PC Game Database & System Requirements Catalog',
  description:
    'Browse complete PC game database with official minimum and recommended system requirements, crowdsourced FPS benchmarks, and hardware compatibility checks.',
  alternates: {
    canonical: '/games',
  },
  openGraph: {
    title: 'PC Game Database & System Requirements Catalog | GamerBase',
    description:
      'Search thousands of PC games with official developer specs, Metacritic scores, and instant hardware clearance tests.',
    url: 'https://gamerbase.gg/games',
    images: ['/assets/gamerbase-app-icon.jpg'],
  },
};

export default async function GamesCatalogPage() {
  const games = await getGames();

  return (
    <MainLayout>
      <BreadcrumbJsonLd
        items={[
          { name: 'Home', url: 'https://gamerbase.gg' },
          { name: 'Games', url: 'https://gamerbase.gg/games' },
        ]}
      />

      <Box sx={{ bgcolor: 'background.neutral', py: { xs: 4, md: 6 } }}>
        <Container maxWidth="lg">
          <Typography variant="h3" component="h1" sx={{ fontWeight: 900, mb: 1 }}>
            Video Game Intelligence Database
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 700 }}>
            Comprehensive PC game specifications, verified developer hardware requirements, and real-time hardware compatibility testing.
          </Typography>

          <HardwareProbeBar />
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <AdSlot placement="leaderboard_top" slotId="games_catalog_top" />

        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={2}
          sx={{ mb: 3 }}
        >
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              Popular PC Games
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Showing {games.length} titles in local database
            </Typography>
          </Box>

          {/* IGDB Live Catalog Search & Instant 1-Click Sync */}
          <IgdbSearchDrawer />
        </Stack>

        <Grid container spacing={3}>
          {games.map((game: any) => {
            const numericRating = Number(game.userRating || 0);

            return (
              <Grid item xs={12} sm={6} md={4} lg={3} key={game.id}>
                <Card
                  variant="outlined"
                  sx={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    borderRadius: 2,
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: 6,
                    },
                  }}
                >
                  <CardMedia
                    component="img"
                    height="260"
                    image={game.coverUrl || '/assets/placeholder-cover.jpg'}
                    alt={game.title}
                    sx={{ objectFit: 'cover' }}
                  />

                  <CardContent sx={{ flexGrow: 1, p: 2, display: 'flex', flexDirection: 'column' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                      <Chip label={game.genre || 'Action'} size="small" sx={{ fontSize: 10, height: 20, fontWeight: 700 }} />
                      {game.metacriticScore && (
                        <Chip
                          label={`Meta ${Math.round(Number(game.metacriticScore) * 10)}`}
                          size="small"
                          color={Number(game.metacriticScore) >= 8 ? 'success' : 'warning'}
                          sx={{ fontSize: 10, height: 20, fontWeight: 800 }}
                        />
                      )}
                    </Stack>

                    <Typography variant="subtitle1" sx={{ fontWeight: 800, mb: 0.5, lineHeight: 1.3 }} noWrap title={game.title}>
                      {game.title}
                    </Typography>

                    <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                      <Rating value={numericRating / 2} precision={0.1} size="small" readOnly sx={{ color: '#FBBF24' }} />
                      <Typography variant="caption" sx={{ fontWeight: 700 }}>
                        {numericRating.toFixed(1)}
                      </Typography>
                    </Stack>

                    <Box sx={{ mt: 'auto', pt: 1 }}>
                      <Link href={`/games/${game.slug}`} style={{ textDecoration: 'none', display: 'block', width: '100%' }}>
                        <Button
                          component="span"
                          fullWidth
                          variant="contained"
                          size="small"
                          startIcon={<SpeedIcon />}
                          sx={{ textTransform: 'none', fontWeight: 700 }}
                        >
                          Can I Run It?
                        </Button>
                      </Link>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        <AdSlot placement="in_content" slotId="games_catalog_bottom" />
      </Container>
    </MainLayout>
  );
}
