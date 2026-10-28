'use client';

import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Chip from '@mui/material/Chip';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';

import { DashboardContent } from 'src/layouts/dashboard';
import { Iconify } from 'src/components/iconify';
import { fToNow } from 'src/utils/format-time';
import { api } from 'src/utils/api';

// ----------------------------------------------------------------------

const NOTIF_ICONS = {
  crack_alert: { icon: 'solar:shield-warning-bold', color: 'error.main' },
  benchmark_verified: { icon: 'solar:check-circle-bold', color: 'success.main' },
  rank_up: { icon: 'solar:cup-star-bold', color: '#00F0FF' },
  system: { icon: 'solar:bell-bing-bold', color: 'primary.main' },
  discussion_reply: { icon: 'solar:chat-round-dots-bold', color: 'warning.main' },
};

export default function UserNotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [currentTab, setCurrentTab] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchNotifications = () => {
    setLoading(true);
    api
      .get('/user/notifications')
      .then((res) => {
        setNotifications(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        setNotifications([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/user/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    }
  };

  const handleMarkAllAsRead = async () => {
    const unread = notifications.filter((n) => !n.isRead);
    await Promise.allSettled(unread.map((n) => api.patch(`/user/notifications/${n.id}/read`)));
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const filtered = notifications.filter((n) => {
    if (currentTab === 'unread') return !n.isRead;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <DashboardContent maxWidth="lg">
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 900 }}>
            Notifications & System Alerts
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            Real-time telemetry audit notices, DRM crack status changes, and community replies.
          </Typography>
        </Box>

        {unreadCount > 0 && (
          <Button
            variant="outlined"
            onClick={handleMarkAllAsRead}
            startIcon={<Iconify icon="eva:done-all-fill" />}
            sx={{ fontWeight: 800 }}
          >
            Mark All as Read ({unreadCount})
          </Button>
        )}
      </Stack>

      <Tabs
        value={currentTab}
        onChange={(_, val) => setCurrentTab(val)}
        sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <Tab label={`All (${notifications.length})`} value="all" sx={{ fontWeight: 700 }} />
        <Tab label={`Unread (${unreadCount})`} value="unread" sx={{ fontWeight: 700 }} />
      </Tabs>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress size={36} />
        </Box>
      ) : filtered.length === 0 ? (
        <Card sx={{ p: 6, textAlign: 'center', borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
          <Iconify icon="solar:bell-bing-bold-duotone" sx={{ width: 48, height: 48, color: 'text.disabled', mb: 1.5 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            {currentTab === 'unread' ? 'All caught up!' : 'No notifications yet'}
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
            You will receive alerts here when your benchmarks are certified or games change DRM status.
          </Typography>
        </Card>
      ) : (
        <Stack spacing={2}>
          {filtered.map((item) => {
            const meta = NOTIF_ICONS[item.type] || { icon: 'solar:info-circle-bold', color: 'primary.main' };
            return (
              <Card
                key={item.id}
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: item.isRead ? 'divider' : 'rgba(0, 240, 255, 0.4)',
                  bgcolor: item.isRead ? 'background.paper' : 'rgba(0, 240, 255, 0.03)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Stack direction="row" spacing={2} alignItems="center">
                  <Box
                    sx={{
                      width: 44,
                      height: 44,
                      borderRadius: '50%',
                      bgcolor: 'background.neutral',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Iconify icon={meta.icon} sx={{ color: meta.color, width: 24, height: 24 }} />
                  </Box>

                  <Box>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                        {item.title}
                      </Typography>
                      {!item.isRead && (
                        <Chip label="NEW" size="small" color="primary" sx={{ height: 18, fontSize: 9, fontWeight: 900 }} />
                      )}
                    </Stack>
                    <Typography variant="body2" sx={{ color: 'text.secondary', my: 0.5 }}>
                      {item.message}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                      {item.createdAt ? fToNow(item.createdAt) : 'Recently'}
                    </Typography>
                  </Box>
                </Stack>

                {!item.isRead && (
                  <Tooltip title="Mark as read">
                    <IconButton size="small" onClick={() => handleMarkAsRead(item.id)}>
                      <Iconify icon="eva:checkmark-fill" />
                    </IconButton>
                  </Tooltip>
                )}
              </Card>
            );
          })}
        </Stack>
      )}
    </DashboardContent>
  );
}
