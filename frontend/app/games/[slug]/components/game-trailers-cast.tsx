'use client';

import { useState } from 'react';
import NextLink from 'next/link';
import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';
import Paper from '@mui/material/Paper';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import TextField from '@mui/material/TextField';
import MenuItem from '@mui/material/MenuItem';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import CircularProgress from '@mui/material/CircularProgress';

import PlayCircleFilledWhiteIcon from '@mui/icons-material/PlayCircleFilledWhite';
import MovieFilterIcon from '@mui/icons-material/MovieFilter';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
import PostAddIcon from '@mui/icons-material/PostAdd';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { getSafeGameBanner } from '@/utils/game-image';

export interface GameTrailerItem {
  id: string;
  title: string;
  youtubeId: string;
  duration: string;
  type: 'Official Trailer' | 'Gameplay Showcase' | 'Technical Breakdown' | 'Launch Trailer' | 'Official Gameplay' | 'PC Tech Showcase' | 'Story & Lore Trailer' | string;
  resolution: string;
  views?: string;
}

export interface VoiceCastMemberItem {
  id: string;
  characterName: string;
  actorName: string;
  actorSlug?: string;
  role?: string;
  roleType?: string;
  avatarUrl?: string;
  notableWorks?: string;
  language?: string;
}

interface GameTrailersAndCastProps {
  trailers?: GameTrailerItem[];
  voiceCast?: VoiceCastMemberItem[];
  gameTitle: string;
  gameSlug?: string;
}

