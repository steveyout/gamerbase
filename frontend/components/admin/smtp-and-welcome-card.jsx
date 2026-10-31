'use client';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { api } from 'src/utils/api';

// ----------------------------------------------------------------------

export function SmtpAndWelcomeCard({ onSuccess, onError, onRefresh }) {
  const [smtpConfig, setSmtpConfig] = useState({
    smtpHost: 'smtp-relay.brevo.com',
    smtpPort: 587,
    smtpUsername: 'notifications@gamerbase.co',
    smtpPassword: '',
    mailFromAddress: 'notifications@gamerbase.co',
    diagnosticHint: '',
    isBrevoSenderUsernameWarning: false,
  });

  const [resendEmailInput, setResendEmailInput] = useState('');
  const [savingSmtp, setSavingSmtp] = useState(false);
  const [resendingWelcome, setResendingWelcome] = useState(false);

  const loadSmtpConfig = useCallback(async () => {
    try {
      const res = await api.get('/admin/communications/smtp-config');
      if (res.data) {
        setSmtpConfig((prev) => ({ ...prev, ...res.data }));
      }
    } catch {
      // Non-fatal
    }
  }, []);

  useEffect(() => {
    loadSmtpConfig();
  }, [loadSmtpConfig]);

  const handleSaveSmtpConfig = async () => {
    setSavingSmtp(true);
    try {
      const res = await api.post('/admin/communications/smtp-config', smtpConfig);
      if (onSuccess) onSuccess(res.data?.message || 'SMTP Relay configuration updated!');
      loadSmtpConfig();
      if (onRefresh) onRefresh();
    } catch (err) {
      if (onError) onError(err?.error || err?.message || 'Failed to update SMTP config');
    } finally {
      setSavingSmtp(false);
    }
  };

  const handleResendWelcome = async () => {
    setResendingWelcome(true);
    try {
      const res = await api.post('/admin/communications/resend-welcome', {
        email: resendEmailInput,
      });
      if (onSuccess) onSuccess(res.data?.message || 'Welcome email dispatched!');
      if (onRefresh) onRefresh();
    } catch (err) {
      if (onError) onError(err?.error || err?.message || 'Failed to resend welcome email');
    } finally {
      setResendingWelcome(false);
    }
  };

  return (
    <Card sx={{ p: 3, borderRadius: 2.5, border: '1px solid', borderColor: 'divider', mb: 4 }}>
      <Stack spacing={2.5}>
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          justifyContent="space-between"
          alignItems={{ md: 'center' }}
          spacing={1}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 900 }}>
              SMTP Transport Configuration & Signup Welcome Email Dispatch
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Configure Brevo SMTP Relay credentials at runtime and resend signup Welcome Emails on demand.
            </Typography>
          </Box>
          <Chip
            size="small"
            color={smtpConfig.isBrevoSenderUsernameWarning ? 'warning' : 'success'}
            label={
              smtpConfig.isBrevoSenderUsernameWarning
                ? 'BREVO SMTP LOGIN CHECK'
                : 'SMTP TRANSPORT READY'
            }
            sx={{ fontWeight: 900 }}
          />
        </Stack>

        {smtpConfig.diagnosticHint && (
          <Alert severity={smtpConfig.isBrevoSenderUsernameWarning ? 'warning' : 'info'}>
            {smtpConfig.diagnosticHint}
          </Alert>
        )}

        <Grid container spacing={2} alignItems="flex-start">
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="SMTP Host"
              value={smtpConfig.smtpHost || ''}
              onChange={(e) => setSmtpConfig({ ...smtpConfig, smtpHost: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              label="Brevo SMTP Login Username"
              helperText="Your Brevo account login email or xxxx@smtp-brevo.com"
              value={smtpConfig.smtpUsername || ''}
              onChange={(e) => setSmtpConfig({ ...smtpConfig, smtpUsername: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              size="small"
              type="password"
              label="SMTP Key / Password"
              placeholder="Leave blank to keep existing key"
              value={smtpConfig.smtpPassword || ''}
              onChange={(e) => setSmtpConfig({ ...smtpConfig, smtpPassword: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Button
              fullWidth
              variant="contained"
              color="primary"
              onClick={handleSaveSmtpConfig}
              disabled={savingSmtp}
              sx={{ fontWeight: 800, py: 1 }}
            >
              {savingSmtp ? 'Saving...' : 'Save SMTP Settings'}
            </Button>
          </Grid>
        </Grid>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
          <TextField
            fullWidth
            size="small"
            label="Resend Signup Welcome Email To Address"
            placeholder="Enter newly registered user email (or leave blank for your admin email)..."
            value={resendEmailInput}
            onChange={(e) => setResendEmailInput(e.target.value)}
          />
          <Button
            variant="outlined"
            color="info"
            onClick={handleResendWelcome}
            disabled={resendingWelcome}
            sx={{ fontWeight: 800, minWidth: 240, py: 1 }}
          >
            {resendingWelcome ? 'Sending...' : 'Resend Welcome Email Now'}
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
}
