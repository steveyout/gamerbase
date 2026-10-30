'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import Button from '@mui/material/Button'
import SpeedIcon from '@mui/icons-material/Speed'
import { MainLayout } from 'src/layouts/main'
import { AdSlot } from 'src/components/monetization/ad-slot'
import { HardwareProbeBar } from 'src/components/hardware/hardware-probe-bar'
import { InteractiveCompatibilityCard } from 'src/app/games/[slug]/components/interactive-compatibility-card'
import { api } from 'src/utils/api'

interface GameOption {
  id: number
  title: string
  slug: string
}

export default function CanIRunItStandalonePage() {
  const searchParams = useSearchParams()
  const gameParam = searchParams.get('game')

  const [games, setGames] = useState<GameOption[]>([])
  const [selectedSlug, setSelectedSlug] = useState('cyberpunk-2077-phantom-liberty')
  const [selectedTitle, setSelectedTitle] = useState('Cyberpunk 2077: Phantom Liberty')

  useEffect(() => {
    api
      .get('/games?limit=50')
      .then((res) => {
        const list = res.data.data || res.data || []
        setGames(list)
        if (list.length > 0) {
          const match = gameParam
            ? list.find((g: any) => g.slug === gameParam || g.slug.includes(gameParam))
            : null

          if (match) {
            setSelectedSlug(match.slug)
            setSelectedTitle(match.title)
          } else {
            setSelectedSlug(list[0].slug)
            setSelectedTitle(list[0].title)
          }
        }
      })
      .catch((err) => {
        console.error('Failed to load games:', err)
      })
  }, [gameParam])

  const handleGameChange = (slug: string) => {
    setSelectedSlug(slug)
    const match = games.find((g) => g.slug === slug)
    if (match) setSelectedTitle(match.title)
  }

  return (
    <MainLayout>
      <Box sx={{ bgcolor: 'background.neutral', py: { xs: 4, md: 6 } }}>
        <Container maxWidth="lg">
          <Typography variant="h3" component="h1" sx={{ fontWeight: 900, mb: 1 }}>
            Can I Run It? Hardware Compatibility Engine
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', maxWidth: 750 }}>
            Instantaneous browser WebGL hardware detection paired with developer system requirements to test if your PC can achieve 60+ FPS at 1080p, 1440p, or 4K.
          </Typography>

          <HardwareProbeBar />
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <AdSlot placement="leaderboard_top" slotId="can_i_run_it_top" />

        <Paper variant="outlined" sx={{ p: 3, borderRadius: 2, mb: 4 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
            Select Game to Test Compatibility
          </Typography>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
            <TextField
              select
              label="Select Game Title"
              value={selectedSlug}
              onChange={(e) => handleGameChange(e.target.value)}
              fullWidth
              sx={{ flexGrow: 1 }}
            >
              {games.map((g) => (
                <MenuItem key={g.id} value={g.slug}>
                  {g.title}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </Paper>

        {/* Dynamic Compatibility Analysis */}
        {selectedSlug && (
          <InteractiveCompatibilityCard
            gameSlug={selectedSlug}
            gameTitle={selectedTitle}
          />
        )}

        <AdSlot placement="in_content" slotId="can_i_run_it_bottom" />
      </Container>
    </MainLayout>
  )
}
