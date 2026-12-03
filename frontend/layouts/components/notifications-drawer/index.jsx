'use client';

import { m } from 'framer-motion';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Badge from '@mui/material/Badge';
import Drawer from '@mui/material/Drawer';
import Button from '@mui/material/Button';
import SvgIcon from '@mui/material/SvgIcon';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';

import { io } from 'socket.io-client';
import { useBoolean } from 'src/hooks/use-boolean';
import { paths } from 'src/routes/paths';
import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { varHover } from 'src/components/animate';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomTabs } from 'src/components/custom-tabs';
import { api } from 'src/utils/api';
import { useAuthContext } from 'src/auth/hooks';
import { playNotificationSound } from 'src/utils/notification-sound';

import { NotificationItem } from './notification-item';

// ----------------------------------------------------------------------

export function NotificationsDrawer({ sx, ...other }) {
  const drawer = useBoolean();
  const { user, authenticated } = useAuthContext();

  const [currentTab, setCurrentTab] = useState('all');
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchNotifications = useCallback(async () => {
    if (!authenticated) {
      setNotifications([]);
      return;
    }

    try {
      setLoading(true);
      const res = await api.get('/user/notifications');
      const list = Array.isArray(res.data) ? res.data : res.data.notifications || [];
      setNotifications(list);
    } catch (e) {
      // Fallback empty list if offline
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, [authenticated]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  // Real-time notification receiver via WebSockets
  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3333';
    const socket = io(socketUrl, { transports: ['websocket'] });

    if (user?.id) {
      socket.emit('authenticate_user', user.id);
    }

    socket.on('notification', (newNotif) => {
      setNotifications((prev) => [
        {
          id: newNotif.id || Date.now(),
          title: newNotif.title,
          message: newNotif.message,
          type: newNotif.type || 'system',
          isRead: false,
          isUnRead: true,
          createdAt: new Date().toISOString(),
          link: newNotif.link,
        },
        ...prev,
      ]);

      if (newNotif.type === 'crack_alert') {
        playNotificationSound('crack');
      } else if (newNotif.type === 'rank_up' || newNotif.type === 'benchmark_verified') {
        playNotificationSound('reward');
      } else {
        playNotificationSound('post');
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [user?.id]);

  const handleChangeTab = useCallback((event, newValue) => {
    setCurrentTab(newValue);
  }, []);

  const totalUnRead = notifications.filter((n) => n.isRead === false || n.isUnRead === true).length;

  const handleMarkAsRead = async (id) => {
    try {
      await api.patch(`/user/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true, isUnRead: false } : n))
      );
    } catch {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true, isUnRead: false } : n))
      );
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const unreadList = notifications.filter((n) => !n.isRead);
      await Promise.allSettled(unreadList.map((n) => api.patch(`/user/notifications/${n.id}/read`)));
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, isUnRead: false })));
    } catch {
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true, isUnRead: false })));
    }
  };

  const filteredNotifications = notifications.filter((item) => {
    if (currentTab === 'unread') return item.isRead === false || item.isUnRead === true;
    return true;
  });

  const tabs = [
    { value: 'all', label: 'All', count: notifications.length },
    { value: 'unread', label: 'Unread', count: totalUnRead },
  ];

  const renderHead = (
    <Stack direction="row" alignItems="center" sx={{ py: 2, pl: 2.5, pr: 1.5, minHeight: 68, borderBottom: '1px solid', borderColor: 'divider' }}>
      <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 900 }}>
        Notifications
      </Typography>

      {!!totalUnRead && (
        <Tooltip title="Mark all as read">
          <IconButton
            color="primary"
            aria-label="Mark all notifications as read"
            onClick={handleMarkAllAsRead}
          >
            <Iconify icon="eva:done-all-fill" />
          </IconButton>
        </Tooltip>
      )}

      <IconButton aria-label="Close notifications" onClick={drawer.onFalse}>
        <Iconify icon="mingcute:close-line" />
      </IconButton>
    </Stack>
  );

  const renderTabs = (
    <CustomTabs variant="fullWidth" value={currentTab} onChange={handleChangeTab}>
      {tabs.map((tab) => (
        <Tab
          key={tab.value}
          iconPosition="end"
          value={tab.value}
          label={tab.label}
          icon={
            <Label
              variant={tab.value === currentTab ? 'filled' : 'soft'}
              color={tab.value === 'unread' ? 'info' : 'default'}
              sx={{ fontWeight: 800 }}
            >
              {tab.count}
            </Label>
          }
        />
      ))}
    </CustomTabs>
  );

  const renderList = (
    <Scrollbar sx={{ maxHeight: 'calc(100vh - 180px)' }}>
      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
          <CircularProgress size={28} />
        </Box>
      ) : filteredNotifications.length === 0 ? (
        <Box sx={{ p: 5, textAlign: 'center' }}>
          <Iconify icon="solar:bell-bing-bold-duotone" sx={{ width: 48, height: 48, color: 'text.disabled', mb: 1.5 }} />
          <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
            No notifications
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 13, mt: 0.5 }}>
            {currentTab === 'unread' ? 'You have read all your alerts!' : 'No new telemetry or crack alerts yet.'}
          </Typography>
        </Box>
      ) : (
        <Box component="ul">
          {filteredNotifications.map((notification) => (
            <Box component="li" key={notification.id} sx={{ display: 'block' }}>
              <NotificationItem
                notification={notification}
                onClick={() => handleMarkAsRead(notification.id)}
              />
            </Box>
          ))}
        </Box>
      )}
    </Scrollbar>
  );

  return (
    <>
      <IconButton
        component={m.button}
        whileTap="tap"
        whileHover="hover"
        variants={varHover(1.05)}
        aria-label="Notifications"
        color={drawer.value ? 'primary' : 'default'}
        onClick={drawer.onTrue}
        sx={sx}
        {...other}
      >
        <Badge badgeContent={totalUnRead} color="error">
          <SvgIcon>
            <path
              fill="currentColor"
              d="M18.75 9v.704c0 .845.24 1.671.692 2.374l1.109 1.724c1.011 1.574.239 3.713-1.52 4.242c-4.453 1.341-9.605 1.341-14.059 0c-1.759-.53-2.532-2.668-1.52-4.242l1.108-1.724c.453-.703.693-1.53.693-2.374V9c0-3.97 3.033-7.228 6.927-7.484a2 2 0 0 1 3.992 0C16.217 1.772 19.25 5.03 19.25 9M12 22a3 3 0 0 0 2.816-2H9.184A3 3 0 0 0 12 22"
            />
          </SvgIcon>
        </Badge>
      </IconButton>

      <Drawer
        open={drawer.value}
        onClose={drawer.onFalse}
        anchor="right"
        slotProps={{ backdrop: { invisible: true } }}
        PaperProps={{ sx: { width: 1, maxWidth: 420 } }}
      >
        {renderHead}

        {renderTabs}

        {renderList}

        <Box sx={{ p: 2.5, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button
            fullWidth
            size="large"
            color="inherit"
            variant="outlined"
            component={Link}
            href={paths.dashboard.notifications}
            onClick={drawer.onFalse}
            sx={{ fontWeight: 800 }}
          >
            Open Intelligence Hub
          </Button>
        </Box>
      </Drawer>
    </>
  );
}
