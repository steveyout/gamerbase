'use client';

import { getAuthToken } from 'src/utils/api';

import { useState, useEffect } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import TextField from '@mui/material/TextField';
import Autocomplete from '@mui/material/Autocomplete';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import { alpha } from '@mui/material/styles';

import { Iconify, FlagIcon } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { countries } from 'src/assets/data/countries';
import { playNotificationSound } from 'src/utils/notification-sound';
import { PlaymateProfile } from './types';

// ----------------------------------------------------------------------

const POPULAR_GAMES_OPTIONS = [
  'PUBG: BATTLEGROUNDS',
  'Counter-Strike 2',
  'Valorant',
  'Apex Legends',
  'Call of Duty: Warzone',
  'Fortnite',
  'Tom Clancy\'s Rainbow Six Siege',
  'Overwatch 2',
  'Dota 2',
  'League of Legends',
  'Grand Theft Auto Online',
  'Helldivers 2',
  'Rust',
  'Rocket League',
  'Dead by Daylight',
  'Escape from Tarkov',
];

interface PlaymateProfileDialogProps {
  open: boolean;
  onClose: () => void;
  onSaved: (profile: PlaymateProfile) => void;
}

export function PlaymateProfileDialog({ open, onClose, onSaved }: PlaymateProfileDialogProps) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [country, setCountry] = useState('Global');
  const [countryCode, setCountryCode] = useState('GL');
  const [language, setLanguage] = useState('English');
  const [bio, setBio] = useState('');
  const [pubgId, setPubgId] = useState('');
  const [steamId, setSteamId] = useState('');
  const [riotId, setRiotId] = useState('');
  const [discordTag, setDiscordTag] = useState('');
  const [epicGamesId, setEpicGamesId] = useState('');
  const [xboxGamertag, setXboxGamertag] = useState('');
  const [psnId, setPsnId] = useState('');
  const [favoriteGames, setFavoriteGames] = useState<string[]>([
    'PUBG: BATTLEGROUNDS',
    'Counter-Strike 2',
  ]);
  const [playstyle, setPlaystyle] = useState('Casual');
  const [micPreferred, setMicPreferred] = useState(true);
  const [isLookingForSquad, setIsLookingForSquad] = useState(true);

  useEffect(() => {
    if (!open) return;

    setLoading(true);
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
    const token = getAuthToken();

    fetch(`${apiUrl}/squads/profile`, {
      headers: { Authorization: token ? `Bearer ${token}` : '' },
      credentials: 'include',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.profile) {
          const p = data.profile;
          if (p.country) setCountry(p.country);
          if (p.countryCode) setCountryCode(p.countryCode);
          if (p.language) setLanguage(p.language);
          if (p.bio) setBio(p.bio);
          if (p.pubgId) setPubgId(p.pubgId);
          if (p.steamId) setSteamId(p.steamId);
          if (p.riotId) setRiotId(p.riotId);
          if (p.discordTag) setDiscordTag(p.discordTag);
          if (p.epicGamesId) setEpicGamesId(p.epicGamesId);
          if (p.xboxGamertag) setXboxGamertag(p.xboxGamertag);
          if (p.psnId) setPsnId(p.psnId);
          if (Array.isArray(p.favoriteGames)) setFavoriteGames(p.favoriteGames);
          if (p.playstyle) setPlaystyle(p.playstyle);
          if (p.micPreferred !== undefined) setMicPreferred(p.micPreferred);
          if (p.isLookingForSquad !== undefined) setIsLookingForSquad(p.isLookingForSquad);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [open]);

  const handleCountryChange = (countryName: string) => {
    setCountry(countryName);
    const found = countries.find((c) => c.label.toLowerCase() === countryName.toLowerCase());
    setCountryCode(found ? found.code : 'GL');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const token = getAuthToken();

      const res = await fetch(`${apiUrl}/squads/profile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        credentials: 'include',
        body: JSON.stringify({
          country,
          countryCode,
          language,
          bio: bio.trim() || undefined,
          pubgId: pubgId.trim() || undefined,
          steamId: steamId.trim() || undefined,
          riotId: riotId.trim() || undefined,
          discordTag: discordTag.trim() || undefined,
          epicGamesId: epicGamesId.trim() || undefined,
          xboxGamertag: xboxGamertag.trim() || undefined,
          psnId: psnId.trim() || undefined,
          favoriteGames,
          playstyle,
          micPreferred,
          isLookingForSquad,
        }),
      });

      const data = await res.json();
      if (res.ok && data.profile) {
        toast.success('Your Gamer Tag profile has been saved!');
        playNotificationSound('reward');
        onSaved(data.profile);
        onClose();
      } else {
        toast.error(data.error || data.message || 'Failed to save profile');
      }
    } catch {
      toast.error('Network error saving gamer tags');
    } finally {
      setSaving(false);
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
          bgcolor: 'background.paper',
          backgroundImage: 'none',
        },
      }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ p: 2.5, pb: 2 }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Stack direction="row" alignItems="center" spacing={1.5}>
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1.5,
                  bgcolor: (t) => alpha(t.palette.warning.main, 0.15),
                  color: 'warning.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Iconify icon="solar:tag-bold" width={24} />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Manage Your Gamer Tags & Playmate Profile
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Save your PUBG, Steam, Riot & Discord tags so squadmates can add you with 1 click
                </Typography>
              </Box>
            </Stack>

            <IconButton onClick={onClose} sx={{ color: 'text.secondary' }}>
              <Iconify icon="solar:close-circle-bold" width={24} />
            </IconButton>
          </Stack>
        </DialogTitle>

        <DialogContent dividers sx={{ p: 2.5 }}>
          <Grid container spacing={2.5}>
            {/* Looking for Squad Toggle */}
            <Grid item xs={12}>
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 1.5,
                  bgcolor: (t) => alpha(t.palette.primary.main, 0.08),
                  border: '1px solid',
                  borderColor: (t) => alpha(t.palette.primary.main, 0.3),
                }}
              >
                <FormControlLabel
                  control={
                    <Switch
                      checked={isLookingForSquad}
                      onChange={(e) => setIsLookingForSquad(e.target.checked)}
                      color="primary"
                    />
                  }
                  label={
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Iconify icon="solar:radar-2-bold" width={20} sx={{ color: 'primary.main' }} />
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        Active Squad Radar: Show me in the Playmate Directory
                      </Typography>
                    </Stack>
                  }
                />
              </Box>
            </Grid>

            {/* In-Game IDs Section Header */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main' }}>
                🎮 IN-GAME TAGS & PLATFORM ACCOUNTS
              </Typography>
            </Grid>

            {/* PUBG ID */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="PUBG: BATTLEGROUNDS Player ID / Ign"
                placeholder="e.g. 593849182 or GhostSniper_007"
                value={pubgId}
                onChange={(e) => setPubgId(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <Iconify icon="solar:gamepad-bold" width={20} sx={{ mr: 1, color: '#FF7700' }} />
                  ),
                }}
              />
            </Grid>

            {/* Riot ID */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Riot ID (Valorant / League)"
                placeholder="e.g. JettMain#NA1"
                value={riotId}
                onChange={(e) => setRiotId(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <Iconify icon="solar:target-bold" width={20} sx={{ mr: 1, color: '#EB0029' }} />
                  ),
                }}
              />
            </Grid>

            {/* Steam ID */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Steam Friend Code / Profile URL"
                placeholder="e.g. 102938475 or /id/gamerpro"
                value={steamId}
                onChange={(e) => setSteamId(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <Iconify icon="solar:laptop-bold" width={20} sx={{ mr: 1, color: 'text.secondary' }} />
                  ),
                }}
              />
            </Grid>

            {/* Discord Tag */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Discord Username / Tag"
                placeholder="e.g. @pro_gamer"
                value={discordTag}
                onChange={(e) => setDiscordTag(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <Iconify icon="solar:chat-round-line-bold" width={20} sx={{ mr: 1, color: '#5865F2' }} />
                  ),
                }}
              />
            </Grid>

            {/* Location & Language */}
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'primary.main', mt: 1 }}>
                🌍 REGION, LANGUAGE & COMM PREFERENCE
              </Typography>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Autocomplete
                options={['Global', ...countries.filter((c) => c.label).map((c) => c.label)]}
                value={country}
                onChange={(_, newValue) => handleCountryChange(newValue || 'Global')}
                renderOption={(props, option) => {
                  const countryItem = countries.find((c) => c.label === option);
                  return (
                    <li {...props} key={option}>
                      {countryItem?.code ? (
                        <FlagIcon code={countryItem.code} sx={{ mr: 1, width: 20, height: 20, borderRadius: '50%' }} />
                      ) : (
                        <Iconify icon="solar:global-bold" width={20} sx={{ mr: 1 }} />
                      )}
                      {option}
                    </li>
                  );
                }}
                renderInput={(params) => <TextField {...params} label="Your Country / Region" />}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Preferred Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                placeholder="e.g. English, German, Spanish, Arabic"
              />
            </Grid>

            {/* Favorite Games Autocomplete */}
            <Grid item xs={12}>
              <Autocomplete
                multiple
                freeSolo
                options={POPULAR_GAMES_OPTIONS}
                value={favoriteGames}
                onChange={(_, newValue) => setFavoriteGames(newValue)}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip {...getTagProps({ index })} key={option} label={option} size="small" />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Favorite Multiplayer Games"
                    placeholder="Add games you actively play..."
                  />
                )}
              />
            </Grid>

            {/* Bio */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Short Bio / Gaming Playstyle"
                placeholder="e.g. PUBG aggressive fragger, active daily evenings UTC, high comms."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
              />
            </Grid>

            {/* Mic Switch */}
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={micPreferred}
                    onChange={(e) => setMicPreferred(e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    I have a working microphone and prefer voice comms
                  </Typography>
                }
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, bgcolor: (t) => alpha((t.palette.background as any).neutral, 0.4) }}>
          <Button variant="outlined" color="inherit" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={saving || loading}
            startIcon={<Iconify icon="solar:check-circle-bold" />}
            sx={{ fontWeight: 800, px: 3 }}
          >
            {saving ? 'Saving...' : 'Save Gamer Tags'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
