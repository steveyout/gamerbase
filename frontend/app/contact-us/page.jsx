'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Grid from '@mui/material/Unstable_Grid2';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';

import { MainLayout } from 'src/layouts/main';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const INQUIRY_TOPICS = [
  { value: 'hardware_db', label: 'Missing CPU / GPU Hardware Request' },
  { value: 'game_sync', label: 'Game Catalog / System Requirements Correction' },
  { value: 'benchmark_audit', label: 'Benchmark Verification & Telemetry Appeal' },
  { value: 'drm_tracker', label: 'DRM / Crack Status Verification Inquiry' },
  { value: 'general', label: 'General Platform Feedback & Support' },
];

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('hardware_db');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <MainLayout>
      <Box sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={5} alignItems="flex-start">
            <Grid xs={12} md={5}>
              <Chip
                label="SUPPORT & HARDWARE DESK"
                color="primary"
                size="small"
                sx={{ fontWeight: 900, mb: 2 }}
              />
              <Typography variant="h3" sx={{ fontWeight: 900, mb: 2 }}>
                Contact GamerBase Lab
              </Typography>
              <Typography variant="body1" sx={{ color: 'text.secondary', mb: 4, lineHeight: 1.7 }}>
                Need a newly released GPU or CPU added to the synthetic tier database, spotted an inaccurate system requirement, or have a question about benchmark verification? Reach out directly to our engineering and moderation team.
              </Typography>

              <Stack spacing={2.5}>
                <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Iconify icon="solar:letter-bold-duotone" width={28} sx={{ color: 'primary.main' }} />
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        Direct Support Email
                      </Typography>
                      <Link
                        href="mailto:support@gamerbase.co"
                        variant="body2"
                        sx={{ color: 'primary.main', fontWeight: 700 }}
                      >
                        support@gamerbase.co
                      </Link>
                    </Box>
                  </Stack>
                </Card>

                <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <Iconify icon="solar:shield-check-bold-duotone" width={28} sx={{ color: 'success.main' }} />
                    <Box>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        Telemetry & Moderation SLA
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        Hardware additions & DRM reports reviewed within 24 hours
                      </Typography>
                    </Box>
                  </Stack>
                </Card>
              </Stack>
            </Grid>

            <Grid xs={12} md={7}>
              <Card sx={{ p: { xs: 3, md: 4 }, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                <Typography variant="h5" sx={{ fontWeight: 900, mb: 3 }}>
                  Submit a Support or Hardware Request
                </Typography>

                {submitted && (
                  <Alert severity="success" sx={{ mb: 3 }} onClose={() => setSubmitted(false)}>
                    Your dispatch has been logged with the GamerBase moderation team. We will respond via email shortly.
                  </Alert>
                )}

                <Box component="form" onSubmit={handleSubmit}>
                  <Stack spacing={2.5}>
                    <TextField
                      label="Your Name or Handle"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      fullWidth
                    />
                    <TextField
                      label="Email Address"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      fullWidth
                    />
                    <TextField
                      select
                      label="Inquiry Category"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      fullWidth
                    >
                      {INQUIRY_TOPICS.map((item) => (
                        <MenuItem key={item.value} value={item.value}>
                          {item.label}
                        </MenuItem>
                      ))}
                    </TextField>
                    <TextField
                      label="Technical Details / Message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      multiline
                      rows={4}
                      placeholder="Include exact CPU/GPU model numbers, game title, or benchmark run ID if applicable..."
                      required
                      fullWidth
                    />
                    <Button
                      type="submit"
                      variant="contained"
                      size="large"
                      startIcon={<Iconify icon="solar:plain-bold" />}
                      sx={{ fontWeight: 800 }}
                    >
                      Send Dispatch
                    </Button>
                  </Stack>
                </Box>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </MainLayout>
  );
}