export function GameTrailersAndCast({ trailers = [], voiceCast = [], gameTitle, gameSlug }: GameTrailersAndCastProps) {
  const [trailersList, setTrailersList] = useState<GameTrailerItem[]>(Array.isArray(trailers) ? trailers : []);
  const [castList, setCastList] = useState<VoiceCastMemberItem[]>(Array.isArray(voiceCast) ? voiceCast : []);
  const [selectedTrailerIndex, setSelectedTrailerIndex] = useState(0);

  // Contribution Dialog State
  const [openContribute, setOpenContribute] = useState(false);
  const [contribType, setContribType] = useState<'voice_cast' | 'trailer'>('voice_cast');
  const [submitting, setSubmitting] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // Form Fields
  const [characterName, setCharacterName] = useState('');
  const [actorName, setActorName] = useState('');
  const [roleType, setRoleType] = useState('Lead Protagonist');
  const [actorAvatarUrl, setActorAvatarUrl] = useState('');
  const [notableWorks, setNotableWorks] = useState('');

  const [trailerTitle, setTrailerTitle] = useState('');
  const [youtubeId, setYoutubeId] = useState('');
  const [trailerType, setTrailerType] = useState('Official Gameplay');
  const [duration, setDuration] = useState('2:30');
  const [sourceUrl, setSourceUrl] = useState('');

  const activeTrailer = trailersList[selectedTrailerIndex] || trailersList[0];

  const getRoleColor = (role?: string): 'primary' | 'secondary' | 'error' | 'info' | 'warning' => {
    switch (role) {
      case 'Lead':
      case 'Lead Protagonist':
        return 'primary';
      case 'Antagonist':
      case 'Main Antagonist':
      case 'Iconic Boss / Lore':
        return 'error';
      case 'Narrator':
        return 'info';
      case 'Supporting':
      case 'Major Supporting':
        return 'warning';
      default:
        return 'secondary';
    }
  };

  const handleOpenContribute = (initialType?: 'voice_cast' | 'trailer') => {
    if (initialType) setContribType(initialType);
    setOpenContribute(true);
  };

  const handleCloseContribute = () => {
    if (!submitting) {
      setOpenContribute(false);
    }
  };

  const handleSubmitContribution = async () => {
    const slug = gameSlug || gameTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    if (contribType === 'voice_cast') {
      if (!characterName.trim() || !actorName.trim()) {
        setSnackbar({ open: true, message: 'Please enter both the character name and actor name.', severity: 'error' });
        return;
      }
    } else {
      if (!trailerTitle.trim() || !youtubeId.trim()) {
        setSnackbar({ open: true, message: 'Please enter both the trailer title and YouTube URL/ID.', severity: 'error' });
        return;
      }
    }

    setSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1';
      const res = await fetch(`${apiUrl}/games/${encodeURIComponent(slug)}/contribute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contributionType: contribType,
          characterName: characterName.trim(),
          actorName: actorName.trim(),
          roleType,
          actorAvatarUrl: actorAvatarUrl.trim() || undefined,
          trailerTitle: trailerTitle.trim(),
          youtubeId: youtubeId.trim(),
          trailerType,
          duration: duration.trim() || '2:30',
          sourceUrl: sourceUrl.trim() || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit contribution');
      }

      // Optimistic update
      if (contribType === 'voice_cast') {
        const newCastMember: VoiceCastMemberItem = {
          id: `contrib-${Date.now()}`,
          characterName: characterName.trim(),
          actorName: actorName.trim(),
          roleType,
          avatarUrl: actorAvatarUrl.trim() || `https://ui-avatars.com/api/?name=${encodeURIComponent(actorName.trim())}&background=0284c7&color=fff&size=256&bold=true`,
          notableWorks: notableWorks.trim() || undefined,
        };
        setCastList((prev) => [...prev, newCastMember]);
      } else {
        let cleanYtId = youtubeId.trim();
        if (cleanYtId.includes('v=')) {
          cleanYtId = cleanYtId.split('v=')[1]?.split('&')[0] || cleanYtId;
        } else if (cleanYtId.includes('youtu.be/')) {
          cleanYtId = cleanYtId.split('youtu.be/')[1]?.split('?')[0] || cleanYtId;
        }
        const newTrailer: GameTrailerItem = {
          id: `contrib-${Date.now()}`,
          title: trailerTitle.trim(),
          youtubeId: cleanYtId,
          type: trailerType,
          duration: duration.trim() || '2:30',
          resolution: '4K 60FPS',
        };
        setTrailersList((prev) => [...prev, newTrailer]);
      }

      setSnackbar({
        open: true,
        message: `Thank you! Your contribution for ${gameTitle} has been published successfully.`,
        severity: 'success',
      });

      // Reset fields
      setCharacterName('');
      setActorName('');
      setActorAvatarUrl('');
      setNotableWorks('');
      setTrailerTitle('');
      setYoutubeId('');
      setSourceUrl('');
      setOpenContribute(false);
    } catch (err: any) {
      setSnackbar({ open: true, message: err.message || 'Error submitting contribution', severity: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ mb: 5 }}>
      {/* Official Trailers & Gameplay Showcase */}
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 2.5, md: 3.5 },
          mb: 4,
          borderRadius: 3,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={1.5}
          sx={{ mb: 2.5 }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <MovieFilterIcon color="primary" sx={{ fontSize: 28 }} />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 900 }}>
                Official Trailers & Gameplay Showcase
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Watch high-bitrate 4K trailers, raw gameplay capture, and PC technical breakdowns for {gameTitle}.
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            {trailersList.length > 0 && (
              <Chip
                label={`${trailersList.length} Video${trailersList.length > 1 ? 's' : ''} Available`}
                color="primary"
                variant="outlined"
                size="small"
                sx={{ fontWeight: 800 }}
              />
            )}
            <Button
              size="small"
              variant="contained"
              color="primary"
              startIcon={<PostAddIcon sx={{ fontSize: 18 }} />}
              onClick={() => handleOpenContribute('trailer')}
              sx={{ fontWeight: 800, textTransform: 'none', whiteSpace: 'nowrap' }}
            >
              Add Trailer
            </Button>
          </Stack>
        </Stack>

        {trailersList.length > 0 && activeTrailer ? (
          <Grid container spacing={3}>
            {/* Main Embedded Player */}
            <Grid item xs={12} md={8}>
              <Box
                sx={{
                  position: 'relative',
                  width: '100%',
                  pt: '56.25%', // 16:9 aspect ratio
                  borderRadius: 2.5,
                  overflow: 'hidden',
                  bgcolor: '#000',
                  border: '1px solid rgba(255,255,255,0.12)',
                  boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
                }}
              >
                <Box
                  component="iframe"
                  src={`https://www.youtube-nocookie.com/embed/${activeTrailer.youtubeId}?rel=0&modestbranding=1`}
                  title={activeTrailer.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    border: 0,
                  }}
                />
              </Box>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                spacing={1}
                sx={{ mt: 2 }}
              >
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 900 }}>
                    {activeTrailer.title}
                  </Typography>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }} flexWrap="wrap" useFlexGap>
                    <Chip
                      label={activeTrailer.type}
                      size="small"
                      color="primary"
                      sx={{ height: 22, fontSize: '0.7rem', fontWeight: 800 }}
                    />
                    <Chip
                      label={activeTrailer.resolution}
                      size="small"
                      variant="outlined"
                      sx={{ height: 22, fontSize: '0.7rem', fontWeight: 800 }}
                    />
                    {activeTrailer.views && (
                      <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                        • {activeTrailer.views}
                      </Typography>
                    )}
                  </Stack>
                </Box>
              </Stack>
            </Grid>

            {/* Playlist Selector */}
            <Grid item xs={12} md={4}>
              <Typography
                variant="overline"
                sx={{ color: 'text.secondary', fontWeight: 800, display: 'block', mb: 1.5 }}
              >
                Select Trailer / Featurette
              </Typography>
              <Stack spacing={1.5}>
                {trailersList.map((trailer, idx) => {
                  const isSelected = idx === selectedTrailerIndex;
                  return (
                    <Paper
                      key={trailer.id || `trailer-${idx}`}
                      variant="outlined"
                      onClick={() => setSelectedTrailerIndex(idx)}
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        borderColor: isSelected ? 'primary.main' : 'divider',
                        bgcolor: isSelected ? 'rgba(0, 230, 118, 0.08)' : 'background.neutral',
                        '&:hover': {
                          borderColor: 'primary.main',
                          transform: 'translateY(-2px)',
                        },
                      }}
                    >
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Box
                          sx={{
                            position: 'relative',
                            width: 96,
                            height: 58,
                            borderRadius: 1.5,
                            overflow: 'hidden',
                            flexShrink: 0,
                            bgcolor: '#000',
                          }}
                        >
                          <Box
                            component="img"
                            src={`https://i.ytimg.com/vi/${trailer.youtubeId}/mqdefault.jpg`}
                            alt={trailer.title}
                            loading="lazy"
                            onError={(e: React.SyntheticEvent<HTMLImageElement>) => {
                              const img = e.currentTarget;
                              if (img.dataset.fallbackApplied === '2') return;
                              if (img.dataset.fallbackApplied !== '1') {
                                img.dataset.fallbackApplied = '1';
                                img.src = `https://i.ytimg.com/vi/${trailer.youtubeId}/hqdefault.jpg`;
                              } else {
                                img.dataset.fallbackApplied = '2';
                                img.src = getSafeGameBanner(null, gameTitle || trailer.title);
                              }
                            }}
                            sx={{ width: '100%', height: '100%', objectFit: 'cover', opacity: isSelected ? 1 : 0.8 }}
                          />
                          <PlayCircleFilledWhiteIcon
                            sx={{
                              position: 'absolute',
                              top: '50%',
                              left: '50%',
                              transform: 'translate(-50%, -50%)',
                              color: isSelected ? 'primary.main' : '#fff',
                              fontSize: 26,
                              filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.8))',
                            }}
                          />
                        </Box>

                        <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                          <Typography
                            variant="subtitle2"
                            sx={{
                              fontWeight: 800,
                              fontSize: '0.82rem',
                              lineHeight: 1.3,
                              display: '-webkit-box',
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: 'vertical',
                              overflow: 'hidden',
                              color: isSelected ? 'primary.main' : 'text.primary',
                            }}
                          >
                            {trailer.title}
                          </Typography>
                          <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                              {trailer.duration}
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.disabled' }}>
                              •
                            </Typography>
                            <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                              {trailer.type}
                            </Typography>
                          </Stack>
                        </Box>
                      </Stack>
                    </Paper>
                  );
                })}
              </Stack>
            </Grid>
          </Grid>
        ) : (
          <Box sx={{ p: 4, textAlign: 'center', bgcolor: 'background.neutral', borderRadius: 2 }}>
            <MovieFilterIcon sx={{ fontSize: 44, color: 'text.secondary', mb: 1, opacity: 0.6 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              Trailers Pending Official Release Link
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 460, mx: 'auto', mt: 0.5, mb: 2 }}>
              Know of an official 4K launch gameplay video or trailer for {gameTitle}? Add it directly to enrich the platform!
            </Typography>
            <Button
              variant="outlined"
              color="primary"
              startIcon={<PostAddIcon />}
              onClick={() => handleOpenContribute('trailer')}
              sx={{ fontWeight: 800, textTransform: 'none' }}
            >
              Contribute Trailer
            </Button>
          </Box>
        )}
      </Paper>

      {/* Voice Cast & Characters Section */}
      <Paper
        variant="outlined"
        sx={{
          p: { xs: 2.5, md: 3.5 },
          borderRadius: 3,
          bgcolor: 'background.paper',
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          spacing={1.5}
          sx={{ mb: 2.5 }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <RecordVoiceOverIcon color="secondary" sx={{ fontSize: 28 }} />
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 900 }}>
                Voice Cast & Principal Characters
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Featured voice actors, motion-capture performers, and key characters in {gameTitle}.
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="center">
            {castList.length > 0 && (
              <Chip
                label={`${castList.length} Cast Member${castList.length > 1 ? 's' : ''}`}
                color="secondary"
                variant="outlined"
                size="small"
                sx={{ fontWeight: 800 }}
              />
            )}
            <Button
              size="small"
              variant="contained"
              color="secondary"
              startIcon={<PostAddIcon sx={{ fontSize: 18 }} />}
              onClick={() => handleOpenContribute('voice_cast')}
              sx={{ fontWeight: 800, textTransform: 'none', whiteSpace: 'nowrap' }}
            >
              Add Voice Actor
            </Button>
          </Stack>
        </Stack>

        {castList.length > 0 ? (
          <Grid container spacing={2}>
            {castList.map((member) => {
              const displayRole = member.roleType || member.role || 'Cast Member';
              // Use real headshot avatar URL directly; fallback to clean initial badge instead of robot Gravatar or stock photos
              const avatarSrc =
                member.avatarUrl &&
                !member.avatarUrl.includes('gravatar.com') &&
                !member.avatarUrl.includes('images.unsplash.com')
                  ? member.avatarUrl
                  : `https://ui-avatars.com/api/?name=${encodeURIComponent(member.actorName)}&background=0284c7&color=fff&size=256&bold=true`;

              const actorSlug =
                member.actorSlug ||
                member.actorName
                  .normalize('NFKD')
                  .replace(/[\u0300-\u036f]/g, '')
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '-')
                  .replace(/(^-|-$)+/g, '');

              return (
                <Grid item xs={12} sm={6} md={4} key={member.id}>
                  <Paper
                    component={NextLink}
                    href={`/voice-actors/${actorSlug}/`}
                    variant="outlined"
                    sx={{
                      display: 'block',
                      textDecoration: 'none',
                      color: 'inherit',
                      p: 2,
                      height: '100%',
                      borderRadius: 2.5,
                      bgcolor: 'background.neutral',
                      transition: 'all 0.2s',
                      '&:hover': {
                        borderColor: 'secondary.main',
                        transform: 'translateY(-2px)',
                        boxShadow: 4,
                      },
                    }}
                  >
                    <Stack direction="row" spacing={2} alignItems="flex-start">
                      <Avatar
                        src={avatarSrc}
                        alt={member.actorName}
                        sx={{
                          width: 58,
                          height: 58,
                          border: '2px solid',
                          borderColor: 'secondary.main',
                          bgcolor: 'background.paper',
                          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        }}
                      >
                        {member.actorName.charAt(0)}
                      </Avatar>
                      <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          spacing={1}
                          sx={{ mb: 0.5 }}
                        >
                          <Chip
                            label={displayRole}
                            size="small"
                            color={getRoleColor(displayRole)}
                            sx={{ height: 20, fontSize: '0.65rem', fontWeight: 900 }}
                          />
                        </Stack>
                        <Typography variant="subtitle1" sx={{ fontWeight: 900, lineHeight: 1.25 }}>
                          {member.characterName}
                        </Typography>
                        <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 700, mt: 0.25 }}>
                          Voiced by {member.actorName}
                        </Typography>
                        {member.notableWorks && (
                          <Typography
                            variant="caption"
                            sx={{
                              color: 'text.secondary',
                              display: 'block',
                              mt: 0.75,
                              lineHeight: 1.4,
                            }}
                          >
                            Notable: {member.notableWorks}
                          </Typography>
                        )}
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'secondary.main',
                            fontWeight: 700,
                            display: 'block',
                            mt: 0.75,
                          }}
                        >
                          View Biography &amp; Credits →
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        ) : (
          <Box sx={{ p: 4, textAlign: 'center', bgcolor: 'background.neutral', borderRadius: 2 }}>
            <RecordVoiceOverIcon sx={{ fontSize: 44, color: 'text.secondary', mb: 1, opacity: 0.6 }} />
            <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
              Voice Cast Credits Under Verification
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary', maxWidth: 460, mx: 'auto', mt: 0.5, mb: 2 }}>
              Are you familiar with the voice actors or motion capture talent in {gameTitle}? Help the gaming community by contributing verified credits!
            </Typography>
            <Button
              variant="outlined"
              color="secondary"
              startIcon={<PostAddIcon />}
              onClick={() => handleOpenContribute('voice_cast')}
              sx={{ fontWeight: 800, textTransform: 'none' }}
            >
              Contribute Voice Actor
            </Button>
          </Box>
        )}
      </Paper>

      {/* Community Contribution Dialog */}
      <Dialog
        open={openContribute}
        onClose={handleCloseContribute}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 2.5 } }}
      >
        <DialogTitle sx={{ fontWeight: 900, pb: 1 }}>
          Contribute to {gameTitle} Media Intel
        </DialogTitle>
        <DialogContent dividers>
          <Tabs
            value={contribType}
            onChange={(e, val) => setContribType(val)}
            sx={{ mb: 2.5, borderBottom: '1px solid', borderColor: 'divider' }}
          >
            <Tab
              value="voice_cast"
              label="Voice Actor / Cast Member"
              icon={<RecordVoiceOverIcon sx={{ fontSize: 18 }} />}
              iconPosition="start"
              sx={{ fontWeight: 800 }}
            />
            <Tab
              value="trailer"
              label="Official 4K Trailer / Video"
              icon={<MovieFilterIcon sx={{ fontSize: 18 }} />}
              iconPosition="start"
              sx={{ fontWeight: 800 }}
            />
          </Tabs>

          {contribType === 'voice_cast' ? (
            <Stack spacing={2}>
              <TextField
                required
                fullWidth
                size="small"
                label="Character Name"
                placeholder="e.g. Leon S. Kennedy, Ranni the Witch, Arthur Morgan"
                value={characterName}
                onChange={(e) => setCharacterName(e.target.value)}
              />
              <TextField
                required
                fullWidth
                size="small"
                label="Actor / Voice Talent Name"
                placeholder="e.g. Nick Apostolides, Aimee-Ffion Edwards, Roger Clark"
                value={actorName}
                onChange={(e) => setActorName(e.target.value)}
              />
              <TextField
                select
                fullWidth
                size="small"
                label="Role Category"
                value={roleType}
                onChange={(e) => setRoleType(e.target.value)}
              >
                <MenuItem value="Lead Protagonist">Lead Protagonist</MenuItem>
                <MenuItem value="Main Antagonist">Main Antagonist</MenuItem>
                <MenuItem value="Iconic Boss / Lore">Iconic Boss / Lore</MenuItem>
                <MenuItem value="Major Supporting">Major Supporting</MenuItem>
              </TextField>
              <TextField
                fullWidth
                size="small"
                label="Actor Photo / Portrait Headshot URL (Optional)"
                placeholder="https://... (Real photo URL or Wikimedia headshot)"
                value={actorAvatarUrl}
                onChange={(e) => setActorAvatarUrl(e.target.value)}
              />
              <TextField
                fullWidth
                size="small"
                label="Notable Other Works / Bio (Optional)"
                placeholder="e.g. Vikings, The Last of Us, Peaky Blinders"
                value={notableWorks}
                onChange={(e) => setNotableWorks(e.target.value)}
              />
            </Stack>
          ) : (
            <Stack spacing={2}>
              <TextField
                required
                fullWidth
                size="small"
                label="Trailer Title"
                placeholder="e.g. Official Launch Trailer (4K 60FPS) or PC Tech Showcase"
                value={trailerTitle}
                onChange={(e) => setTrailerTitle(e.target.value)}
              />
              <TextField
                required
                fullWidth
                size="small"
                label="YouTube Video URL or Video ID"
                placeholder="e.g. https://www.youtube.com/watch?v=E3Huy2cdih0 or E3Huy2cdih0"
                value={youtubeId}
                onChange={(e) => setYoutubeId(e.target.value)}
                helperText="Paste full YouTube watch link or direct 11-character video ID"
              />
              <TextField
                select
                fullWidth
                size="small"
                label="Video Category"
                value={trailerType}
                onChange={(e) => setTrailerType(e.target.value)}
              >
                <MenuItem value="Official Gameplay">Official Gameplay</MenuItem>
                <MenuItem value="Launch Trailer">Launch Trailer</MenuItem>
                <MenuItem value="PC Tech Showcase">PC Tech Showcase</MenuItem>
                <MenuItem value="Story & Lore Trailer">Story & Lore Trailer</MenuItem>
              </TextField>
              <TextField
                fullWidth
                size="small"
                label="Approximate Duration (Optional)"
                placeholder="e.g. 2:45"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </Stack>
          )}

          <TextField
            fullWidth
            size="small"
            label="Reference / Source Citation (Optional)"
            placeholder="e.g. IMDb, Wikipedia, Steam Announcement, Official Dev Blog"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseContribute} color="inherit" disabled={submitting}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmitContribution}
            variant="contained"
            color="primary"
            disabled={submitting}
            startIcon={submitting ? <CircularProgress size={16} /> : <CheckCircleOutlineIcon />}
            sx={{ fontWeight: 800 }}
          >
            {submitting ? 'Submitting...' : 'Submit Contribution'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar Alert */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%', fontWeight: 700 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
