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
import MenuItem from '@mui/material/MenuItem';
import Autocomplete from '@mui/material/Autocomplete';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import { alpha, useTheme } from '@mui/material/styles';

import { Iconify, FlagIcon } from 'src/components/iconify';
import { toast } from 'src/components/snackbar';
import { countries } from 'src/assets/data/countries';
import { playNotificationSound } from 'src/utils/notification-sound';
import { SquadRoom } from './types';

// ----------------------------------------------------------------------

const POPULAR_MULTIPLAYER_GAMES = [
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

const POPULAR_LANGUAGES = [
  'English',
  'German',
  'French',
  'Spanish',
  'Arabic',
  'Turkish',
  'Japanese',
  'Korean',
  'Portuguese',
  'Russian',
  'Hindi',
  'Italian',
  'Polish',
  'Chinese',
  'Any',
];

const PLATFORMS = ['Crossplay', 'PC', 'PlayStation', 'Xbox', 'Mobile'];
const PLAYSTYLES = ['Casual', 'Ranked / Competitive', 'Scrims / Tournaments', 'Learning / Chill'];
const VOICE_CHANNELS = ['In-Game', 'Discord', 'TeamSpeak', 'No Voice'];

interface CreateSquadDialogProps {
  open: boolean;
  onClose: () => void;
  onRoomCreated?: (room: SquadRoom) => void;
  defaultGameName?: string;
  defaultInGameId?: string;
  defaultDiscordTag?: string;
  defaultCountry?: string;
  defaultLanguage?: string;
}

export function CreateSquadDialog({
  open,
  onClose,
  onRoomCreated,
  defaultGameName = 'PUBG: BATTLEGROUNDS',
  defaultInGameId = '',
  defaultDiscordTag = '',
  defaultCountry = 'Global',
  defaultLanguage = 'English',
}: CreateSquadDialogProps) {
  const theme = useTheme();

  const [gameName, setGameName] = useState(defaultGameName || 'PUBG: BATTLEGROUNDS');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [country, setCountry] = useState(defaultCountry || 'Global');
  const [countryCode, setCountryCode] = useState('GL');
  const [language, setLanguage] = useState(defaultLanguage || 'English');
  const [platform, setPlatform] = useState('Crossplay');
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [playstyle, setPlaystyle] = useState('Ranked / Competitive');
  const [micRequired, setMicRequired] = useState(true);
  const [voiceChannel, setVoiceChannel] = useState('In-Game');
  const [hostInGameId, setHostInGameId] = useState(defaultInGameId);
  const [hostDiscordTag, setHostDiscordTag] = useState(defaultDiscordTag);
  const [roomCode, setRoomCode] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (defaultGameName) {
      setGameName(defaultGameName);
    }
  }, [defaultGameName]);

  const applyTitlePreset = (preset: string) => {
    setTitle(`${gameName} - ${preset}`);
  };

  const handleCountryChange = (countryName: string) => {
    setCountry(countryName);
    const found = countries.find((c) => c.label.toLowerCase() === countryName.toLowerCase());
    setCountryCode(found ? found.code : 'GL');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!gameName.trim()) {
      toast.error('Please select or specify a game');
      return;
    }

    if (!title.trim() || title.length < 3) {
      toast.error('Please enter a room title (minimum 3 characters)');
      return;
    }

    setSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const token = getAuthToken();

      const res = await fetch(`${apiUrl}/squads/rooms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
        credentials: 'include',
        body: JSON.stringify({
          gameName: gameName.trim(),
          title: title.trim(),
          description: description.trim() || undefined,
          country,
          countryCode,
          language,
          platform,
          maxPlayers: Number(maxPlayers),
          micRequired,
          voiceChannel,
          playstyle,
          hostInGameId: hostInGameId.trim() || undefined,
          hostDiscordTag: hostDiscordTag.trim() || undefined,
          roomCode: roomCode.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (res.ok && data.room) {
        toast.success('Squad lobby created successfully! Ready for players.');
        playNotificationSound('reward');
        if (onRoomCreated) onRoomCreated(data.room);
        onClose();
      } else {
        toast.error(data.error || data.message || 'Failed to create squad room');
      }
    } catch {
      toast.error('Network error creating squad room');
    } finally {
      setSubmitting(false);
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
                  bgcolor: (t) => alpha(t.palette.primary.main, 0.15),
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Iconify icon="solar:users-group-two-rounded-bold" width={24} />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800 }}>
                  Host a Squad Lobby / Room
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Categorize by game, country & language for teammates with matching gamer IDs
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
            {/* Game Selector */}
            <Grid item xs={12} sm={6}>
              <Autocomplete
                freeSolo
                options={POPULAR_MULTIPLAYER_GAMES}
                value={gameName}
                onInputChange={(_, newValue) => setGameName(newValue)}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    required
                    label="Game Title (e.g. PUBG, CS2, Valorant)"
                    placeholder="Choose or type any game..."
                  />
                )}
              />
            </Grid>

            {/* Platform Selector */}
            <Grid item xs={12} sm={6}>
              <TextField
                select
                fullWidth
                label="Platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
              >
                {PLATFORMS.map((p) => (
                  <MenuItem key={p} value={p}>
                    {p}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Room Title */}
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                label="Room Title / Objective"
                placeholder="e.g. PUBG Ranked Squad Push to Ace - English / High KD"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                helperText="Give players a clear idea of your goal, role needed, or rank"
              />

              {/* Quick Presets */}
              <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mt: 1 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary', my: 'auto', mr: 0.5 }}>
                  Quick presets:
                </Typography>
                {['Ranked Push to High Tier', 'Casual Chill & Daily Quests', 'Looking for Sniper / Fragger', 'Custom Room / Scrims'].map(
                  (preset) => (
                    <Chip
                      key={preset}
                      size="small"
                      label={preset}
                      onClick={() => applyTitlePreset(preset)}
                      sx={{ fontSize: '0.72rem', cursor: 'pointer' }}
                    />
                  )
                )}
              </Stack>
            </Grid>

            {/* Country & Language */}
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
                renderInput={(params) => (
                  <TextField {...params} required label="Country / Region" />
                )}
              />
            </Grid>

            {/* Language Spoken */}
            <Grid item xs={12} sm={6}>
              <Autocomplete
                freeSolo
                options={POPULAR_LANGUAGES}
                value={language}
                onInputChange={(_, newValue) => setLanguage(newValue)}
                renderInput={(params) => (
                  <TextField {...params} required label="Language Spoken" />
                )}
              />
            </Grid>

            {/* Squad Slots & Playstyle */}
            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label="Max Squad Slots"
                value={maxPlayers}
                onChange={(e) => setMaxPlayers(Number(e.target.value))}
              >
                <MenuItem value={2}>2 Players (Duo)</MenuItem>
                <MenuItem value={3}>3 Players (Trio)</MenuItem>
                <MenuItem value={4}>4 Players (Squad)</MenuItem>
                <MenuItem value={5}>5 Players (Full Stack)</MenuItem>
                <MenuItem value={8}>8 Players (Custom/Scrims)</MenuItem>
              </TextField>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label="Playstyle"
                value={playstyle}
                onChange={(e) => setPlaystyle(e.target.value)}
              >
                {PLAYSTYLES.map((ps) => (
                  <MenuItem key={ps} value={ps}>
                    {ps}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                select
                fullWidth
                label="Voice Comms Channel"
                value={voiceChannel}
                onChange={(e) => setVoiceChannel(e.target.value)}
              >
                {VOICE_CHANNELS.map((vc) => (
                  <MenuItem key={vc} value={vc}>
                    {vc}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            {/* Mic Switch */}
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={micRequired}
                    onChange={(e) => setMicRequired(e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <Iconify icon={micRequired ? 'solar:microphone-3-bold' : 'solar:microphone-slash-bold'} />
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      Microphone Required (Teammates must be able to communicate)
                    </Typography>
                  </Stack>
                }
              />
            </Grid>

            {/* Gamer ID & Discord Info */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                label="Your In-Game ID / Gamer Tag *"
                placeholder="e.g. PUBG ID, Steam Friend Code, Riot ID"
                value={hostInGameId}
                onChange={(e) => setHostInGameId(e.target.value)}
                helperText="Teammates can copy this with 1-click in the lobby"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Your Discord Tag (Optional)"
                placeholder="e.g. @player_gg"
                value={hostDiscordTag}
                onChange={(e) => setHostDiscordTag(e.target.value)}
              />
            </Grid>

            {/* Custom Room Code / In-Game Password */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="In-Game Custom Match Code / Password (Optional)"
                placeholder="e.g. PUBG custom room password"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value)}
              />
            </Grid>

            {/* Description */}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Additional Notes / Rules"
                placeholder="e.g. KD 2.0+, be respectful, no toxic behavior"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, bgcolor: (t) => alpha((t.palette.background as any).neutral, 0.4) }}>
          <Button variant="outlined" color="inherit" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={submitting}
            startIcon={<Iconify icon="solar:rocket-bold" />}
            sx={{ fontWeight: 800, px: 3 }}
          >
            {submitting ? 'Creating Squad...' : 'Open Squad Lobby'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
