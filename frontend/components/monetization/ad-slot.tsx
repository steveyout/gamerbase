'use client'

import { useState, useEffect, useRef } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Paper from '@mui/material/Paper'
import Button from '@mui/material/Button'

interface AdSlotProps {
  placement: 'leaderboard_top' | 'sidebar_sticky' | 'in_content' | 'bottom_bar'
  slotId?: string
  refreshIntervalSeconds?: number
}

export function AdSlot({
  placement,
  slotId = 'ad-slot-default',
  refreshIntervalSeconds = 30,
}: AdSlotProps) {
  const [adIndex, setAdIndex] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const adRef = useRef<HTMLDivElement>(null)

  // Rotating contextual gaming advertisements (hardware, deals, displays)
  const sampleCreatives = [
    {
      title: 'RTX 4070 SUPER Deals',
      subtitle: 'Unlock 1440p High Refresh Rate Gaming with DLSS 3.5. On Sale Now.',
      cta: 'Shop Amazon Deals',
      url: 'https://amazon.com/s?k=RTX+4070+SUPER&tag=gamerbase-20',
      badge: 'Hardware Sale',
      color: '#10B981',
    },
    {
      title: 'Samsung Odyssey OLED G9',
      subtitle: '49-inch Dual QHD 240Hz 0.03ms curved display for unmatched immersion.',
      cta: 'View Gaming Monitor',
      url: 'https://amazon.com/s?k=Samsung+Odyssey+OLED+G9&tag=gamerbase-20',
      badge: 'Featured Display',
      color: '#3B82F6',
    },
    {
      title: 'WD_BLACK SN850X 2TB NVMe',
      subtitle: 'Up to 7,300 MB/s read speeds. Instant game load times and DirectStorage.',
      cta: 'Check Availability',
      url: 'https://amazon.com/s?k=WD_BLACK+SN850X+2TB&tag=gamerbase-20',
      badge: 'Storage Deal',
      color: '#F59E0B',
    },
  ]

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
    if (!isVisible) return

    const interval = setInterval(() => {
      setAdIndex((prev) => (prev + 1) % sampleCreatives.length)
    }, refreshIntervalSeconds * 1000)

    return () => clearInterval(interval)
  }, [isVisible, refreshIntervalSeconds, sampleCreatives.length])

  const creative = sampleCreatives[adIndex]

  const height =
    placement === 'leaderboard_top' ? 100 : placement === 'sidebar_sticky' ? 260 : 120

  return (
    <Box ref={adRef} sx={{ my: 2.5, width: '100%' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
        <Typography variant="caption" sx={{ color: 'text.disabled', letterSpacing: 1, textTransform: 'uppercase', fontSize: 10 }}>
          Advertisement • Sponsored Placement
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.disabled', fontSize: 10 }}>
          Auto-refreshed ({refreshIntervalSeconds}s)
        </Typography>
      </Box>

      <Paper
        variant="outlined"
        sx={{
          minHeight: height,
          p: 2,
          display: 'flex',
          flexDirection: placement === 'sidebar_sticky' ? 'column' : 'row',
          alignItems: placement === 'sidebar_sticky' ? 'flex-start' : 'center',
          justifyContent: 'space-between',
          gap: 2,
          background: 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)',
          borderColor: 'divider',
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
        <Box sx={{ pl: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
            <Box
              sx={{
                fontSize: 11,
                fontWeight: 700,
                color: creative.color,
                px: 1,
                py: 0.25,
                borderRadius: 1,
                bgcolor: 'rgba(255,255,255,0.06)',
              }}
            >
              {creative.badge}
            </Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              {creative.title}
            </Typography>
          </Box>
          <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 13, maxWidth: 650 }}>
            {creative.subtitle}
          </Typography>
        </Box>

        <Button
          variant="contained"
          size="small"
          href={creative.url}
          target="_blank"
          rel="noopener sponsored"
          sx={{
            flexShrink: 0,
            bgcolor: creative.color,
            color: '#fff',
            fontWeight: 700,
            textTransform: 'none',
            '&:hover': { bgcolor: creative.color, filter: 'brightness(1.15)' },
          }}
        >
          {creative.cta}
        </Button>
      </Paper>
    </Box>
  )
}
