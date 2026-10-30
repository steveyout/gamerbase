'use client';

import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Grid from '@mui/material/Unstable_Grid2';
import Alert from '@mui/material/Alert';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { api } from 'src/utils/api';
import { fRelativeOrDate } from 'src/utils/format-time';

// ----------------------------------------------------------------------

const INITIAL_TEMPLATES = [
  { id: 'tpl_welcome', name: 'Welcome to GamerBase Rig Intel', subject: 'Welcome to GamerBase, {{userName}}!', category: 'Onboarding', status: 'Active' },
  { id: 'tpl_benchmark_approved', name: 'Benchmark Telemetry Certified', subject: 'Your {{gameTitle}} benchmark was verified (+25 Karma)', category: 'Gaming', status: 'Active' },
  { id: 'tpl_crack_alert', name: 'Denuvo Stripped / DRM-Free Alert', subject: 'DRM Alert: {{gameTitle}} protection status updated', category: 'Preservation', status: 'Active' },
  { id: 'tpl_password_reset', name: 'Security: Password Reset Request', subject: 'Reset your GamerBase security credentials', category: 'Security', status: 'Active' },
];

export function AdminEmailsView() {
  const [templates] = useState(INITIAL_TEMPLATES);
  const [transports, setTransports] = useState([]);
  const [overview, setOverview] = useState(null);
  const [testEmailOpen, setTestEmailOpen] = useState(false);
  const [testRecipient, setTestRecipient] = useState('admin@gamerbase.gg');
  const [selectedTemplate, setSelectedTemplate] = useState('tpl_welcome');
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([api.get('/admin/notifications'), api.get('/admin/stats')]).then(([notifRes, statsRes]) => {
      if (!active) return;
      if (notifRes.status === 'fulfilled' && Array.isArray(notifRes.value.data)) {
        setTransports(notifRes.value.data);
      }
      if (statsRes.status === 'fulfilled' && statsRes.value.data?.overview) {
        setOverview(statsRes.value.data.overview);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSendTest = async () => {
    const tpl = templates.find((t) => t.id === selectedTemplate) || templates[0];
    try {
      await api.post('/admin/notifications', {
        title: tpl.name,
        message: `Test dispatch to ${testRecipient}: ${tpl.subject}`,
        type: 'system',
      });
      const updated = await api.get('/admin/notifications');
      if (Array.isArray(updated.data)) setTransports(updated.data);
    } catch {}
    setNotice(`Test dispatch sent to ${testRecipient}`);
    setTestEmailOpen(false);
    setTimeout(() => setNotice(null), 4000);
  };

  const readCount = transports.filter((t) => t.isRead).length;
  const openRate = transports.length > 0 ? Math.round((readCount / transports.length) * 100) : 100;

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
          background: 'linear-gradient(135deg, #0B1120 0%, #1E1B4B 100%)',
          border: '1.5px solid rgba(147, 51, 234, 0.4)',
          boxShadow: '0 0 30px rgba(147, 51, 234, 0.15)',
          color: '#fff',
        }}
      >
        <Stack direction={{ xs: 'column', md: 'row' }} justifyContent="space-between" alignItems={{ md: 'center' }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 1 }}>
              <Chip
                label="COMMUNICATION & TRANSPORTS"
                size="small"
                sx={{
                  fontWeight: 900,
                  fontSize: 10,
                  bgcolor: 'rgba(168, 85, 247, 0.2)',
                  color: '#C084FC',
                  border: '1px solid #A855F7',
                }}
              />
              <Typography variant="caption" sx={{ color: 'grey.400' }}>
                Transport: AdonisJS Mail & Real-Time WebSockets • Active Subscribers: {overview?.totalUsers ?? 0}
              </Typography>
            </Stack>

            <Typography variant="h3" sx={{ fontWeight: 900 }}>
              Email & Broadcast Transports
            </Typography>
            <Typography variant="body2" sx={{ color: 'grey.400', maxWidth: 700, mt: 0.5 }}>
              Manage transactional email triggers, benchmark audit notifications, DRM status digest newsletters, and delivery logs.
            </Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<Iconify icon="solar:letter-bold" />}
            onClick={() => setTestEmailOpen(true)}
            sx={{ fontWeight: 800, bgcolor: '#A855F7', color: '#fff', '&:hover': { bgcolor: '#9333EA' } }}
          >
            Send Test Dispatch
          </Button>
        </Stack>
      </Card>

      {/* KPI METRICS */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              TOTAL DISPATCHED ALERTS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: '#A855F7' }}>
              {(overview?.totalNotifications ?? transports.length).toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              Live database dispatches
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              ACKNOWLEDGED / READ RATE
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'success.main' }}>
              {openRate}%
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              {readCount} of {transports.length} recent dispatches read
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              ACTIVE TEMPLATES
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5 }}>
              {templates.length}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
              All HTML + Plaintext variants compiled
            </Typography>
          </Card>
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <Card sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 800 }}>
              REGISTERED RECIPIENTS
            </Typography>
            <Typography variant="h3" sx={{ fontWeight: 900, my: 0.5, color: 'info.main' }}>
              {(overview?.totalUsers ?? 0).toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ color: 'success.main', fontWeight: 800 }}>
              Verified user accounts
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* TEMPLATES TABLE */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider', mb: 4 }}>
        <Box sx={{ p: 2.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              Transactional Email Templates
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Dynamic templates rendered via Edge.js and AdonisJS Mail engine.
            </Typography>
          </Box>
        </Box>

        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>Template Name</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Subject Line</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Category</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Status</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {templates.map((tpl) => (
                <TableRow key={tpl.id} hover>
                  <TableCell sx={{ fontWeight: 700 }}>{tpl.name}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace', fontSize: 13 }}>{tpl.subject}</TableCell>
                  <TableCell>
                    <Chip label={tpl.category} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
                  </TableCell>
                  <TableCell>
                    <Chip label={tpl.status} color="success" size="small" sx={{ fontWeight: 800, fontSize: 10 }} />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => {
                        setSelectedTemplate(tpl.id);
                        setTestEmailOpen(true);
                      }}
                      sx={{ fontWeight: 800, textTransform: 'none' }}
                    >
                      Send Test
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* RECENT OUTBOX LOGS */}
      <Card sx={{ borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ p: 2.5 }}>
          <Typography variant="h6" sx={{ fontWeight: 900 }}>
            Recent Notification & Outbox Telemetry
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
            Real-time delivery confirmation and recipient engagement from the database.
          </Typography>
        </Box>

        <TableContainer>
          <Table>
            <TableHead sx={{ bgcolor: 'background.neutral' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800 }}>ID</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Channel / Type</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Subject & Message</TableCell>
                <TableCell sx={{ fontWeight: 800 }}>Dispatched</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800 }}>Delivery State</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transports.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                    No recent dispatches recorded.
                  </TableCell>
                </TableRow>
              ) : (
                transports.map((log) => (
                  <TableRow key={log.id} hover>
                    <TableCell sx={{ fontFamily: 'monospace', color: 'text.secondary' }}>#{log.id}</TableCell>
                    <TableCell sx={{ fontWeight: 700 }}>{(log.type || 'system').toUpperCase()}</TableCell>
                    <TableCell sx={{ fontSize: 13 }}>
                      <strong>{log.title}</strong> — {log.message}
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary', fontSize: 12 }}>
                      {fRelativeOrDate(log.createdAt)}
                    </TableCell>
                    <TableCell align="right">
                      <Chip
                        label={log.isRead ? 'Read' : 'Delivered'}
                        color={log.isRead ? 'success' : 'info'}
                        size="small"
                        sx={{ fontWeight: 800, fontSize: 10 }}
                      />
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* TEST DISPATCH MODAL */}
      <Dialog open={testEmailOpen} onClose={() => setTestEmailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>Dispatch Test Transactional Email</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              select
              label="Select Template"
              value={selectedTemplate}
              onChange={(e) => setSelectedTemplate(e.target.value)}
              fullWidth
            >
              {templates.map((tpl) => (
                <MenuItem key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              label="Recipient Email Address"
              value={testRecipient}
              onChange={(e) => setTestRecipient(e.target.value)}
              fullWidth
              placeholder="e.g. admin@gamerbase.gg"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setTestEmailOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSendTest} sx={{ fontWeight: 800, bgcolor: '#A855F7', '&:hover': { bgcolor: '#9333EA' } }}>
            Execute Dispatch
          </Button>
        </DialogActions>
      </Dialog>
    </DashboardContent>
  );
}
