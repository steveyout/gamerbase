'use client'

import { useState, useEffect, useRef } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'

interface AdSlotProps {
  placement: 'leaderboard_top' | 'sidebar_sticky' | 'in_content' | 'bottom_bar' | string
  slotId?: string
  refreshIntervalSeconds?: number
}

interface CreativeItem {
  id?: number
  title: string
  sponsorName?: string
  subtitle: string
  cta: string
  url: string
  imageUrl?: string | null
  badge: string
  color: string
}

const DEFAULT_CREATIVES: CreativeItem[] = [
  {
    title: 'NVIDIA RTX 50-Series DLSS 4 Showcase',
    sponsorName: 'NVIDIA GeForce',
    subtitle: 'Compare real-world 4K frame times, 1% lows, and ray reconstruction benchmarks from verified GamerBase contributors.',
    cta: 'Explore GPU Benchmarks',
    url: 'https://www.nvidia.com/en-us/geforce/',
    badge: 'FEATURED PARTNER',
    color: '#76B900',
  },
  {
    title: 'Framework Modular Gaming Laptop 16',
    sponsorName: 'Framework Computer',
    subtitle: 'Swappable Radeon RX 7700S graphics module, open-source firmware, and zero soldered RAM traps.',
    cta: 'See Teardown & Specs',
    url: 'https://frame.work',
    badge: 'COMMUNITY SPONSOR',
    color: '#FFAB00',
  },
  {
    title: '240Hz QD-OLED Ultrawide Gaming Monitors',
    sponsorName: 'MSI Gaming',
    subtitle: '0.03ms Response Time + True Black HDR 400. Eliminate motion blur and ghosting in competitive shooters.',
    cta: 'View Display Deals',
    url: 'https://www.msi.com',
    badge: 'HARDWARE DEAL',
    color: '#00B8D9',
  },
]

export function AdSlot({
  placement,
  slotId = 'ad-slot-default',
  refreshIntervalSeconds = 30,
}: AdSlotProps) {
  const [adIndex, setAdIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const [creatives, setCreatives] = useState<CreativeItem[]>(DEFAULT_CREATIVES)
  const adRef = useRef<HTMLDivElement>(null)

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333/api/v1'

  useEffect(() => {
    let mounted = true
    fetch(`${apiUrl}/ads?limit=8`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!mounted || !json || !Array.isArray(json.data)) return
        if (json.data.length === 0) {
          setCreatives([])
          return
        }
        const mapped: CreativeItem[] = json.data.map((ad: any) => ({
          id: ad.id,
          title: ad.headline || ad.title,
          sponsorName: ad.sponsorName,
          subtitle: ad.description || ad.title,
          cta: ad.ctaText || 'Learn More',
          url: ad.targetUrl || 'https://gamerbase.co',
          imageUrl: ad.imageUrl || null,
          badge: ad.badgeText || 'SPONSORED',
          color: ad.accentColor || '#00A76F',
        }))
        setCreatives(mapped)
      })
      .catch(() => {})

    return () => {
      mounted = false
    }
  }, [apiUrl])

  // Viewability observer: only count impressions and refresh when in viewport
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting)
      },
      { threshold: 0.5 }
    )

    if (adRef.current) {
      observer.observe(adRef.current)
    }

    return () => observer.disconnect()
  }, [])

  // View-refreshed timer
  useEffect(() => {
    if (!isVisible || creatives.length <= 1) return

    const interval = setInterval(() => {
      setAdIndex((prev) => (prev + 1) % creatives.length)
    }, refreshIntervalSeconds * 1000)

    return () => clearInterval(interval)
  }, [isVisible, refreshIntervalSeconds, creatives.length])

  if (creatives.length === 0) return null

  const creative = creatives[adIndex % creatives.length] || creatives[0]

  const handleTrackClick = () => {
    if (creative?.id) {
      fetch(`${apiUrl}/ads/${creative.id}/click`, { method: 'POST' }).catch(() => {})
    }
  }

  const height =
    placement === 'leaderboard_top' ? 100 : placement === 'sidebar_sticky' ? 260 : 120

  return (
    <Box ref={adRef} sx={{ my: 2.5, width: '100%' }} data-slot-id={slotId}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
        <Typography variant="caption" sx={{ color: 'text.disabled', letterSpacing: 1, textTransform: 'uppercase', fontSize: 10 }}>
          Advertisement • {creative.sponsorName ? `Sponsored by ${creative.sponsorName}` : 'Sponsored Placement'}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 10 }}>
          Sponsored Rotation ({refreshIntervalSeconds}s)
        </Typography>
      </Box>

      <Paper
        variant="outlined"
        sx={{
          minHeight: height,
          p: 2,
          display: 'flex',
          flexDirection: placement === 'sidebar_sticky' ? 'column' : { xs: 'column', sm: 'row' },
          alignItems: placement === 'sidebar_sticky' ? 'flex-start' : { xs: 'flex-start', sm: 'center' },
          justifyContent: 'space-between',
          gap: 2,
          background: 'linear-gradient(135deg, rgba(15,23,42,0.85) 0%, rgba(9,13,22,0.92) 100%)',
          borderColor: 'rgba(255,255,255,0.12)',
          borderRadius: 2,
          position: 'relative',
          overflow: 'hidden',
          '&:before': {
            content: '""',
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: 4,
            bgcolor: creative.color,
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, pl: 1, flex: 1, minWidth: 0 }}>
          {creative.imageUrl && placement !== 'sidebar_sticky' && (
            <Box
              component="img"
              src={creative.imageUrl}
              alt={creative.title}
              sx={{
                width: { xs: 64, md: 96 },
                height: { xs: 48, md: 64 },
                objectFit: 'cover',
                borderRadius: 1.5,
                flexShrink: 0,
                display: { xs: 'none', sm: 'block' },
                border: '1px solid rgba(255,255,255,0.12)',
              }}
            />
          )}
          <Box sx={{ minWidth: 0 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5, flexWrap: 'wrap' }}>
              <Box
                sx={{
                  fontSize: 10,
                  fontWeight: 800,
                  color: creative.color,
                  px: 1,
                  py: 0.25,
                  borderRadius: 1,
                  bgcolor: 'rgba(255,255,255,0.06)',
                  border: `1px solid ${creative.color}44`,
                }}
              >
                {creative.badge}
              </Box>
              <Typography variant="subtitle2" component="div" sx={{ fontWeight: 800, color: '#F8FAFC' }}>
                {creative.title}
              </Typography>
            </Box>
            <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 13, maxWidth: 680 }}>
              {creative.subtitle}
            </Typography>
          </Box>
        </Box>

        <Button
          variant="contained"
          size="small"
          href={creative.url}
          onClick={handleTrackClick}
          target="_blank"
          rel="noopener sponsored"
          sx={{
            flexShrink: 0,
            bgcolor: creative.color,
            color: '#090D16',
            fontWeight: 800,
            textTransform: 'none',
            px: 2.5,
            py: 0.9,
            '&:hover': { bgcolor: creative.color, filter: 'brightness(1.12)' },
          }}
        >
          {creative.cta}
        </Button>
      </Paper>
    </Box>
  )
}
