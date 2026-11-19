'use client'

import { useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import { getUserProfileUrl } from 'src/utils/user-url'

export default function UserRedirectPage() {
  const params = useParams()
  const router = useRouter()
  const username = params?.username as string

  useEffect(() => {
    if (username) {
      router.replace(getUserProfileUrl(decodeURIComponent(username)))
    }
  }, [username, router])

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default' }}>
      <CircularProgress sx={{ color: 'primary.main' }} />
    </Box>
  )
}
