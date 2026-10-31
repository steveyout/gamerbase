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
import TextField from '@mui/material/TextField';
import InputAdornment from '@mui/material/InputAdornment';

import { Iconify } from 'src/components/iconify';
import { GAME_AVATARS } from 'src/utils/game-avatars';
import { getGravatarUrl } from 'src/utils/user-url';

// ----------------------------------------------------------------------

const CATEGORY_FILTERS = [
  { label: 'All (20 Free)', value: 'All' },
  { label: 'Cyber Bots (Robohash)', value: 'Cyber Bots' },
  { label: '8-Bit Arcade (Retro)', value: '8-Bit Arcade' },
  { label: 'Dark Fantasy (MonsterID)', value: 'Dark Fantasy' },
  { label: 'Tactical RPG (Wavatar)', value: 'Tactical RPG' },
  { label: 'Neon Synth (Identicon)', value: 'Neon Synth' },
];

export function GameAvatarPickerDialog({
  open,
  onClose,
  selectedAvatarUrl,
  onSelectAvatar,
  isLoading = false,
  title = 'Gaming Avatar Vault (20 Free Gravatars)',
  userEmail = '',
}) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [previewUrl, setPreviewUrl] = useState(selectedAvatarUrl || GAME_AVATARS[0].imageUrl);
  const [customEmailSeed, setCustomEmailSeed] = useState(userEmail || '');
  const [selectedCustomStyle, setSelectedCustomStyle] = useState('robohash');

  const filteredAvatars =
    activeCategory === 'All'
      ? GAME_AVATARS
      : GAME_AVATARS.filter((a) => a.category === activeCategory);

  const matchedPreset = GAME_AVATARS.find((a) => a.imageUrl === previewUrl);
  const currentPreview = matchedPreset || {
    name: 'Personal Gravatar',
    game: 'Gravatar Network',
    category: 'Custom Email Gravatar',
    flair: 'Verified Identity',
    badgeColor: '#00F0FF',
    imageUrl: previewUrl,
  };

  const handleGenerateCustomGravatar = (style) => {
    setSelectedCustomStyle(style);
    const generated = getGravatarUrl(customEmailSeed.trim() || userEmail || 'gamerbase-user', style, 240);
    setPreviewUrl(generated);
  };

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
          backgroundImage: 'radial-gradient(ellipse at top, rgba(0, 240, 255, 0.06), transparent 70%)',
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
              Select from 20 free Gravatars or generate a custom Gravatar directly from your email
            </Typography>
          </Box>
        </Stack>

        <IconButton onClick={onClose} size="small" sx={{ color: 'text.secondary' }}>
          <Iconify icon="mingcute:close-line" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ p: { xs: 2, sm: 3 } }}>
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
                bgcolor: 'background.neutral',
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
            Equip This Gravatar
          </Button>
        </Box>

        {/* Generate Custom From Email Seed */}
        <Card
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 2,
            border: '1px dashed',
            borderColor: 'primary.dark',
            bgcolor: 'rgba(0, 240, 255, 0.03)',
          }}
        >
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'primary.main', display: 'block', mb: 1 }}>
            GENERATE DYNAMIC GRAVATAR FROM YOUR EMAIL OR GAMER HANDLE:
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="center">
            <TextField
              size="small"
              fullWidth
              placeholder="Enter email or gamer tag (e.g. player@gamerbase.co)..."
              value={customEmailSeed}
              onChange={(e) => setCustomEmailSeed(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="solar:letter-bold" width={18} sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                ),
              }}
            />
            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ width: { xs: '100%', sm: 'auto' } }}>
              {[
                { label: 'Robot', style: 'robohash' },
                { label: '8-Bit', style: 'retro' },
                { label: 'Monster', style: 'monsterid' },
                { label: 'Wavatar', style: 'wavatar' },
                { label: 'Identicon', style: 'identicon' },
              ].map((item) => (
                <Chip
                  key={item.style}
                  label={item.label}
                  size="small"
                  clickable
                  color={selectedCustomStyle === item.style ? 'primary' : 'default'}
                  variant={selectedCustomStyle === item.style ? 'filled' : 'outlined'}
                  onClick={() => handleGenerateCustomGravatar(item.style)}
                  sx={{ fontWeight: 700, fontSize: 11 }}
                />
              ))}
            </Stack>
          </Stack>
        </Card>

        {/* Category Filter Chips */}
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
          {CATEGORY_FILTERS.map((cat) => {
            const isSelected = activeCategory === cat.value;
            return (
              <Chip
                key={cat.value}
                label={cat.label}
                clickable
                onClick={() => setActiveCategory(cat.value)}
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

        {/* 20 Gravatars Grid */}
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
                        bgcolor: 'background.neutral',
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
          Confirm Gravatar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
