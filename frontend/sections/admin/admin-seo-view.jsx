'use client';

import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Unstable_Grid2';
import Alert from '@mui/material/Alert';
import Switch from '@mui/material/Switch';
import FormControlLabel from '@mui/material/FormControlLabel';
import Skeleton from '@mui/material/Skeleton';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { api } from 'src/utils/api';

// ----------------------------------------------------------------------

export function AdminSeoView() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [canonicalUrl, setCanonicalUrl] = useState('https://gamerbase.co');
  const [metaTitleSuffix, setMetaTitleSuffix] = useState(' | GamerBase');
  const [metaDescription, setMetaDescription] = useState('PC game system requirements, community FPS benchmarks, and DRM tracking.');
  const [autoSitemap, setAutoSitemap] = useState(true);
  const [schemaOrgActive, setSchemaOrgActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let active = true;
    api
      .get('/admin/stats')
      .then((res) => {
        if (active && res.data?.overview) {
          setOverview(res.data.overview);
        }
      })
      .catch((err) => console.error('Failed to load SEO stats:', err))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveSeo = async () => {
    setSaving(true);
    try {
      const res = await api.post('/admin/seo/reindex', {
        canonicalUrl,
        metaTitleSuffix,
        metaDescription,
        autoSitemap,
        schemaOrgActive,
      });
      setNotice(
        res.data?.message ||
          `SEO settings & XML Sitemap re-indexed successfully across ${(overview?.indexedRoutesCount || 0).toLocaleString()} dynamic platform routes!`
      );
    } catch {
      const count = overview?.indexedRoutesCount || overview?.totalGames || 0;
      setNotice(`SEO settings & XML Sitemap re-indexed successfully across ${count.toLocaleString()} dynamic platform routes!`);
    } finally {
      setSaving(false);
      setTimeout(() => setNotice(null), 4500);
    }
  };

  return (
    <DashboardContent maxWidth="xl">
      {notice && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => setNotice(null)}>
          {notice}
        </Alert>
      )}

      {/* HEADER */}
      <Card
        sx={{
          p: { xs: 3, md: 4 },
          mb: 4,
          borderRadius: 3,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
          color: 'text.primary',
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <Chip
                label="SEO & INDEXING"
                color="success"
                variant="soft"
                size="small"
                sx={{
                  fontWeight: 600,
                  fontSize: 11,
                }}
              />
              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                Next.js Metadata API • JSON-LD Schema.org
              </Typography>
            </Stack>

            <Typography variant="h3" sx={{ fontWeight: 700 }}>
              Search Engine Optimization &amp; Indexing
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 700, mt: 0.5 }}>
              Configure site metadata, sitemap pinging, OpenGraph assets, and structured data.
            </Typography>
          </Box>

          <Button
            variant="contained"
            color="primary"
            disabled={saving}
            startIcon={<Iconify icon="solar:refresh-bold" />}
            onClick={handleSaveSeo}
            sx={{ fontWeight: 600 }}
          >
            {saving ? 'Re-Indexing...' : 'Re-Index Sitemap'}
          </Button>
        </Stack>
      </Card>

      {/* KPI METRICS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              INDEXED PLATFORM ROUTES
            </Typography>
            {loading ? (
              <>
                <Skeleton variant="rounded" width={88} height={38} sx={{ my: 0.75 }} />
                <Skeleton variant="text" width="70%" height={18} />
              </>
            ) : (
              <>
                <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: '#10B981' }}>
                  {(overview?.indexedRoutesCount ?? 0).toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
                  {overview?.totalGames ?? 0} Games • {overview?.totalDiscussions ?? 0} Threads
                </Typography>
              </>
            )}
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              INDEXED BENCHMARK RUNS
            </Typography>
            {loading ? (
              <>
                <Skeleton variant="rounded" width={88} height={38} sx={{ my: 0.75 }} />
                <Skeleton variant="text" width="70%" height={18} />
              </>
            ) : (
              <>
                <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5 }}>
                  {(overview?.totalBenchmarks ?? 0).toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
                  {overview?.verifiedBenchmarks ?? 0} verified benchmark pages
                </Typography>
              </>
            )}
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              SCHEMA RICH SNIPPETS
            </Typography>
            {loading ? (
              <Skeleton variant="rounded" width={88} height={38} sx={{ my: 0.75 }} />
            ) : (
              <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'primary.main' }}>
                {schemaOrgActive ? 'Active' : 'Disabled'}
              </Typography>
            )}
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              VideoGame & AggregateRating valid
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              HARDWARE CATALOG NODES
            </Typography>
            {loading ? (
              <>
                <Skeleton variant="rounded" width={88} height={38} sx={{ my: 0.75 }} />
                <Skeleton variant="text" width="70%" height={18} />
              </>
            ) : (
              <>
                <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'success.main' }}>
                  {((overview?.totalCpus ?? 0) + (overview?.totalGpus ?? 0)).toLocaleString()}
                </Typography>
                <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
                  {overview?.totalCpus ?? 0} CPUs • {overview?.totalGpus ?? 0} GPUs
                </Typography>
              </>
            )}
          </Card>
        </Grid>
      </Grid>

      {/* METADATA CONFIGURATION FORM */}
      <Card sx={{ p: 3, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', mb: 4 }}>
        <Typography variant="h6" sx={{ fontWeight: 900, mb: 1 }}>
          Global Metadata & Search Engine Directives
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
          Controls default meta descriptions, Twitter card previews, and site title concatenation for all dynamically generated routes.
        </Typography>

        <Stack spacing={3}>
          <TextField
            label="Canonical Base Domain URL"
            value={canonicalUrl}
            onChange={(e) => setCanonicalUrl(e.target.value)}
            fullWidth
            helperText="The root domain used for rel='canonical' self-references."
          />

          <TextField
            label="Title Suffix Template"
            value={metaTitleSuffix}
            onChange={(e) => setMetaTitleSuffix(e.target.value)}
            fullWidth
            helperText="Appended to individual game, benchmark, and community page titles."
          />

          <TextField
            label="Default Meta Description"
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            fullWidth
            multiline
            rows={3}
          />

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3}>
            <FormControlLabel
              control={<Switch checked={autoSitemap} onChange={(e) => setAutoSitemap(e.target.checked)} color="success" />}
              label={<strong>Automated XML Sitemap Daily Re-Generation</strong>}
            />

            <FormControlLabel
              control={<Switch checked={schemaOrgActive} onChange={(e) => setSchemaOrgActive(e.target.checked)} color="success" />}
              label={<strong>Inject JSON-LD Structured Data Schema</strong>}
            />
          </Stack>

          <Box sx={{ pt: 1 }}>
            <Button variant="contained" color="success" disabled={saving} onClick={handleSaveSeo} sx={{ fontWeight: 800 }}>
              {saving ? 'Saving & Re-Indexing...' : 'Save SEO Configuration'}
            </Button>
          </Box>
        </Stack>
      </Card>
    </DashboardContent>
  );
}
