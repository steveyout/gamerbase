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

import { useBoolean } from 'src/hooks/use-boolean';
import { paths } from 'src/routes/paths';
import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { varHover } from 'src/components/animate';
import { Scrollbar } from 'src/components/scrollbar';
import { CustomTabs } from 'src/components/custom-tabs';
import { api } from 'src/utils/api';
import { useAuthContext } from 'src/auth/hooks';

import { NotificationItem } from './notification-item';

// ----------------------------------------------------------------------

export function NotificationsDrawer({ sx, ...other }) {
  const drawer = useBoolean();
  const { authenticated } = useAuthContext();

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
          <IconButton color="primary" onClick={handleMarkAllAsRead}>
            <Iconify icon="eva:done-all-fill" />
          </IconButton>
        </Tooltip>
      )}

      <IconButton onClick={drawer.onFalse}>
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
        <Box component="ul" sx={{ p: 0, m: 0 }}>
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
        onClick={() => {
          drawer.onTrue();
          fetchNotifications();
        }}
        sx={sx}
        {...other}
      >
        <Badge badgeContent={totalUnRead} color="error">
          <SvgIcon>
            <path
              fill="currentColor"
              d="M18.75 9v.704c0 .845.24 1.671.692 2.374l1.108 1.723c1.011 1.574.239 3.713-1.52 4.21a25.794 25.794 0 0 1-14.06 0c-1.759-.497-2.531-2.636-1.52-4.21l1.108-1.723a4.393 4.393 0 0 0 .693-2.374V9c0-3.866 3.022-7 6.749-7s6.75 3.134 6.75 7"
              opacity="0.5"
            />
            <path
              fill="currentColor"
              d="M12.75 6a.75.75 0 0 0-1.5 0v4a.75.75 0 0 0 1.5 0zM7.243 18.545a5.002 5.002 0 0 0 9.513 0c-3.145.59-6.367.59-9.513 0"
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

        <Box sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button
            fullWidth
            size="medium"
            variant="outlined"
            component={Link}
            href={paths.dashboard.notifications}
            onClick={drawer.onFalse}
            sx={{ fontWeight: 800 }}
          >
            Open All Notifications
          </Button>
        </Box>
      </Drawer>
    </>
  );
}
