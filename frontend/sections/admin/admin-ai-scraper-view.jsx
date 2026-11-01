'use client';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import Alert from '@mui/material/Alert';
import Switch from '@mui/material/Switch';
import Button from '@mui/material/Button';
import Select from '@mui/material/Select';
import Dialog from '@mui/material/Dialog';
import Divider from '@mui/material/Divider';
import Tooltip from '@mui/material/Tooltip';
import MenuItem from '@mui/material/MenuItem';
import TableRow from '@mui/material/TableRow';
import Snackbar from '@mui/material/Snackbar';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import InputLabel from '@mui/material/InputLabel';
import IconButton from '@mui/material/IconButton';
import FormControl from '@mui/material/FormControl';
import DialogTitle from '@mui/material/DialogTitle';
import { alpha, useTheme } from '@mui/material/styles';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TableContainer from '@mui/material/TableContainer';
import TablePagination from '@mui/material/TablePagination';
import FormControlLabel from '@mui/material/FormControlLabel';
import CircularProgress from '@mui/material/CircularProgress';

import axiosInstance from 'src/utils/axios';

import { DashboardContent } from 'src/layouts/dashboard';

import { Iconify, GamerBaseIconSolid } from 'src/components/iconify';

// ----------------------------------------------------------------------

const TARGET_TYPES = [
  {
    value: 'community_post',
    label: 'Community Discussion Thread (+ AI Replies)',
    icon: 'solar:chat-round-dots-bold',
  },
  {
    value: 'voice_cast_and_trailers',
    label: 'Voice Characters & 4K Trailers Intel',
    icon: 'solar:videocamera-record-bold',
  },
  {
    value: 'game',
    label: 'Game Catalog Entry (+ Min/Rec PC Specs)',
    icon: 'solar:gamepad-bold',
  },
  {
    value: 'crack_status',
    label: 'DRM & Crack Status Tracker Record',
    icon: 'solar:shield-keyhole-bold',
  },
  {
    value: 'benchmark',
    label: 'Verified Crowdsourced Rig Benchmark',
    icon: 'solar:chart-square-bold',
  },
];

const AI_PERSONAS = [
  {
    value: 'friendly_gamer',
    label: 'Friendly Community Gamer (Casual, Welcoming, First-Person UGC)',
  },
  {
    value: 'rig_benchmarker',
    label: 'PC Rig & FPS Benchmarker (1% Lows, VRAM, Frame-Time Focus)',
  },
  {
    value: 'stutter_fixer',
    label: 'Optimization & Stutter Fixer (Practical Settings & Engine Tweaks)',
  },
  {
    value: 'drm_watcher',
    label: 'DRM & Preservation Analyst (Clean Anti-Tamper & Scene Intel)',
  },
];

const QUICK_SAMPLE_SOURCES = [
  {
    label: 'IsItCracked.com Live Crack Tracker',
    url: 'https://isitcracked.com/',
    gameTitleHint: 'PC Games Crack Tracker',
    persona: 'drm_watcher',
    targetType: 'crack_status',
    rawInputText:
      'Title: IsItCracked.com - Video Game DRM & Crack Status Tracker\nSilent Hill 2 | Status: Cracked | Scene Group: RUNE | DRM: Steam DRM\nBlack Myth: Wukong | Status: Uncracked | Scene Group: None | DRM: Denuvo Anti-Tamper\nDragon Age: The Veilguard | Status: DRM Free | Scene Group: DRM-Free | DRM: EA App / Clean\nGod of War Ragnarok | Status: Cracked | Scene Group: FLT | DRM: PlayStation PC SDK\nWarhammer 40,000: Space Marine 2 | Status: Cracked | Scene Group: RUNE | DRM: Epic Online Services',
  },
  {
    label: 'Cyberpunk 2077 Voice Cast (Idris Elba & Keanu Reeves)',
    url: 'https://www.imdb.com/title/tt3810192/fullcredits',
    gameTitleHint: 'Cyberpunk 2077',
    persona: 'friendly_gamer',
    targetType: 'voice_cast_and_trailers',
    rawInputText:
      'Solomon Reed played by Idris Elba (FIA sleeper agent). Johnny Silverhand voiced and motion-captured by Keanu Reeves. Official Phantom Liberty 4K Trailer.',
  },
  {
    label: 'Grand Theft Auto VI Crack & DRM Status',
    url: 'https://gamestatus.info/grand-theft-auto-vi',
    gameTitleHint: 'Grand Theft Auto VI',
    persona: 'drm_watcher',
    targetType: 'crack_status',
    rawInputText:
      'Grand Theft Auto VI planned release 2025/2026. Custom Rockstar Games Launcher DRM with Denuvo/Arxan anti-tamper. Status: Uncracked.',
  },
  {
    label: 'Cyberpunk 2077 Path Tracing & DLSS 3.5 Notes',
    url: 'https://store.steampowered.com/app/1091500/Cyberpunk_2077/',
    gameTitleHint: 'Cyberpunk 2077',
    persona: 'rig_benchmarker',
    targetType: 'benchmark',
    rawInputText:
      'Cyberpunk 2077 Patch 2.2 improves Ray Reconstruction stability on RTX 4070 Super and RX 7800 XT GPUs. At 1440p Ultra with DLSS Quality, average frame rates reach 96 FPS with 74 FPS 1% lows on Ryzen 7 7800X3D.',
  },
  {
    label: 'Black Myth: Wukong Shader Stutter & UE5 Tweaks',
    url: 'https://store.steampowered.com/app/2358720/Black_Myth_Wukong/',
    gameTitleHint: 'Black Myth: Wukong',
    persona: 'stutter_fixer',
    targetType: 'community_post',
    rawInputText:
      'Black Myth: Wukong runs on Unreal Engine 5. Lowering Shadow Quality and Global Illumination from Cinematic to High boosts FPS by 28% on 8GB and 12GB VRAM cards like RTX 3060 Ti and RTX 4060 while keeping visual fidelity sharp.',
  },
];

const CRON_PRESETS = [
  { label: 'Every Hour (High frequency updates)', value: '0 * * * *' },
  { label: 'Every 6 Hours (Balanced pipeline)', value: '0 */6 * * *' },
  { label: 'Daily at Midnight (00:00 UTC)', value: '0 0 * * *' },
  { label: 'Every 3 Days (Catalog refresh)', value: '0 0 */3 * *' },
  { label: 'Weekly (Every Sunday 00:00)', value: '0 0 * * 0' },
];

