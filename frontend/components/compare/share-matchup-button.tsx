'use client'

import { useRef, useEffect, useId, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import IconButton from '@mui/material/IconButton'
import ShareIcon from '@mui/icons-material/Share'
import DownloadIcon from '@mui/icons-material/Download'
import CloseIcon from '@mui/icons-material/Close'
import { AccessibleCopyButton } from 'src/components/common/accessible-copy-button'

interface Props {
  comparison: string
  label?: string
}

export function ShareMatchupButton({ comparison, label = 'Share Matchup Card' }: Props) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const [origin, setOrigin] = useState('https://gamerbase.co')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setOrigin(window.location.origin)
    }
  }, [])

  // Progressive light-dismiss fallback ONLY when closedBy is missing
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return undefined
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect()
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
      }
      let pressedOutside = false
      const onDown = (e: PointerEvent) => {
        pressedOutside = outside(e)
      }
      const onUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close()
      }
      dialog.addEventListener('pointerdown', onDown)
      dialog.addEventListener('pointerup', onUp)
      return () => {
        dialog.removeEventListener('pointerdown', onDown)
        dialog.removeEventListener('pointerup', onUp)
      }
    }
    return undefined
  }, [])

  const cardSrc = `/api/og/compare?matchup=${encodeURIComponent(comparison)}`
  const shareUrl = `${origin}/compare/${encodeURIComponent(comparison)}`

  return (
    <>
      <Button
        type="button"
        variant="contained"
        color="primary"
        size="small"
        startIcon={<ShareIcon />}
        onClick={() => dialogRef.current?.showModal()}
        sx={{ fontWeight: 800, textTransform: 'none', minHeight: 36 }}
      >
        {label}
      </Button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={() => {
          if (dialogRef.current) dialogRef.current.returnValue = ''
        }}
        {...({ closedby: 'any' } as any)}
        style={{
          padding: 0,
          border: 'none',
          borderRadius: 16,
          maxWidth: 760,
          width: 'calc(100% - 32px)',
          background: 'transparent',
          color: 'inherit',
          margin: 'auto',
          boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
        }}
      >
        <Box
          sx={{
            bgcolor: 'background.paper',
            color: 'text.primary',
            borderRadius: 2.5,
            border: '1px solid',
            borderColor: 'divider',
            overflow: 'hidden',
          }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ px: 3, py: 2, bgcolor: 'background.neutral', borderBottom: '1px solid', borderColor: 'divider' }}
          >
            <Typography id={titleId} variant="h6" component="h2" sx={{ fontWeight: 800 }}>
              Shareable GPU Benchmark Card
            </Typography>
            <IconButton
              type="button"
              aria-label="Close share matchup dialog"
              onClick={() => dialogRef.current?.close('cancel')}
              sx={{ minWidth: 36, minHeight: 36 }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>

          <Box sx={{ p: 3 }}>
            <Box
              component="img"
              src={cardSrc}
              alt={`${comparison} GPU benchmark comparison preview card`}
              sx={{
                width: '100%',
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                display: 'block',
                mb: 2.5,
              }}
            />

            <Stack direction="row" spacing={1.5} justifyContent="flex-end" flexWrap="wrap" useFlexGap>
              <AccessibleCopyButton text={shareUrl} label="Copy Matchup URL" variant="outlined" />
              <Button
                component="a"
                href={cardSrc}
                download={`${comparison}-gamerbase.png`}
                variant="contained"
                color="primary"
                startIcon={<DownloadIcon />}
                sx={{ fontWeight: 800, textTransform: 'none', minHeight: 36 }}
              >
                Download PNG Card
              </Button>
            </Stack>
          </Box>
        </Box>
      </dialog>
    </>
  )
}
