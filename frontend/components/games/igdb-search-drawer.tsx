'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import SearchIcon from '@mui/icons-material/Search'
import CloudDownloadIcon from '@mui/icons-material/CloudDownload'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import SportsEsportsIcon from '@mui/icons-material/SportsEsports'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Grid from '@mui/material/Grid'
import Card from '@mui/material/Card'
import CardMedia from '@mui/material/CardMedia'
import CardContent from '@mui/material/CardContent'
import Chip from '@mui/material/Chip'
import CircularProgress from '@mui/material/CircularProgress'
import Alert from '@mui/material/Alert'
import api from 'src/utils/api'

interface IgdbItem {
  id: number
  name: string
  slug: string
  summary?: string
  first_release_date?: number
  genres?: Array<{ id: number; name: string }>
  cover?: { id: number; image_id: string }
  total_rating?: number
}

export function IgdbSearchDrawer() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<IgdbItem[]>([])
  const [syncingId, setSyncingId] = useState<number | null>(null)
  const [syncedMap, setSyncedMap] = useState<Record<number, string>>({})
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleOpen = () => {
    setOpen(true)
    if (results.length === 0) {
      loadPopular()
    }
  }

  const handleClose = () => {
    setOpen(false)
    setErrorMsg(null)
  }

  const loadPopular = async () => {
    setLoading(true)
    setErrorMsg(null)
    try {
      const res = await api.get('/igdb/popular?limit=8')
      setResults(res.data.results || [])
    } catch (err: any) {
      setErrorMsg('Could not fetch IGDB games. Ensure backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    setErrorMsg(null)
    try {
      const res = await api.get(`/igdb/search?q=${encodeURIComponent(query.trim())}&limit=12`)
      setResults(res.data.results || [])
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || 'IGDB search failed')
    } finally {
      setLoading(false)
    }
  }

  const handleSync = async (item: IgdbItem) => {
    setSyncingId(item.id)
    setErrorMsg(null)
    try {
      const res = await api.post(`/igdb/sync/${item.id}`)
      const gameSlug = res.data.game.slug
      setSyncedMap((prev) => ({ ...prev, [item.id]: gameSlug }))
      router.refresh()
    } catch (err: any) {
      setErrorMsg(err.response?.data?.error || `Failed to sync ${item.name} to local database`)
    } finally {
      setSyncingId(null)
    }
  }

  return (
    <>
      <Button
        variant="outlined"
        color="primary"
        startIcon={<SportsEsportsIcon />}
        onClick={handleOpen}
        sx={{
          fontWeight: 800,
          textTransform: 'none',
          borderRadius: 2,
          px: 2,
          py: 0.75,
        }}
      >
        Import from IGDB
      </Button>

      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            bgcolor: 'background.paper',
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ pb: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 900 }}>
              Live IGDB Game Catalog
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Search millions of games from the global games directory and import directly into your GamerBase catalog.
            </Typography>
          </Box>
          <Chip label="Client ID: 3q7o...gma" size="small" variant="outlined" sx={{ fontWeight: 700, fontSize: 11 }} />
        </DialogTitle>

        <DialogContent sx={{ pt: 2 }}>
          {errorMsg && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              {errorMsg}
            </Alert>
          )}

          <Box component="form" onSubmit={handleSearch} sx={{ mb: 3 }}>
            <TextField
              fullWidth
              placeholder="Search by title (e.g., Elden Ring, Baldur's Gate 3, Starfield, Halo)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <Button
                      type="submit"
                      variant="contained"
                      size="small"
                      disabled={loading}
                      sx={{ textTransform: 'none', fontWeight: 800 }}
                    >
                      Search IGDB
                    </Button>
                  </InputAdornment>
                ),
              }}
            />
          </Box>

          {loading ? (
            <Stack alignItems="center" justifyContent="center" sx={{ py: 8 }}>
              <CircularProgress size={36} />
              <Typography variant="body2" sx={{ color: 'text.secondary', mt: 2 }}>
                Querying IGDB Apicalypse API...
              </Typography>
            </Stack>
          ) : results.length === 0 ? (
            <Typography variant="body2" sx={{ textAlign: 'center', py: 6, color: 'text.secondary' }}>
              No games found. Try searching for a title.
            </Typography>
          ) : (
            <Grid container spacing={2}>
              {results.map((item) => {
                const coverUrl = item.cover?.image_id
                  ? `https://images.igdb.com/igdb/image/upload/t_cover_big/${item.cover.image_id}.jpg`
                  : '/assets/placeholder-cover.jpg'
                const isSynced = Boolean(syncedMap[item.id])
                const isSyncing = syncingId === item.id
                const releaseYear = item.first_release_date
                  ? new Date(item.first_release_date * 1000).getFullYear()
                  : null

                return (
                  <Grid item xs={12} sm={6} key={item.id}>
                    <Card
                      variant="outlined"
                      sx={{
                        display: 'flex',
                        height: 140,
                        borderRadius: 2,
                        p: 1,
                        alignItems: 'center',
                        bgcolor: 'background.neutral',
                      }}
                    >
                      <CardMedia
                        component="img"
                        image={coverUrl}
                        alt={item.name}
                        sx={{ width: 90, height: '100%', objectFit: 'cover', borderRadius: 1.5, flexShrink: 0 }}
                      />
                      <CardContent sx={{ flexGrow: 1, py: 0.5, px: 1.5, display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 800, lineHeight: 1.2 }} noWrap title={item.name}>
                            {item.name}
                          </Typography>
                          <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                            {releaseYear && (
                              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                                {releaseYear}
                              </Typography>
                            )}
                            {item.genres?.[0] && (
                              <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 700 }}>
                                • {item.genres[0].name}
                              </Typography>
                            )}
                          </Stack>
                        </Box>

                        <Box sx={{ mt: 'auto', pt: 1 }}>
                          {isSynced ? (
                            <Button
                              variant="outlined"
                              color="success"
                              size="small"
                              startIcon={<CheckCircleIcon />}
                              onClick={() => {
                                handleClose()
                                router.push(`/games/${syncedMap[item.id]}`)
                              }}
                              sx={{ textTransform: 'none', fontWeight: 800, fontSize: 11 }}
                            >
                              View Game Specs
                            </Button>
                          ) : (
                            <Button
                              variant="contained"
                              size="small"
                              disabled={isSyncing}
                              startIcon={isSyncing ? <CircularProgress size={14} color="inherit" /> : <CloudDownloadIcon />}
                              onClick={() => handleSync(item)}
                              sx={{ textTransform: 'none', fontWeight: 800, fontSize: 11 }}
                            >
                              {isSyncing ? 'Adding...' : 'Add to Catalog'}
                            </Button>
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                )
              })}
            </Grid>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
