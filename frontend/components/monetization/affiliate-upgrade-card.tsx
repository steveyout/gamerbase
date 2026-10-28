'use client'

import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Stack from '@mui/material/Stack'
import TrendingUpIcon from '@mui/icons-material/TrendingUp'
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart'

interface UpgradeRecommendation {
  component: 'GPU' | 'CPU' | 'RAM'
  currentModel: string
  suggestedModel: string
  estimatedFpsGain: number
  priceTier: string
  affiliateUrl: string
}

interface AffiliateUpgradeCardProps {
  recommendation: UpgradeRecommendation
  targetGameTitle?: string
}

export function AffiliateUpgradeCard({ recommendation, targetGameTitle }: AffiliateUpgradeCardProps) {
  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 2,
        borderColor: 'warning.main',
        background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(245, 158, 11, 0.02) 100%)',
        position: 'relative',
        overflow: 'hidden',
        my: 2,
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={2}>
          <Box>
            <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
              <Chip
                label={`Recommended ${recommendation.component} Upgrade`}
                size="small"
                color="warning"
                sx={{ fontWeight: 700, fontSize: 11 }}
              />
              <Chip
                icon={<TrendingUpIcon sx={{ fontSize: 14 }} />}
                label={`+${recommendation.estimatedFpsGain} Estimated FPS`}
                size="small"
                color="success"
                sx={{ fontWeight: 700, fontSize: 11 }}
              />
            </Stack>

            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              Upgrade to {recommendation.suggestedModel}
            </Typography>

            <Typography variant="body2" sx={{ color: 'text.secondary', mt: 0.5 }}>
              Replacing your {recommendation.currentModel} eliminates performance bottlenecks
              {targetGameTitle ? ` in ${targetGameTitle}` : ''} and unlocks smoother frametimes.
            </Typography>

            <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block', mt: 0.5 }}>
              Estimated Price Range: <strong>{recommendation.priceTier}</strong>
            </Typography>
          </Box>

          <Box sx={{ flexShrink: 0 }}>
            <Button
              variant="contained"
              color="warning"
              size="medium"
              startIcon={<ShoppingCartIcon />}
              href={recommendation.affiliateUrl}
              target="_blank"
              rel="noopener sponsored"
              sx={{
                fontWeight: 700,
                textTransform: 'none',
                px: 2.5,
                py: 1,
                boxShadow: 2,
              }}
            >
              Check Retail Deals
            </Button>
            <Typography variant="caption" sx={{ display: 'block', color: 'text.disabled', textAlign: 'center', mt: 0.5, fontSize: 10 }}>
              Affiliate link • Supports GamerBase
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  )
}
