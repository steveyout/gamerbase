'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import Button from '@mui/material/Button'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import CheckIcon from '@mui/icons-material/Check'
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline'

interface AccessibleCopyButtonProps {
  targetId?: string
  text?: string
  label?: string
  ariaLabel?: string
  size?: 'small' | 'medium'
  variant?: 'outlined' | 'contained' | 'text'
  color?: 'primary' | 'secondary' | 'inherit' | 'success'
}

let lastAnnouncement = ''

export function AccessibleCopyButton({
  targetId,
  text,
  label = 'Copy',
  ariaLabel,
  size = 'small',
  variant = 'outlined',
  color = 'primary',
}: AccessibleCopyButtonProps) {
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const tipRef = useRef<HTMLSpanElement | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  const showFeedback = useCallback((ok: boolean) => {
    const button = buttonRef.current
    const tip = tipRef.current
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }

    setStatus(ok ? 'copied' : 'failed')

    if (button) {
      button.removeAttribute('data-copied')
      button.removeAttribute('data-failed')
      void button.offsetWidth
      button.setAttribute(ok ? 'data-copied' : 'data-failed', '')
    }

    if (tip) {
      tip.textContent = ''
      let msg = ok ? 'Copied' : 'Copy failed'
      if (msg === lastAnnouncement) {
        msg += '\u00A0'
      }
      lastAnnouncement = msg
      requestAnimationFrame(() => {
        if (tip) tip.textContent = msg
      })
    }

    timerRef.current = setTimeout(() => {
      setStatus('idle')
      if (button) {
        button.removeAttribute('data-copied')
        button.removeAttribute('data-failed')
      }
      if (tip) {
        tip.textContent = ''
      }
    }, 2000)
  }, [])

  const runCopy = useCallback(async () => {
    let copyValue = ''
    if (targetId && typeof document !== 'undefined') {
      const targetEl = document.getElementById(targetId) as HTMLElement | HTMLInputElement | HTMLTextAreaElement | null
      if (targetEl) {
        copyValue =
          targetEl instanceof HTMLInputElement || targetEl instanceof HTMLTextAreaElement
            ? targetEl.value
            : (targetEl.innerText || targetEl.textContent || '').trim()
      }
    }
    if (!copyValue && text) {
      copyValue = text
    }
    if (!copyValue) return

    try {
      await navigator.clipboard.writeText(copyValue)
      showFeedback(true)
    } catch {
      showFeedback(false)
    }
  }, [targetId, text, showFeedback])

  useEffect(() => {
    if (typeof window === 'undefined') return undefined

    // Register ONE invocation path: native Invoker Commands when supported, click listener otherwise
    if (targetId && 'CommandEvent' in window) {
      const onCommand = (event: any) => {
        if (event.source === buttonRef.current && String(event.command || '').startsWith('--copy')) {
          runCopy()
        }
      }
      document.addEventListener('command', onCommand, true)
      return () => document.removeEventListener('command', onCommand, true)
    }
    return undefined
  }, [targetId, runCopy])

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    },
    []
  )

  const supportsInvoker = typeof window !== 'undefined' && Boolean(targetId) && 'CommandEvent' in window

  return (
    <span className="gb-copy-wrap">
      <Button
        ref={buttonRef}
        type="button"
        size={size}
        variant={variant}
        color={status === 'copied' ? 'success' : color}
        className="gb-copy-btn"
        aria-label={ariaLabel}
        startIcon={
          status === 'copied' ? (
            <CheckIcon fontSize="small" aria-hidden="true" />
          ) : status === 'failed' ? (
            <ErrorOutlineIcon fontSize="small" aria-hidden="true" />
          ) : (
            <ContentCopyIcon fontSize="small" aria-hidden="true" />
          )
        }
        onClick={supportsInvoker ? undefined : runCopy}
        {...(targetId ? { command: '--copy', commandfor: targetId } : {})}
        sx={{
          minWidth: 36,
          minHeight: 36,
          fontWeight: 700,
          textTransform: 'none',
          borderRadius: 1.5,
        }}
      >
        {label}
      </Button>
      <span
        ref={tipRef}
        role="status"
        className="gb-copy-tip"
        style={{
          fontSize: 12,
          fontWeight: 700,
          color: status === 'failed' ? '#EF4444' : '#10B981',
          whiteSpace: 'nowrap',
        }}
      />
    </span>
  )
}
