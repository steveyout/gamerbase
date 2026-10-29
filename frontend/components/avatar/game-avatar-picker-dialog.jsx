'use client';

import { useState } from 'react';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Unstable_Grid2';
import CardActionArea from '@mui/material/CardActionArea';
import Card from '@mui/material/Card';
import IconButton from '@mui/material/IconButton';
import CircularProgress from '@mui/material/CircularProgress';

import { Iconify } from 'src/components/iconify';
import { GAME_AVATARS } from 'src/utils/game-avatars';

// ----------------------------------------------------------------------

export function GameAvatarPickerDialog({
  open,
  onClose,
  selectedAvatarUrl,
  onSelectAvatar,
  isLoading = false,
  title = 'Gaming Avatar Vault',
}) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [previewUrl, setPreviewUrl] = useState(selectedAvatarUrl || GAME_AVATARS[0].imageUrl);

  const categories = ['All', ...new Set(GAME_AVATARS.map((a) => a.game))];

  const filteredAvatars =
    activeCategory === 'All'
      ? GAME_AVATARS
      : GAME_AVATARS.filter((a) => a.game === activeCategory);

  const currentPreview = GAME_AVATARS.find((a) => a.imageUrl === previewUrl) || GAME_AVATARS[0];

  const handleConfirm = () => {
    onSelectAvatar(previewUrl);
    if (!isLoading) {
      onClose();
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2.5,
          bgcolor: 'background.default',
          backgroundImage: 'radial-gradient(ellipse at top, rgba(0, 240, 255, 0.05), transparent 70%)',
          border: '1px solid',
          borderColor: 'divider',
        },
      }}
    >
      <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Box
            sx={{
              width: 38,
              height: 38,
              borderRadius: 1.5,
              bgcolor: 'rgba(0, 240, 255, 0.12)',
              color: '#00F0FF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Iconify icon="solar:gamepad-bold" width={22} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              {title}
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Choose your official game character identity for leaderboard rankings and discussions
            </Typography>
          </Box>
        </Stack>

        <IconButton onClick={onClose} size="small" sx={{ color: 'text.secondary' }}>
          <Iconify icon="mingcute:close-line" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: 3 }}>
        {/* Active Character Showcase Banner */}
        <Box
          sx={{
            mb: 3,
            p: 2.5,
            borderRadius: 2,
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={2.5} alignItems="center">
            <Avatar
              src={currentPreview.imageUrl}
              alt={currentPreview.name}
              sx={{
                width: 68,
                height: 68,
                border: `3px solid ${currentPreview.badgeColor}`,
                boxShadow: `0 0 16px ${currentPreview.badgeColor}40`,
              }}
            />
            <Box>
              <Stack direction="row" spacing={1} alignItems="center">
                <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                  {currentPreview.name}
                </Typography>
                <Chip
                  label={currentPreview.flair}
                  size="small"
                  sx={{
                    height: 22,
                    fontSize: 11,
                    fontWeight: 700,
                    bgcolor: `${currentPreview.badgeColor}20`,
                    color: currentPreview.badgeColor,
                    border: `1px solid ${currentPreview.badgeColor}50`,
                  }}
                />
              </Stack>
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
                {currentPreview.game} • <Box component="span" sx={{ color: 'primary.light' }}>{currentPreview.category}</Box>
              </Typography>
            </Box>
          </Stack>

          <Button
            variant="contained"
            color="primary"
            onClick={handleConfirm}
            disabled={isLoading}
            startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : <Iconify icon="solar:check-circle-bold" />}
            sx={{ fontWeight: 800, px: 3 }}
          >
            Equip This Avatar
          </Button>
        </Box>

        {/* Game Filter Chips */}
        <Stack
          direction="row"
          spacing={1}
          sx={{
            mb: 2.5,
            overflowX: 'auto',
            pb: 0.5,
            '&::-webkit-scrollbar': { height: 4 },
          }}
        >
          {categories.map((cat) => {
            const isSelected = activeCategory === cat;
            return (
              <Chip
                key={cat}
                label={cat}
                clickable
                onClick={() => setActiveCategory(cat)}
                variant={isSelected ? 'filled' : 'outlined'}
                color={isSelected ? 'primary' : 'default'}
                sx={{
                  fontWeight: isSelected ? 800 : 500,
                  fontSize: 12,
                  borderRadius: 1.5,
                }}
              />
            );
          })}
        </Stack>

        {/* Avatars Grid */}
        <Grid container spacing={2}>
          {filteredAvatars.map((avatar) => {
            const isChosen = previewUrl === avatar.imageUrl;
            return (
              <Grid xs={6} sm={4} md={3} key={avatar.id}>
                <Card
                  sx={{
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: isChosen ? avatar.badgeColor : 'rgba(255, 255, 255, 0.08)',
                    bgcolor: isChosen ? `${avatar.badgeColor}12` : 'background.paper',
                    transition: 'all 0.2s ease',
                    transform: isChosen ? 'scale(1.02)' : 'none',
                    boxShadow: isChosen ? `0 0 14px ${avatar.badgeColor}33` : 'none',
                    '&:hover': {
                      borderColor: avatar.badgeColor,
                    },
                  }}
                >
                  <CardActionArea
                    onClick={() => setPreviewUrl(avatar.imageUrl)}
                    sx={{ p: 2, textAlign: 'center' }}
                  >
                    <Avatar
                      src={avatar.imageUrl}
                      alt={avatar.name}
                      sx={{
                        width: 56,
                        height: 56,
                        mx: 'auto',
                        mb: 1.5,
                        border: `2px solid ${avatar.badgeColor}`,
                      }}
                    />
                    <Typography
                      variant="subtitle2"
                      noWrap
                      sx={{ fontWeight: 800, fontSize: 13 }}
                    >
                      {avatar.name}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary', display: 'block', fontSize: 11 }}
                      noWrap
                    >
                      {avatar.game}
                    </Typography>
                    <Chip
                      label={avatar.flair}
                      size="small"
                      sx={{
                        mt: 1,
                        height: 18,
                        fontSize: 9.5,
                        fontWeight: 700,
                        bgcolor: `${avatar.badgeColor}15`,
                        color: avatar.badgeColor,
                      }}
                    />
                  </CardActionArea>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} color="inherit">
          Close
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={handleConfirm}
          disabled={isLoading}
          sx={{ fontWeight: 800 }}
        >
          Confirm Avatar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