export function AdminAiScraperView({ embedded = false }) {
  const theme = useTheme();

  // Scraper Input Controls
  const [sourceUrl, setSourceUrl] = useState('');
  const [rawInputText, setRawInputText] = useState('');
  const [targetType, setTargetType] = useState('community_post');
  const [aiPersona, setAiPersona] = useState('friendly_gamer');
  const [boardSlug, setBoardSlug] = useState('general');
  const [gameTitleHint, setGameTitleHint] = useState('');
  const [customInstructions, setCustomInstructions] = useState(
    'Rewrite the scraped info into a warm, friendly, first-person community post that sounds 100% user-generated and invites other gamers to share their PC specs and FPS.'
  );
  const [includeSimulatedReplies, setIncludeSimulatedReplies] = useState(true);
  const [autoPublish, setAutoPublish] = useState(false);

  // Preview & Editable AI Output
  const [scraping, setScraping] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [currentJobId, setCurrentJobId] = useState(null);
  const [rawExtracted, setRawExtracted] = useState(null);
  const [editableRewrite, setEditableRewrite] = useState(null);

  // History & Boards
  const [jobs, setJobs] = useState([]);
  const [boards, setBoards] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [jobsPage, setJobsPage] = useState(0);
  const [jobsRowsPerPage, setJobsRowsPerPage] = useState(10);

  // Cron Feeds State
  const [cronFeeds, setCronFeeds] = useState([]);
  const [loadingFeeds, setLoadingFeeds] = useState(true);
  const [runningFeedId, setRunningFeedId] = useState(null);
  const [runningCorePipeline, setRunningCorePipeline] = useState(null);
  const [cronDialogOpen, setCronDialogOpen] = useState(false);
  const [editingFeedId, setEditingFeedId] = useState(null);
  const [editingJob, setEditingJob] = useState(null);
  const [jobEditDialogOpen, setJobEditDialogOpen] = useState(false);
  const [newFeed, setNewFeed] = useState({
    name: '',
    targetType: 'crack_status',
    cronExpression: '0 */6 * * *',
    sourceUrl: '',
    gameTitleHint: '',
    aiPersona: 'drm_watcher',
    boardSlug: 'general',
    isActive: true,
  });

  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  const fetchHistory = useCallback(async () => {
    setLoadingJobs(true);
    try {
      const res = await axiosInstance.get('/api/v1/admin/ai-scraper/jobs');
      setJobs(res.data?.data || []);
      if (res.data?.boards?.length) {
        setBoards(res.data.boards);
      }
    } catch {
      // Non-fatal
    } finally {
      setLoadingJobs(false);
    }
  }, []);

  const fetchCronFeeds = useCallback(async () => {
    setLoadingFeeds(true);
    try {
      const res = await axiosInstance.get('/api/v1/admin/ai-scraper/cron-feeds');
      setCronFeeds(res.data?.feeds || res.data?.data || []);
    } catch {
      // Non-fatal
    } finally {
      setLoadingFeeds(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
    fetchCronFeeds();
  }, [fetchHistory, fetchCronFeeds]);

  const handleApplySample = (sample) => {
    setSourceUrl(sample.url);
    setGameTitleHint(sample.gameTitleHint);
    setAiPersona(sample.persona);
    setRawInputText(sample.rawInputText);
    if (sample.targetType) {
      setTargetType(sample.targetType);
    }
  };

  const handleRunScrapeAndRewrite = async () => {
    if (!sourceUrl.trim() && !rawInputText.trim()) {
      setToast({
        open: true,
        message: 'Enter a URL to scrape or paste article/patch notes text first.',
        severity: 'warning',
      });
      return;
    }

    setScraping(true);
    try {
      const res = await axiosInstance.post('/api/v1/admin/ai-scraper/preview', {
        sourceUrl,
        rawInputText,
        targetType,
        aiPersona,
        boardSlug,
        gameTitleHint,
        customInstructions,
        includeSimulatedReplies,
        autoPublish,
      });

      const preview = res.data?.preview;
      const job = res.data?.job;
      if (job?.id) setCurrentJobId(job.id);
      if (preview?.rawExtracted) setRawExtracted(preview.rawExtracted);
      if (preview?.aiRewritten) {
        setEditableRewrite({
          ...preview.aiRewritten,
          boardSlug: preview.aiRewritten.boardSlug || boardSlug,
        });
      }

      setToast({
        open: true,
        message:
          res.data?.message ||
          'Scraped content altered and rewritten into friendly user-generated content!',
        severity: 'success',
      });

      fetchHistory();
    } catch (err) {
      setToast({
        open: true,
        message: err?.error || err?.message || 'Failed to scrape and rewrite URL',
        severity: 'error',
      });
    } finally {
      setScraping(false);
    }
  };

  const handlePublishRewrite = async () => {
    if (!editableRewrite) return;

    setPublishing(true);
    try {
      const res = await axiosInstance.post('/api/v1/admin/ai-scraper/publish', {
        jobId: currentJobId,
        sourceUrl: sourceUrl || 'https://gamerbase.co/ai-import',
        targetType,
        aiPersona,
        rawExtracted,
        aiRewritten: editableRewrite,
      });

      setToast({
        open: true,
        message: res.data?.message || 'Published AI-rewritten content to GamerBase!',
        severity: 'success',
      });

      fetchHistory();
    } catch (err) {
      setToast({
        open: true,
        message: err?.error || err?.message || 'Failed to publish scraped content',
        severity: 'error',
      });
    } finally {
      setPublishing(false);
    }
  };

  const handleDeleteJob = async (jobId) => {
    try {
      await axiosInstance.delete(`/api/v1/admin/ai-scraper/jobs/${jobId}`);
      setToast({ open: true, message: 'Scrape history item removed', severity: 'info' });
      fetchHistory();
    } catch {
      // Ignore
    }
  };

  // Cron Feeds Handlers

  const handleRunCorePipeline = async (pipeline) => {
    setRunningCorePipeline(pipeline);
    try {
      const res = await axiosInstance.post('/api/v1/admin/ai-scraper/run-core-pipeline', { pipeline });
      setToast({
        open: true,
        message: res.data?.message || `Successfully executed ${pipeline.toUpperCase()} pipeline!`,
        severity: 'success',
      });
      fetchCronFeeds();
      fetchHistory();
    } catch (err) {
      setToast({
        open: true,
        message: err?.response?.data?.error || err?.message || `Failed to run ${pipeline} pipeline`,
        severity: 'error',
      });
    } finally {
      setRunningCorePipeline(null);
    }
  };

  const handleToggleFeed = async (feedId) => {
    try {
      const res = await axiosInstance.patch(`/api/v1/admin/ai-scraper/cron-feeds/${feedId}/toggle`);
      setToast({
        open: true,
        message: res.data?.message || 'Feed status updated',
        severity: 'success',
      });
      fetchCronFeeds();
    } catch (err) {
      setToast({
        open: true,
        message: err?.message || 'Failed to toggle feed',
        severity: 'error',
      });
    }
  };

  const handleRunFeedNow = async (feedId) => {
    setRunningFeedId(feedId);
    try {
      const res = await axiosInstance.post(`/api/v1/admin/ai-scraper/cron-feeds/${feedId}/run`);
      setToast({
        open: true,
        message: res.data?.message || 'Feed scraping job executed successfully!',
        severity: 'success',
      });
      fetchCronFeeds();
      fetchHistory();
    } catch (err) {
      setToast({
        open: true,
        message: err?.message || 'Failed to run cron feed',
        severity: 'error',
      });
    } finally {
      setRunningFeedId(null);
    }
  };

  const handleDeleteFeed = async (feedId) => {
    try {
      await axiosInstance.delete(`/api/v1/admin/ai-scraper/cron-feeds/${feedId}`);
      setToast({ open: true, message: 'Cron feed removed', severity: 'info' });
      fetchCronFeeds();
    } catch (err) {
      setToast({ open: true, message: err?.message || 'Failed to delete feed', severity: 'error' });
    }
  };

  const handleOpenEditFeed = (feed) => {
    setNewFeed({
      id: feed.id,
      name: feed.name || '',
      targetType: feed.targetType || 'crack_status',
      cronExpression: feed.cronExpression || '0 */6 * * *',
      sourceUrl: feed.sourceUrl || '',
      gameTitleHint: feed.gameTitleHint || '',
      aiPersona: feed.aiPersona || 'drm_watcher',
      boardSlug: feed.boardSlug || 'general',
      customInstructions: feed.customInstructions || '',
      isActive: feed.isActive !== undefined ? Boolean(feed.isActive) : true,
      autoPublish: feed.autoPublish !== undefined ? Boolean(feed.autoPublish) : true,
    });
    setEditingFeedId(feed.id);
    setCronDialogOpen(true);
  };

  const handleCreateFeed = async () => {
    if (!newFeed.name.trim()) {
      setToast({ open: true, message: 'Please provide a feed name', severity: 'warning' });
      return;
    }
    try {
      if (editingFeedId) {
        await axiosInstance.put(`/api/v1/admin/ai-scraper/cron-feeds/${editingFeedId}`, newFeed);
        setToast({ open: true, message: 'Automated cron feed updated successfully!', severity: 'success' });
      } else {
        await axiosInstance.post('/api/v1/admin/ai-scraper/cron-feeds', newFeed);
        setToast({ open: true, message: 'Automated cron feed created!', severity: 'success' });
      }
      setCronDialogOpen(false);
      setEditingFeedId(null);
      setNewFeed({
        name: '',
        targetType: 'crack_status',
        cronExpression: '0 */6 * * *',
        sourceUrl: '',
        gameTitleHint: '',
        aiPersona: 'drm_watcher',
        boardSlug: 'general',
        customInstructions: '',
        isActive: true,
        autoPublish: true,
      });
      fetchCronFeeds();
    } catch (err) {
      setToast({ open: true, message: err?.message || 'Failed to save feed', severity: 'error' });
    }
  };

  const handleOpenEditJob = (job) => {
    setEditingJob({
      id: job.id,
      sourceUrl: job.sourceUrl || '',
      targetType: job.targetType || 'community_post',
      aiPersona: job.aiPersona || 'friendly_gamer',
      status: job.status || 'preview_ready',
      title: job.aiRewritten?.title || job.aiRewritten?.postTitle || job.rawExtracted?.pageTitle || '',
      summary: job.aiRewritten?.summary || '',
      content: job.aiRewritten?.postContent || job.rawExtracted?.rawText || '',
      rawExtracted: job.rawExtracted || {},
      aiRewritten: job.aiRewritten || {},
      publishImmediately: false,
    });
    setJobEditDialogOpen(true);
  };

  const handleSaveJob = async () => {
    if (!editingJob) return;
    try {
      const updatedRewritten = {
        ...(editingJob.aiRewritten || {}),
        title: editingJob.title,
        postTitle: editingJob.title,
        summary: editingJob.summary,
        postContent: editingJob.content,
      };

      await axiosInstance.put(`/api/v1/admin/ai-scraper/jobs/${editingJob.id}`, {
        targetType: editingJob.targetType,
        aiPersona: editingJob.aiPersona,
        status: editingJob.status,
        aiRewritten: updatedRewritten,
        publishImmediately: editingJob.publishImmediately,
      });

      setToast({
        open: true,
        message: editingJob.publishImmediately
          ? 'Scrape job updated and published to live records!'
          : 'Scrape job updated successfully!',
        severity: 'success',
      });
      setJobEditDialogOpen(false);
      setEditingJob(null);
      fetchHistory();
    } catch (err) {
      setToast({ open: true, message: err?.message || 'Failed to update job', severity: 'error' });
    }
  };

  const handleLoadJobIntoStudio = (job) => {
    setCurrentJobId(job.id);
    setSourceUrl(job.sourceUrl || '');
    setTargetType(job.targetType || 'community_post');
    setAiPersona(job.aiPersona || 'friendly_gamer');
    if (job.rawExtracted) setRawExtracted(job.rawExtracted);
    if (job.aiRewritten) {
      setEditableRewrite(job.aiRewritten);
    }
    setJobEditDialogOpen(false);
    setToast({ open: true, message: `Loaded Job #${job.id} into Main Studio Editor!`, severity: 'info' });
  };

  const content = (
    <Stack spacing={3}>
      {/* Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={2}
      >
        <Box>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
            <Typography variant="h4" sx={{ fontWeight: 900 }}>
              AI Web Scraper & Scheduled Ingestion Studio
            </Typography>
            <Chip
              size="small"
              color="info"
              label="NEURAL REWRITER & CRON ACTIVE"
              sx={{ fontWeight: 900 }}
            />
          </Stack>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Scrape and extract game intel, voice cast & characters, 4K trailers, DRM/crack status, and hardware benchmarks—manually or via automated background cron feeds.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<Iconify icon="solar:clock-circle-bold" />}
          onClick={() => setCronDialogOpen(true)}
          sx={{ fontWeight: 800 }}
        >
          New Scheduled Feed
        </Button>
      </Stack>

      
      {/* Core Autonomous Pipelines: IGDB & IsItCracked */}
      <Card
        sx={{
          p: 3,
          background: (t) =>
            t.palette.mode === 'dark'
              ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.95) 100%)'
              : 'linear-gradient(135deg, rgba(240, 249, 255, 0.9) 0%, rgba(224, 242, 254, 0.95) 100%)',
          border: `1px solid ${alpha(theme.palette.primary.main, 0.25)}`,
          boxShadow: (t) => `0 8px 32px 0 ${alpha(t.palette.primary.main, 0.12)}`,
        }}
      >
        <Stack spacing={2.5}>
          <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', md: 'center' }} spacing={1.5}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: alpha(theme.palette.primary.main, 0.15),
                  color: 'primary.main',
                }}
              >
                <GamerBaseIconSolid sx={{ fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 900 }}>
                  Core Autonomous Ingestion Pipelines
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Two foundational platform jobs: official IGDB PC games catalog sync & live IsItCracked.com DRM anti-tamper tracking.
                </Typography>
              </Box>
            </Stack>
            <Chip
              icon={<Iconify icon="solar:bolt-circle-bold" />}
              label="AUTONOMOUS HEARTBEAT ACTIVE"
              color="success"
              size="small"
              sx={{ fontWeight: 800 }}
            />
          </Stack>

          <Grid container spacing={2}>
            {/* Pipeline 1: IGDB PC Games Catalog Ingestion */}
            <Grid item xs={12} md={6}>
              <Card
                variant="outlined"
                sx={{
                  p: 2.5,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  bgcolor: alpha(theme.palette.background.paper, 0.7),
                  borderColor: alpha(theme.palette.primary.main, 0.3),
                }}
              >
                <Box>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.5 }}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: alpha(theme.palette.primary.main, 0.12),
                          color: 'primary.main',
                        }}
                      >
                        <GamerBaseIconSolid sx={{ fontSize: 24 }} />
                      </Box>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                          IGDB PC Games Catalog Ingestion
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Official IGDB v4 API via Twitch OAuth
                        </Typography>
                      </Box>
                    </Stack>
                    <Chip size="small" color="primary" label="GAME CATALOG" sx={{ fontWeight: 800, fontSize: '0.68rem' }} />
                  </Stack>

                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.84rem', mb: 2 }}>
                    Fetches popular and upcoming PC titles with official covers, developers, publishers, genres, release dates, and automatically synthesizes minimum, recommended & ultra PC specs tiers into the database.
                  </Typography>

                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                    <Chip size="small" variant="outlined" label="Target: games & specs" sx={{ fontSize: '0.72rem' }} />
                    <Chip size="small" variant="outlined" color="success" label="Upsert: Safe Non-destructive" sx={{ fontSize: '0.72rem' }} />
                    <Chip size="small" variant="outlined" label="Schedule: Daily / On-Demand" sx={{ fontSize: '0.72rem' }} />
                  </Stack>
                </Box>

                <Button
                  fullWidth
                  variant="contained"
                  color="primary"
                  onClick={() => handleRunCorePipeline('igdb')}
                  disabled={Boolean(runningCorePipeline)}
                  startIcon={
                    runningCorePipeline === 'igdb' ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <Iconify icon="solar:play-circle-bold" />
                    )
                  }
                  sx={{ fontWeight: 800, py: 1 }}
                >
                  {runningCorePipeline === 'igdb' ? 'Ingesting IGDB Catalog...' : 'Run IGDB Games Ingestion Now'}
                </Button>
              </Card>
            </Grid>

            {/* Pipeline 2: IsItCracked.com Live Telemetry */}
            <Grid item xs={12} md={6}>
              <Card
                variant="outlined"
                sx={{
                  p: 2.5,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  bgcolor: alpha(theme.palette.background.paper, 0.7),
                  borderColor: alpha(theme.palette.error.main, 0.3),
                }}
              >
                <Box>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.5 }}>
                    <Stack direction="row" spacing={1.5} alignItems="center">
                      <Box
                        sx={{
                          width: 38,
                          height: 38,
                          borderRadius: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          bgcolor: alpha(theme.palette.error.main, 0.12),
                          color: 'error.main',
                        }}
                      >
                        <Iconify icon="solar:shield-keyhole-bold" width={24} />
                      </Box>
                      <Box>
                        <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                          IsItCracked Live DRM & Crack Tracker
                        </Typography>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Direct Live Telemetry (isitcracked.com)
                        </Typography>
                      </Box>
                    </Stack>
                    <Chip size="small" color="error" label="CRACK STATUS" sx={{ fontWeight: 800, fontSize: '0.68rem' }} />
                  </Stack>

                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.84rem', mb: 2 }}>
                    Pulls 50+ real-time releases directly from IsItCracked telemetry. Updates status (cracked, uncracked, drm_free), anti-tamper (Denuvo, Steam, EA App), scene groups (FLT, RUNE), and automatically matches or persists game records.
                  </Typography>

                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
                    <Chip size="small" variant="outlined" label="Target: game_cracks & games" sx={{ fontSize: '0.72rem' }} />
                    <Chip size="small" variant="outlined" color="success" label="Upsert: Safe Non-destructive" sx={{ fontSize: '0.72rem' }} />
                    <Chip size="small" variant="outlined" label="Schedule: 6 Hours / On-Demand" sx={{ fontSize: '0.72rem' }} />
                  </Stack>
                </Box>

                <Button
                  fullWidth
                  variant="contained"
                  color="error"
                  onClick={() => handleRunCorePipeline('isitcracked')}
                  disabled={Boolean(runningCorePipeline)}
                  startIcon={
                    runningCorePipeline === 'isitcracked' ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <Iconify icon="solar:play-circle-bold" />
                    )
                  }
                  sx={{ fontWeight: 800, py: 1 }}
                >
                  {runningCorePipeline === 'isitcracked' ? 'Syncing Crack Statuses...' : 'Run Crack Watcher Ingestion Now'}
                </Button>
              </Card>
            </Grid>
          </Grid>
        </Stack>
      </Card>

      {/* Quick Presets Bar */}
      <Card sx={{ p: 2, bgcolor: alpha(theme.palette.info.main, 0.06), border: `1px solid ${alpha(theme.palette.info.main, 0.25)}` }}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ xs: 'flex-start', md: 'center' }}>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'info.main', textTransform: 'uppercase' }}>
            ⚡ Quick Test Presets:
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {QUICK_SAMPLE_SOURCES.map((sample) => (
              <Button
                key={sample.label}
                size="small"
                variant="outlined"
                color="info"
                onClick={() => handleApplySample(sample)}
                sx={{ fontSize: '0.75rem', fontWeight: 700 }}
              >
                {sample.label}
              </Button>
            ))}
          </Stack>
        </Stack>
      </Card>

      {/* Automated AI Cron Feeds Section */}
      <Card sx={{ border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}` }}>
        <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center">
              <Iconify icon="solar:history-bold" width={22} sx={{ color: 'primary.main' }} />
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                Automated AI Cron Feeds & Scheduled Pipeline
              </Typography>
            </Stack>
            <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.3 }}>
              Continuous ingestion pipelines for Voice Cast, Crack Watch, and Benchmarks. Runs on schedule or manually on-demand.
            </Typography>
          </Box>
          <Button
            size="small"
            variant="outlined"
            startIcon={<Iconify icon="solar:add-circle-bold" />}
            onClick={() => setCronDialogOpen(true)}
            sx={{ fontWeight: 700 }}
          >
            Add Feed
          </Button>
        </Box>
        <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Feed Name & Type</TableCell>
                <TableCell>Target Source / Hints</TableCell>
                <TableCell>Schedule (Cron)</TableCell>
                <TableCell>Last Run</TableCell>
                <TableCell>Items Ingested</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loadingFeeds ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              ) : cronFeeds.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      No scheduled cron feeds configured.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                cronFeeds.map((feed) => (
                  <TableRow key={feed.id} hover>
                    <TableCell>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        {feed.name}
                      </Typography>
                      <Chip
                        size="small"
                        variant="outlined"
                        color={
                          feed.targetType === 'voice_cast_and_trailers'
                            ? 'secondary'
                            : feed.targetType === 'crack_status'
                              ? 'error'
                              : 'primary'
                        }
                        label={feed.targetType.replace(/_/g, ' ').toUpperCase()}
                        sx={{ fontSize: '0.68rem', height: 20, mt: 0.5 }}
                      />
                    </TableCell>
                    <TableCell sx={{ maxWidth: 220 }}>
                      <Typography variant="body2" noWrap sx={{ fontSize: '0.8rem' }}>
                        {feed.gameTitleHint ? `Hint: ${feed.gameTitleHint}` : feed.sourceUrl || 'Multi-source'}
                      </Typography>
                      <Typography variant="caption" noWrap sx={{ color: 'text.secondary', display: 'block' }}>
                        Persona: {feed.aiPersona}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={feed.cronExpression}
                        sx={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '0.75rem' }}
                      />
                    </TableCell>
                    <TableCell>
                      {feed.lastRunAt ? (
                        <Box>
                          <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>
                            {new Date(feed.lastRunAt).toLocaleTimeString()}
                          </Typography>
                          <Chip
                            size="small"
                            color={feed.lastRunStatus === 'success' ? 'success' : 'error'}
                            label={feed.lastRunStatus || 'OK'}
                            sx={{ height: 18, fontSize: '0.65rem' }}
                          />
                        </Box>
                      ) : (
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                          Pending Run
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        {feed.totalRunsCount ?? feed.totalIngested ?? 0}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <FormControlLabel
                        control={
                          <Switch
                            size="small"
                            checked={Boolean(feed.isActive)}
                            onChange={() => handleToggleFeed(feed.id)}
                            color="success"
                          />
                        }
                        label={feed.isActive ? 'Active' : 'Paused'}
                        sx={{ '& .MuiTypography-root': { fontSize: '0.75rem', fontWeight: 700 } }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <Tooltip title="Edit Feed Pipeline">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenEditFeed(feed)}
                          >
                            <Iconify icon="solar:pen-bold" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Run Scraper Feed Now">
                          <span>
                            <IconButton
                              size="small"
                              color="info"
                              onClick={() => handleRunFeedNow(feed.id)}
                              disabled={runningFeedId === feed.id}
                            >
                              {runningFeedId === feed.id ? (
                                <CircularProgress size={16} color="inherit" />
                              ) : (
                                <Iconify icon="solar:play-circle-bold" />
                              )}
                            </IconButton>
                          </span>
                        </Tooltip>
                        <Tooltip title="Delete Feed">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteFeed(feed.id)}
                          >
                            <Iconify icon="solar:trash-bin-trash-bold" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Scraper Configuration Studio */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={6}>
          <Card sx={{ p: 3, height: '100%' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
              Manual Scraper & AI Ingestion Control
            </Typography>

            <Stack spacing={2.5}>
              <TextField
                fullWidth
                label="External Source URL to Scrape"
                placeholder="https://store.steampowered.com/app/... or IMDB / gaming wiki"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
              />

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Target Platform Entity</InputLabel>
                    <Select
                      label="Target Platform Entity"
                      value={targetType}
                      onChange={(e) => setTargetType(e.target.value)}
                    >
                      {TARGET_TYPES.map((t) => (
                        <MenuItem key={t.value} value={t.value}>
                          {t.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>AI Persona & Rewriting Tone</InputLabel>
                    <Select
                      label="AI Persona & Rewriting Tone"
                      value={aiPersona}
                      onChange={(e) => setAiPersona(e.target.value)}
                    >
                      {AI_PERSONAS.map((p) => (
                        <MenuItem key={p.value} value={p.value}>
                          {p.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Target Community Board</InputLabel>
                    <Select
                      label="Target Community Board"
                      value={boardSlug}
                      onChange={(e) => setBoardSlug(e.target.value)}
                    >
                      <MenuItem value="general">General Gaming & Hardware</MenuItem>
                      <MenuItem value="hardware">PC Rigs & GPU Benchmarks</MenuItem>
                      <MenuItem value="optimization">Stutter Fixes & Optimization</MenuItem>
                      <MenuItem value="cracks">DRM & Preservation Watch</MenuItem>
                      {boards.map((b) => (
                        <MenuItem key={b.slug} value={b.slug}>
                          {b.name} (/b/{b.slug})
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Game Title Hint (Optional)"
                    placeholder="e.g. Cyberpunk 2077, GTA VI"
                    value={gameTitleHint}
                    onChange={(e) => setGameTitleHint(e.target.value)}
                  />
                </Grid>
              </Grid>

              <TextField
                fullWidth
                multiline
                rows={3}
                label="Optional Raw Text / Snippet / Credits (Combined with URL)"
                placeholder="Paste any voice credits, patch notes, crack notes, or benchmarks..."
                value={rawInputText}
                onChange={(e) => setRawInputText(e.target.value)}
              />

              <TextField
                fullWidth
                multiline
                rows={2}
                label="AI Alteration & Tone Instructions"
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between">
                <FormControlLabel
                  control={
                    <Switch
                      checked={includeSimulatedReplies}
                      onChange={(e) => setIncludeSimulatedReplies(e.target.checked)}
                      color="info"
                    />
                  }
                  label="Generate Friendly Community Replies"
                />

                <FormControlLabel
                  control={
                    <Switch
                      checked={autoPublish}
                      onChange={(e) => setAutoPublish(e.target.checked)}
                      color="success"
                    />
                  }
                  label="Auto-Publish Immediately"
                />
              </Stack>

              <Button
                fullWidth
                size="large"
                variant="contained"
                color="info"
                onClick={handleRunScrapeAndRewrite}
                disabled={scraping}
                startIcon={
                  scraping ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : (
                    <Iconify icon="solar:magic-stick-3-bold" />
                  )
                }
                sx={{ fontWeight: 900, py: 1.5 }}
              >
                {scraping
                  ? 'Scraping & Synthesizing Intel...'
                  : autoPublish
                    ? 'Scrape, Process with AI & Publish Now'
                    : 'Scrape & Synthesize Intel with AI (Preview)'}
              </Button>
            </Stack>
          </Card>
        </Grid>

        {/* Right Column: Live AI Rewritten Output & Editor */}
        <Grid item xs={12} lg={6}>
          <Card sx={{ p: 3, height: '100%' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 800 }}>
                AI Synthesized Output Preview
              </Typography>
              {editableRewrite && (
                <Chip
                  size="small"
                  color="success"
                  label="Intel Ready to Ingest"
                  sx={{ fontWeight: 800 }}
                />
              )}
            </Stack>

            {!editableRewrite ? (
              <Box
                sx={{
                  py: 10,
                  px: 3,
                  textAlign: 'center',
                  borderRadius: 2,
                  border: `1px dashed ${alpha(theme.palette.text.secondary, 0.3)}`,
                }}
              >
                <Iconify
                  icon="solar:magic-stick-3-bold-duotone"
                  width={48}
                  sx={{ color: 'text.disabled', mb: 1.5 }}
                />
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Ready to Scrape & Ingest External Intel
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                  Enter a URL or click one of the Quick Test Presets above, then click &ldquo;Scrape & Synthesize Intel with AI&rdquo; to preview extracted voice cast, trailers, crack status, or benchmarks before committing.
                </Typography>
              </Box>
            ) : (
              <Stack spacing={2.5}>
                {/* Extracted Signals Summary */}
                {rawExtracted && (
                  <Alert severity="info" sx={{ py: 1 }}>
                    <Typography variant="caption" sx={{ fontWeight: 800, display: 'block' }}>
                      Extracted Signals from Source ({rawExtracted.wordCount || 0} words):
                    </Typography>
                    <Typography variant="caption" sx={{ display: 'block' }}>
                      • Game Detected: <strong>{rawExtracted.detectedGameTitle}</strong>
                      {rawExtracted.detectedHardwareMentions?.length > 0 &&
                        ` • Hardware: ${rawExtracted.detectedHardwareMentions.join(', ')}`}
                      {rawExtracted.detectedFpsNumbers?.length > 0 &&
                        ` • FPS: ${rawExtracted.detectedFpsNumbers.join('/')} FPS`}
                    </Typography>
                  </Alert>
                )}

                {/* Media Intel Preview (Voice Cast & Trailers) */}
                {editableRewrite.mediaIntelData && (
                  <Box sx={{ p: 2, borderRadius: 1.5, bgcolor: alpha(theme.palette.secondary.main, 0.08), border: `1px solid ${alpha(theme.palette.secondary.main, 0.2)}` }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'secondary.main', mb: 1 }}>
                      Extracted Voice Cast & 4K Trailers
                    </Typography>
                    {editableRewrite.mediaIntelData.voiceCast?.length > 0 && (
                      <Box sx={{ mb: 1.5 }}>
                        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          VOICE CAST DETECTED:
                        </Typography>
                        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                          {editableRewrite.mediaIntelData.voiceCast.map((c, i) => (
                            <Chip
                              key={i}
                              size="small"
                              avatar={<Iconify icon="solar:user-bold" />}
                              label={`${c.characterName} — ${c.actorName} (${c.roleType || 'Cast'})`}
                              sx={{ fontWeight: 700 }}
                            />
                          ))}
                        </Stack>
                      </Box>
                    )}
                    {editableRewrite.mediaIntelData.trailers?.length > 0 && (
                      <Box>
                        <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          4K TRAILERS FOUND:
                        </Typography>
                        <Stack spacing={0.5}>
                          {editableRewrite.mediaIntelData.trailers.map((t, i) => (
                            <Typography key={i} variant="caption" sx={{ display: 'block' }}>
                              🎥 <strong>{t.title}</strong> [{t.type || 'Trailer'}] (ID: {t.youtubeId})
                            </Typography>
                          ))}
                        </Stack>
                      </Box>
                    )}
                  </Box>
                )}

                                {/* Crack Status Intel Preview */}
                {editableRewrite.crackData && (
                  <Box sx={{ p: 2, borderRadius: 1.5, bgcolor: alpha(theme.palette.error.main, 0.08), border: `1px solid ${alpha(theme.palette.error.main, 0.2)}` }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 900, color: 'error.main', mb: 1 }}>
                      Extracted DRM & Crack Status Entries ({editableRewrite.crackData.cracksList?.length || 1})
                    </Typography>
                    <Stack spacing={1}>
                      {(editableRewrite.crackData.cracksList || [editableRewrite.crackData]).map((cr, idx) => (
                        <Stack key={idx} direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                          <Typography variant="caption" sx={{ fontWeight: 800 }}>
                            {cr.gameTitle}:
                          </Typography>
                          <Chip
                            size="small"
                            color={cr.status === 'cracked' ? 'success' : cr.status === 'drm_free' ? 'info' : 'warning'}
                            label={cr.status?.toUpperCase()}
                            sx={{ fontWeight: 800, height: 20, fontSize: '0.65rem' }}
                          />
                          {cr.drmProtection && (
                            <Chip size="small" variant="outlined" label={cr.drmProtection} sx={{ height: 20, fontSize: '0.65rem' }} />
                          )}
                          {cr.sceneGroup && (
                            <Chip size="small" variant="outlined" color="secondary" label={cr.sceneGroup} sx={{ height: 20, fontSize: '0.65rem' }} />
                          )}
                        </Stack>
                      ))}
                    </Stack>
                  </Box>
                )}

                <TextField
                  fullWidth
                  label="Title / Summary"
                  value={editableRewrite.postTitle || editableRewrite.title || ''}
                  onChange={(e) =>
                    setEditableRewrite({
                      ...editableRewrite,
                      title: e.target.value,
                      postTitle: e.target.value,
                    })
                  }
                />

                <TextField
                  fullWidth
                  multiline
                  rows={6}
                  label="AI Content & Notes (Markdown)"
                  value={editableRewrite.postContent || editableRewrite.summary || ''}
                  onChange={(e) =>
                    setEditableRewrite({
                      ...editableRewrite,
                      postContent: e.target.value,
                      summary: e.target.value,
                    })
                  }
                />

                {editableRewrite.generatedComments?.length > 0 && (
                  <Box>
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'text.secondary' }}>
                      GENERATED COMMUNITY REPLIES ({editableRewrite.generatedComments.length}):
                    </Typography>
                    <Stack spacing={1} sx={{ mt: 1 }}>
                      {editableRewrite.generatedComments.map((reply, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            p: 1.5,
                            borderRadius: 1.5,
                            bgcolor: alpha(theme.palette.background.neutral || '#1E293B', 0.6),
                            border: `1px solid ${alpha(theme.palette.divider, 0.15)}`,
                          }}
                        >
                          <Typography variant="caption" sx={{ fontWeight: 800, color: 'primary.main' }}>
                            u/{reply.authorPersona}:
                          </Typography>
                          <Typography variant="body2" sx={{ fontSize: '0.82rem', mt: 0.3 }}>
                            {reply.content}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  </Box>
                )}

                <Divider />

                <Button
                  fullWidth
                  size="large"
                  variant="contained"
                  color="success"
                  onClick={handlePublishRewrite}
                  disabled={publishing}
                  startIcon={
                    publishing ? (
                      <CircularProgress size={20} color="inherit" />
                    ) : (
                      <Iconify icon="solar:upload-track-2-bold" />
                    )
                  }
                  sx={{ fontWeight: 900, py: 1.5 }}
                >
                  {publishing
                    ? 'Publishing Intel to GamerBase...'
                    : `Publish AI-Ingested ${targetType.replace(/_/g, ' ').toUpperCase()} to Platform`}
                </Button>
              </Stack>
            )}
          </Card>
        </Grid>
      </Grid>

      {/* Scrape Jobs History Table */}
      <Card>
        <Box sx={{ p: 2.5, borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}` }}>
          <Typography variant="h6" sx={{ fontWeight: 800 }}>
            Recent AI Scraping & Ingestion Logs
          </Typography>
        </Box>
        <TableContainer sx={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Source & Title</TableCell>
                <TableCell>Target Type</TableCell>
                <TableCell>AI Persona</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loadingJobs ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <CircularProgress size={26} />
                  </TableCell>
                </TableRow>
              ) : jobs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      No AI scraping jobs recorded yet.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                jobs.slice(jobsPage * jobsRowsPerPage, (jobsPage + 1) * jobsRowsPerPage).map((job) => (
                  <TableRow key={job.id} hover>
                    <TableCell>#{job.id}</TableCell>
                    <TableCell sx={{ maxWidth: 380 }}>
                      <Typography variant="subtitle2" noWrap sx={{ fontWeight: 800 }}>
                        {job.aiRewritten?.title || job.rawExtracted?.pageTitle || job.sourceUrl}
                      </Typography>
                      <Typography variant="caption" noWrap sx={{ color: 'text.secondary', display: 'block' }}>
                        {job.sourceUrl}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip size="small" variant="outlined" label={job.targetType} />
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={job.aiPersona} />
                    </TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        color={job.status === 'published' ? 'success' : 'warning'}
                        label={job.status?.toUpperCase()}
                        sx={{ fontWeight: 800 }}
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                        <Tooltip title="Inspect & Edit Job">
                          <IconButton
                            size="small"
                            color="primary"
                            onClick={() => handleOpenEditJob(job)}
                          >
                            <Iconify icon="solar:pen-bold" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Purge Log Record">
                          <IconButton
                            size="small"
                            color="error"
                            onClick={() => handleDeleteJob(job.id)}
                          >
                            <Iconify icon="solar:trash-bin-trash-bold" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          component="div"
          count={jobs.length}
          page={jobsPage}
          onPageChange={(_, p) => setJobsPage(p)}
          rowsPerPage={jobsRowsPerPage}
          onRowsPerPageChange={(e) => {
            setJobsRowsPerPage(parseInt(e.target.value, 10));
            setJobsPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25]}
        />
      </Card>

            {/* Inspect & Edit Scrape Job Dialog */}
      <Dialog
        open={jobEditDialogOpen}
        onClose={() => setJobEditDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 900 }}>
          {editingJob ? `Inspect & Edit AI Scrape Job (#${editingJob.id})` : 'Edit Scrape Job'}
        </DialogTitle>
        <DialogContent>
          {editingJob && (
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                disabled
                size="small"
                label="Source URL / Input Path"
                value={editingJob.sourceUrl}
              />

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Target Intel Type (Where to Feed)</InputLabel>
                    <Select
                      label="Target Intel Type (Where to Feed)"
                      value={editingJob.targetType}
                      onChange={(e) => setEditingJob({ ...editingJob, targetType: e.target.value })}
                    >
                      {TARGET_TYPES.map((t) => (
                        <MenuItem key={t.value} value={t.value}>
                          {t.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Job Status</InputLabel>
                    <Select
                      label="Job Status"
                      value={editingJob.status}
                      onChange={(e) => setEditingJob({ ...editingJob, status: e.target.value })}
                    >
                      <MenuItem value="preview_ready">Preview Ready</MenuItem>
                      <MenuItem value="published">Published</MenuItem>
                      <MenuItem value="failed">Failed</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>

              <TextField
                fullWidth
                label="Synthesized Title / Headline"
                value={editingJob.title}
                onChange={(e) => setEditingJob({ ...editingJob, title: e.target.value })}
              />

              <TextField
                fullWidth
                multiline
                rows={2}
                label="Summary / Extraction Notes"
                value={editingJob.summary}
                onChange={(e) => setEditingJob({ ...editingJob, summary: e.target.value })}
              />

              <TextField
                fullWidth
                multiline
                rows={5}
                label="Synthesized Content / Intel Data"
                value={editingJob.content}
                onChange={(e) => setEditingJob({ ...editingJob, content: e.target.value })}
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={editingJob.publishImmediately}
                    onChange={(e) => setEditingJob({ ...editingJob, publishImmediately: e.target.checked })}
                    color="success"
                  />
                }
                label="Safely publish updated records to platform live database now"
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, justifyContent: 'space-between' }}>
          {editingJob && (
            <Button
              color="info"
              variant="outlined"
              startIcon={<Iconify icon="solar:pen-bold" />}
              onClick={() => handleLoadJobIntoStudio(editingJob)}
            >
              Load into Main Studio Editor
            </Button>
          )}
          <Stack direction="row" spacing={1}>
            <Button onClick={() => setJobEditDialogOpen(false)} color="inherit">
              Cancel
            </Button>
            <Button variant="contained" color="primary" onClick={handleSaveJob} sx={{ fontWeight: 800 }}>
              Save Changes
            </Button>
          </Stack>
        </DialogActions>
      </Dialog>

      {/* Add Cron Feed Dialog */}
      <Dialog
        open={cronDialogOpen}
        onClose={() => setCronDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 900 }}>{editingFeedId ? `Edit Automated AI Cron Feed (#${editingFeedId})` : 'Create Automated AI Cron Feed'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="Feed Name / Pipeline Title"
              placeholder="e.g. Daily Crack Watch Auto-Scraper"
              value={newFeed.name}
              onChange={(e) => setNewFeed({ ...newFeed, name: e.target.value })}
            />

            <FormControl fullWidth>
              <InputLabel>Target Intel Type</InputLabel>
              <Select
                label="Target Intel Type"
                value={newFeed.targetType}
                onChange={(e) => setNewFeed({ ...newFeed, targetType: e.target.value })}
              >
                {TARGET_TYPES.map((t) => (
                  <MenuItem key={t.value} value={t.value}>
                    {t.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Cron Schedule Preset</InputLabel>
              <Select
                label="Cron Schedule Preset"
                value={newFeed.cronExpression}
                onChange={(e) => setNewFeed({ ...newFeed, cronExpression: e.target.value })}
              >
                {CRON_PRESETS.map((p) => (
                  <MenuItem key={p.value} value={p.value}>
                    {p.label} ({p.value})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              fullWidth
              label="Custom Cron Expression (if not using preset)"
              value={newFeed.cronExpression}
              onChange={(e) => setNewFeed({ ...newFeed, cronExpression: e.target.value })}
              helperText="Standard 5-part cron syntax (minute hour day month day-of-week)"
            />

            <TextField
              fullWidth
              label="Default Source URL (Optional)"
              placeholder="https://store.steampowered.com/... or wiki"
              value={newFeed.sourceUrl}
              onChange={(e) => setNewFeed({ ...newFeed, sourceUrl: e.target.value })}
            />

            <TextField
              fullWidth
              label="Game Title Hint (Optional)"
              placeholder="e.g. Grand Theft Auto VI or leave empty for general"
              value={newFeed.gameTitleHint}
              onChange={(e) => setNewFeed({ ...newFeed, gameTitleHint: e.target.value })}
            />

            <FormControl fullWidth>
              <InputLabel>AI Tone / Persona</InputLabel>
              <Select
                label="AI Tone / Persona"
                value={newFeed.aiPersona}
                onChange={(e) => setNewFeed({ ...newFeed, aiPersona: e.target.value })}
              >
                {AI_PERSONAS.map((p) => (
                  <MenuItem key={p.value} value={p.value}>
                    {p.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControlLabel
              control={
                <Switch
                  checked={newFeed.isActive}
                  onChange={(e) => setNewFeed({ ...newFeed, isActive: e.target.checked })}
                  color="success"
                />
              }
              label="Activate feed immediately after creation"
            />

            <TextField
              fullWidth
              multiline
              rows={2}
              label="Custom Extraction & AI Persona Instructions (Optional)"
              placeholder="e.g. Extract latest scene releases, crack status, and Denuvo updates..."
              value={newFeed.customInstructions || ''}
              onChange={(e) => setNewFeed({ ...newFeed, customInstructions: e.target.value })}
            />

            <FormControlLabel
              control={
                <Switch
                  checked={newFeed.autoPublish !== undefined ? Boolean(newFeed.autoPublish) : true}
                  onChange={(e) => setNewFeed({ ...newFeed, autoPublish: e.target.checked })}
                  color="primary"
                />
              }
              label="Automatically publish synthesized records to platform database"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={() => setCronDialogOpen(false)} color="inherit">
            Cancel
          </Button>
          <Button variant="contained" color="primary" onClick={handleCreateFeed} sx={{ fontWeight: 800 }}>
            {editingFeedId ? 'Update Feed Pipeline' : 'Create Scheduled Feed'}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={4500}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          severity={toast.severity}
          variant="filled"
          onClose={() => setToast({ ...toast, open: false })}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Stack>
  );

  if (embedded) return content;

  return <DashboardContent maxWidth="xl">{content}</DashboardContent>;
}
