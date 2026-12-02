'use client';

import { useState } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';
import Chip from '@mui/material/Chip';

import { MainLayout } from 'src/layouts/main';
import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

const GAMERBASE_FAQS = [
  {
    category: 'Compatibility Engine',
    question: 'How does the "Can I Run It?" tool estimate FPS and compatibility?',
    answer:
      'GamerBase compares your selected CPU, GPU, and system RAM against each game’s minimum and recommended hardware tiers. Our engine combines calibrated architecture ratings with real-world community benchmark runs to estimate 1080p, 1440p, and 4K performance as well as potential CPU/GPU bottlenecks.',
  },
  {
    category: 'Compatibility Engine',
    question: 'How does the 1-Click WebGL Hardware Probe work?',
    answer:
      'When you click "Auto-Detect Hardware", your browser reads the WebGL GPU renderer string, CPU thread count, and reported RAM and matches them against our CPU and GPU database so you do not have to enter specs manually.',
  },
  {
    category: 'Benchmarks & Rep',
    question: 'How are crowdsourced FPS benchmarks verified?',
    answer:
      'Submitted runs include Average FPS, 1% Low, and 0.1% Low frame-pacing metrics alongside resolution, graphics preset, and upscaling (DLSS/FSR/XeSS) settings. Runs are cross-checked against hardware tier envelopes and certified by moderators, awarding +25 Contributor Rep.',
  },
  {
    category: 'DRM & Anti-Cheat',
    question: 'How does GamerBase verify DRM & anti-cheat compatibility reports?',
    answer:
      'Every DRM submission requires a verifiable public reference URL (such as a SteamDB depot update, store page disclosure, or official publisher patch note removing Denuvo). Reports stay in peer review until confirmed by community consensus (+3 score) or moderator audit (+50 Rep).',
  },
  {
    category: 'Calculators',
    question: 'How is PSU wattage recommended in the Hardware Calculators suite?',
    answer:
      'Our PSU calculator sums your CPU and GPU thermal design power (TDP), adds motherboard, RAM, NVMe/SATA storage, and cooling overhead, and applies a 25–30% transient spike headroom buffer recommended for modern PCIe 5.0 / ATX 3.0 graphics cards.',
  },
  {
    category: 'Community',
    question: 'How do I earn Reputation and advance my Contributor Rank?',
    answer:
      'You earn Contributor Karma by publishing helpful optimization guides (+5 Rep per upvote), having your reply marked as a Verified Solution (+15 Rep), submitting verified FPS benchmarks (+25 Rep), and submitting or auditing verified DRM status updates (+50 Rep / +5 Rep).',
  },
];

export default function FaqsPage() {
  const [search, setSearch] = useState('');

  const filtered = GAMERBASE_FAQS.filter(
    (item) =>
      !search ||
      item.question.toLowerCase().includes(search.toLowerCase()) ||
      item.answer.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <MainLayout>
      <Box sx={{ py: { xs: 8, md: 12 } }}>
        <Container maxWidth="md">
          <Stack spacing={2} alignItems="center" textAlign="center" sx={{ mb: 6 }}>
            <Chip label="KNOWLEDGE BASE" color="primary" size="small" sx={{ fontWeight: 900 }} />
            <Typography variant="h2" component="h1" sx={{ fontWeight: 900 }}>
              Frequently Asked Questions
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 620 }}>
              Learn how GamerBase checks hardware compatibility, verifies FPS benchmarks, and tracks DRM status.
            </Typography>

            <TextField
              fullWidth
              placeholder="Search compatibility, benchmarks, DRM verification, karma..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
               sx={{ maxWidth: 520, mt: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="solar:magnifer-linear" sx={{ color: 'text.disabled' }} />
                  </InputAdornment>
                ),
              }}
            />
          </Stack>

          <Stack spacing={2}>
            {filtered.map((faq, idx) => (
              <Accordion
                key={faq.question}
                defaultExpanded={idx === 0}
                sx={{
                  borderRadius: '12px !important',
                  border: '1px solid',
                  borderColor: 'divider',
                  '&:before': { display: 'none' },
                }}
              >
                <AccordionSummary expandIcon={<Iconify icon="solar:alt-arrow-down-bold" />}>
                  <Stack direction="row" spacing={1.5} alignItems="center">
                    <Chip label={faq.category} size="small" variant="outlined" sx={{ fontWeight: 800, fontSize: 10 }} />
                    <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                      {faq.question}
                    </Typography>
                  </Stack>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.7 }}>
                    {faq.answer}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Stack>
        </Container>
      </Box>
    </MainLayout>
  );
}
