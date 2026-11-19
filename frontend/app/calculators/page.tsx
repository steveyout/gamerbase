'use client'

import { useState, useEffect } from 'react'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Grid from '@mui/material/Grid'
import Paper from '@mui/material/Paper'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import MenuItem from '@mui/material/MenuItem'
import FormControlLabel from '@mui/material/FormControlLabel'
import Switch from '@mui/material/Switch'
import LinearProgress from '@mui/material/LinearProgress'
import Chip from '@mui/material/Chip'
import Alert from '@mui/material/Alert'
import SpeedIcon from '@mui/icons-material/Speed'
import PowerIcon from '@mui/icons-material/Power'
import TvIcon from '@mui/icons-material/Tv'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import CancelIcon from '@mui/icons-material/Cancel'
import { MainLayout } from 'src/layouts/main'
import { AdSlot } from 'src/components/monetization/ad-slot'
import { api } from 'src/utils/api'

export default function CalculatorsPage() {
  const [activeTab, setActiveTab] = useState(0)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const tabParam = Number(new URLSearchParams(window.location.search).get('tab'))
    if (Number.isInteger(tabParam) && tabParam >= 0 && tabParam <= 2) {
      setActiveTab(tabParam)
    }
  }, [])

  // ---------------- BOTTLENECK CALCULATOR STATE ----------------
  const [cpuId, setCpuId] = useState(1) // Ryzen 7 7800X3D
  const [gpuId, setGpuId] = useState(1) // RTX 4090
  const [bottleneckRes, setBottleneckRes] = useState<'1080p' | '1440p' | '4k'>('1440p')
  const [workload, setWorkload] = useState<'general_gaming' | 'cpu_heavy_simulation' | 'gpu_heavy_aaa'>('general_gaming')
  const [bottleneckResult, setBottleneckResult] = useState<any>(null)
  const [calculatingBottleneck, setCalculatingBottleneck] = useState(false)

  // ---------------- PSU CALCULATOR STATE ----------------
  const [cpuWatts, setCpuWatts] = useState(120)
  const [gpuWatts, setGpuWatts] = useState(450)
  const [ramSticks, setRamSticks] = useState(2)
  const [nvmeDrives, setNvmeDrives] = useState(2)
  const [sataDrives, setSataDrives] = useState(1)
  const [caseFans, setCaseFans] = useState(4)
  const [hasAio, setHasAio] = useState(true)
  const [isOverclocked, setIsOverclocked] = useState(false)
  const [includeAging, setIncludeAging] = useState(true)
  const [psuResult, setPsuResult] = useState<any>(null)
  const [psuError, setPsuError] = useState('')

  // ---------------- DISPLAY BANDWIDTH STATE ----------------
  const [dispWidth, setDispWidth] = useState(2560)
  const [dispHeight, setDispHeight] = useState(1440)
  const [refreshRate, setRefreshRate] = useState(165)
  const [bitDepth, setBitDepth] = useState<8 | 10 | 12>(10)
  const [chroma, setChroma] = useState<'4:4:4' | '4:2:2' | '4:2:0'>('4:4:4')
  const [hasHdr, setHasHdr] = useState(true)
  const [displayResult, setDisplayResult] = useState<any>(null)
  const [displayError, setDisplayError] = useState('')

  const handleCalculateBottleneck = async () => {
    setCalculatingBottleneck(true)
    try {
      const res = await api.post('/calculators/bottleneck', {
        cpuId,
        gpuId,
        targetResolution: bottleneckRes,
        workload,
      })
      setBottleneckResult(res.data)
      setCalculatingBottleneck(false)
    } catch (e) {
      console.error(e)
      setCalculatingBottleneck(false)
    }
  }

  const handleCalculatePsu = async () => {
    setPsuError('')
    if (cpuWatts <= 0 || cpuWatts > 500) {
      setPsuError('CPU TDP must be between 10W and 500W')
      return
    }
    if (gpuWatts <= 0 || gpuWatts > 1000) {
      setPsuError('GPU TDP must be between 20W and 1000W')
      return
    }
    if (ramSticks < 1 || ramSticks > 8) {
      setPsuError('RAM sticks must be between 1 and 8')
      return
    }

    try {
      const res = await api.post('/calculators/psu', {
        cpuCustomWatts: Number(cpuWatts),
        gpuCustomWatts: Number(gpuWatts),
        ramSticks: Number(ramSticks),
        nvmeDrives: Number(nvmeDrives),
        sataDrives: Number(sataDrives),
        caseFans: Number(caseFans),
        hasAioCooler: hasAio,
        isOverclocked,
        includeAgingMargin: includeAging,
      })
      setPsuResult(res.data)
    } catch (e: any) {
      console.error(e)
      setPsuError(e?.message || 'PSU calculation failed')
    }
  }

  const handleCalculateDisplay = async () => {
    setDisplayError('')
    if (dispWidth < 640 || dispWidth > 15360) {
      setDisplayError('Horizontal resolution must be between 640 and 15360 px')
      return
    }
    if (dispHeight < 480 || dispHeight > 8640) {
      setDisplayError('Vertical resolution must be between 480 and 8640 px')
      return
    }
    if (refreshRate < 30 || refreshRate > 1000) {
      setDisplayError('Refresh rate must be between 30Hz and 1000Hz')
      return
    }

    try {
      const res = await api.post('/calculators/display-bandwidth', {
        horizontalPixels: Number(dispWidth),
        verticalPixels: Number(dispHeight),
        refreshRateHz: Number(refreshRate),
        colorBitDepth: Number(bitDepth),
        chromaSubsampling: chroma,
        hasHdr,
      })
      setDisplayResult(res.data)
    } catch (e: any) {
      console.error(e)
      setDisplayError(e?.message || 'Display calculation failed')
    }
  }

  return (
    <MainLayout>
      <Box sx={{ bgcolor: 'background.neutral', py: { xs: 3, md: 5 } }}>
        <Container maxWidth="lg">
          <Typography variant="h3" component="h1" sx={{ fontWeight: 900, mb: 0.5 }}>
            PC Hardware Calculators
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            Estimate CPU/GPU balance, PSU wattage headroom, and HDMI 2.1 / DisplayPort bandwidth for your build.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 3.5 }}>
        <AdSlot placement="leaderboard_top" slotId="calculators_top" />

        {/* Tab Navigation */}
        <Paper variant="outlined" sx={{ borderRadius: 2, mb: 3.5, px: 2 }}>
          <Tabs value={activeTab} onChange={(_, val) => setActiveTab(val)}>
            <Tab icon={<SpeedIcon />} iconPosition="start" label="Bottleneck Calculator" sx={{ fontWeight: 700 }} />
            <Tab icon={<PowerIcon />} iconPosition="start" label="PSU Wattage Calculator" sx={{ fontWeight: 700 }} />
            <Tab icon={<TvIcon />} iconPosition="start" label="Display Bandwidth & Refresh Rate" sx={{ fontWeight: 700 }} />
          </Tabs>
        </Paper>

        {/* ---------------- TAB 0: BOTTLENECK CALCULATOR ---------------- */}
        {activeTab === 0 && (
          <Grid container spacing={3.5}>
            <Grid item xs={12} md={5}>
              <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                  System Configuration
                </Typography>

                <Stack spacing={2.5}>
                  <TextField
                    select
                    label="Processor (CPU)"
                    value={cpuId}
                    onChange={(e) => setCpuId(Number(e.target.value))}
                    fullWidth
                  >
                    <MenuItem value={1}>AMD Ryzen 7 7800X3D (8C/16T, 120W)</MenuItem>
                    <MenuItem value={2}>Intel Core i7-14700K (20C/28T, 253W)</MenuItem>
                    <MenuItem value={3}>AMD Ryzen 5 7600X (6C/12T, 105W)</MenuItem>
                    <MenuItem value={4}>Intel Core i5-12400F (6C/12T, 65W)</MenuItem>
                    <MenuItem value={5}>AMD Ryzen 5 3600 (6C/12T, 65W)</MenuItem>
                  </TextField>

                  <TextField
                    select
                    label="Graphics Card (GPU)"
                    value={gpuId}
                    onChange={(e) => setGpuId(Number(e.target.value))}
                    fullWidth
                  >
                    <MenuItem value={1}>NVIDIA GeForce RTX 4090 (24GB GDDR6X)</MenuItem>
                    <MenuItem value={2}>NVIDIA GeForce RTX 4070 SUPER (12GB GDDR6X)</MenuItem>
                    <MenuItem value={3}>AMD Radeon RX 7800 XT (16GB GDDR6)</MenuItem>
                    <MenuItem value={4}>NVIDIA GeForce RTX 3060 (12GB GDDR6)</MenuItem>
                    <MenuItem value={5}>NVIDIA GeForce GTX 1660 SUPER (6GB GDDR6)</MenuItem>
                  </TextField>

                  <TextField
                    select
                    label="Display Resolution"
                    value={bottleneckRes}
                    onChange={(e) => setBottleneckRes(e.target.value as any)}
                    fullWidth
                  >
                    <MenuItem value="1080p">1080p Full HD (CPU-Heavy)</MenuItem>
                    <MenuItem value="1440p">1440p Quad HD (Balanced)</MenuItem>
                    <MenuItem value="4k">4K Ultra HD (GPU-Heavy)</MenuItem>
                  </TextField>

                  <TextField
                    select
                    label="Workload Type"
                    value={workload}
                    onChange={(e) => setWorkload(e.target.value as any)}
                    fullWidth
                  >
                    <MenuItem value="general_gaming">General Gaming & Esports</MenuItem>
                    <MenuItem value="cpu_heavy_simulation">Simulation / Strategy (CPU Bound)</MenuItem>
                    <MenuItem value="gpu_heavy_aaa">Ray Traced AAA Games (GPU Bound)</MenuItem>
                  </TextField>

                  <Button
                    variant="contained"
                    size="large"
                    onClick={handleCalculateBottleneck}
                    disabled={calculatingBottleneck}
                    sx={{ fontWeight: 800, py: 1.25 }}
                  >
                    Calculate Bottleneck
                  </Button>
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12} md={7}>
              {bottleneckResult ? (
                <Paper variant="outlined" sx={{ p: 3.5, borderRadius: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 1.5 }}>
                    Bottleneck Analysis Report
                  </Typography>

                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                    <Chip
                      label={`${bottleneckResult.bottleneckPercentage}% Bottleneck`}
                      color={bottleneckResult.bottleneckPercentage > 25 ? 'error' : bottleneckResult.bottleneckPercentage > 12 ? 'warning' : 'success'}
                      sx={{ fontWeight: 800 }}
                    />
                    <Chip
                      label={bottleneckResult.primaryBottleneck === 'BALANCED' ? 'Optimal Pairing' : `${bottleneckResult.primaryBottleneck} Bound`}
                      variant="outlined"
                      sx={{ fontWeight: 700 }}
                    />
                    <Chip
                      label={`Frame Pacing: ${bottleneckResult.framePacingQuality}`}
                      color={bottleneckResult.framePacingQuality === 'EXCELLENT' ? 'success' : 'default'}
                      size="small"
                      sx={{ fontWeight: 700 }}
                    />
                  </Stack>

                  <LinearProgress
                    variant="determinate"
                    value={Math.min(100, bottleneckResult.bottleneckPercentage * 2)}
                    color={bottleneckResult.bottleneckPercentage > 25 ? 'error' : 'warning'}
                    sx={{ height: 10, borderRadius: 5, my: 2 }}
                  />

                  <Typography variant="body1" sx={{ color: 'text.primary', fontWeight: 600, mb: 2, lineHeight: 1.6 }}>
                    {bottleneckResult.recommendation}
                  </Typography>

                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                    Resolution Scaling Note: At <strong>{bottleneckResult.resolution.toUpperCase()}</strong>, the workload balance shifts. Upgrading your resolution or enabling ray tracing increases GPU compute utilization and reduces CPU-side frametime variance.
                  </Typography>
                </Paper>
              ) : (
                <Paper variant="outlined" sx={{ p: 6, borderRadius: 2, textAlign: 'center' }}>
                  <SpeedIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Select your components and press Calculate
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Evaluates IPC throughput, GPU rasterization compute, and resolution scaling impact.
                  </Typography>
                </Paper>
              )}
            </Grid>
          </Grid>
        )}

        {/* ---------------- TAB 1: PSU WATTAGE CALCULATOR ---------------- */}
        {activeTab === 1 && (
          <Grid container spacing={3.5}>
            <Grid item xs={12} md={6}>
              <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                  Component Power Specs
                </Typography>

                {psuError && (
                  <Alert severity="error" sx={{ mb: 2.5, fontWeight: 700 }}>
                    {psuError}
                  </Alert>
                )}

                <Stack spacing={2}>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <TextField
                        label="CPU Base TDP (Watts)"
                        type="number"
                        value={cpuWatts}
                        onChange={(e) => setCpuWatts(Number(e.target.value))}
                        inputProps={{ min: 10, max: 500 }}
                        helperText="10W - 500W"
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        label="GPU Base TDP (Watts)"
                        type="number"
                        value={gpuWatts}
                        onChange={(e) => setGpuWatts(Number(e.target.value))}
                        inputProps={{ min: 20, max: 1000 }}
                        helperText="20W - 1000W"
                        fullWidth
                      />
                    </Grid>
                  </Grid>

                  <Grid container spacing={2}>
                    <Grid item xs={4}>
                      <TextField
                        label="RAM Sticks"
                        type="number"
                        value={ramSticks}
                        onChange={(e) => setRamSticks(Number(e.target.value))}
                        inputProps={{ min: 1, max: 8 }}
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={4}>
                      <TextField
                        label="M.2 NVMe SSDs"
                        type="number"
                        value={nvmeDrives}
                        onChange={(e) => setNvmeDrives(Number(e.target.value))}
                        inputProps={{ min: 0, max: 8 }}
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={4}>
                      <TextField
                        label="Case Fans"
                        type="number"
                        value={caseFans}
                        onChange={(e) => setCaseFans(Number(e.target.value))}
                        inputProps={{ min: 0, max: 20 }}
                        fullWidth
                      />
                    </Grid>
                  </Grid>

                  <FormControlLabel
                    control={<Switch checked={hasAio} onChange={(e) => setHasAio(e.target.checked)} />}
                    label="Liquid Cooler (AIO Pump + Fans)"
                  />

                  <FormControlLabel
                    control={<Switch checked={isOverclocked} onChange={(e) => setIsOverclocked(e.target.checked)} />}
                    label="CPU / GPU Overclocking Headroom (+15%)"
                  />

                  <FormControlLabel
                    control={<Switch checked={includeAging} onChange={(e) => setIncludeAging(e.target.checked)} />}
                    label="Capacitor Aging Longevity Buffer (+20%)"
                  />

                  <Button variant="contained" size="large" onClick={handleCalculatePsu} sx={{ fontWeight: 800, py: 1.25 }}>
                    Calculate Power Budget
                  </Button>
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12} md={6}>
              {psuResult ? (
                <Paper variant="outlined" sx={{ p: 3.5, borderRadius: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                    Recommended Power Supply Rating
                  </Typography>

                  <Stack direction="row" spacing={2} alignItems="center" sx={{ my: 2 }}>
                    <Typography variant="h2" sx={{ fontWeight: 900, color: 'primary.main' }}>
                      {psuResult.recommendedPsuWattage}W
                    </Typography>
                    <Box>
                      <Chip label={psuResult.suggestedRating} color="warning" sx={{ fontWeight: 800, mb: 0.5 }} />
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                        Peak Draw: <strong>{psuResult.totalPeakWatts}W</strong>
                      </Typography>
                    </Box>
                  </Stack>

                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1.5 }}>
                    Power Load Breakdown:
                  </Typography>

                  <Stack spacing={0.75} sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>CPU Peak Draw (with PL2 boost):</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{psuResult.breakdown.cpuWatts} W</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>GPU Effective Draw:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{psuResult.breakdown.gpuWatts} W</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>GPU Transient Spike Margin (10-20ms):</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'warning.main' }}>+{psuResult.breakdown.transientMarginWatts} W</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>Motherboard, RAM & NVMe Storage:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{psuResult.breakdown.motherboardWatts + psuResult.breakdown.ramWatts + psuResult.breakdown.storageWatts} W</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary' }}>Capacitor Degradation Longevity Safety:</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: 'success.main' }}>+{psuResult.breakdown.agingMarginWatts} W</Typography>
                    </Box>
                  </Stack>

                  <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', borderTop: '1px solid', borderColor: 'divider', pt: 1.5 }}>
                    Efficiency Sweet Spot: Running at ~50% load ({psuResult.efficiencySweetSpotWatts}W) yields maximum 80-Plus efficiency and near-silent fan operation.
                  </Typography>
                </Paper>
              ) : (
                <Paper variant="outlined" sx={{ p: 6, borderRadius: 2, textAlign: 'center' }}>
                  <PowerIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Enter Component Wattages and Calculate
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Includes modern GPU microsecond transient power spike buffers.
                  </Typography>
                </Paper>
              )}
            </Grid>
          </Grid>
        )}

        {/* ---------------- TAB 2: DISPLAY BANDWIDTH CALCULATOR ---------------- */}
        {activeTab === 2 && (
          <Grid container spacing={3.5}>
            <Grid item xs={12} md={5}>
              <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
                  Display Specifications
                </Typography>

                {displayError && (
                  <Alert severity="error" sx={{ mb: 2.5, fontWeight: 700 }}>
                    {displayError}
                  </Alert>
                )}

                <Stack spacing={2.5}>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <TextField
                        label="Horizontal (px)"
                        type="number"
                        value={dispWidth}
                        onChange={(e) => setDispWidth(Number(e.target.value))}
                        inputProps={{ min: 640, max: 15360 }}
                        helperText="640 - 15360"
                        fullWidth
                      />
                    </Grid>
                    <Grid item xs={6}>
                      <TextField
                        label="Vertical (px)"
                        type="number"
                        value={dispHeight}
                        onChange={(e) => setDispHeight(Number(e.target.value))}
                        inputProps={{ min: 480, max: 8640 }}
                        helperText="480 - 8640"
                        fullWidth
                      />
                    </Grid>
                  </Grid>

                  <TextField
                    label="Refresh Rate (Hz)"
                    type="number"
                    value={refreshRate}
                    onChange={(e) => setRefreshRate(Number(e.target.value))}
                    inputProps={{ min: 30, max: 1000 }}
                    helperText="30Hz - 1000Hz"
                    fullWidth
                  />

                  <TextField
                    select
                    label="Color Bit Depth"
                    value={bitDepth}
                    onChange={(e) => setBitDepth(Number(e.target.value) as any)}
                    fullWidth
                  >
                    <MenuItem value={8}>8-bit (Standard Dynamic Range, 16.7M Colors)</MenuItem>
                    <MenuItem value={10}>10-bit (High Dynamic Range, 1.07B Colors)</MenuItem>
                    <MenuItem value={12}>12-bit (Dolby Vision Mastering)</MenuItem>
                  </TextField>

                  <TextField
                    select
                    label="Chroma Subsampling"
                    value={chroma}
                    onChange={(e) => setChroma(e.target.value as any)}
                    fullWidth
                  >
                    <MenuItem value="4:4:4">4:4:4 (Uncompressed Color, Ideal for Text)</MenuItem>
                    <MenuItem value="4:2:2">4:2:2 (Video Compression)</MenuItem>
                    <MenuItem value="4:2:0">4:2:0 (Maximum Bandwidth Savings)</MenuItem>
                  </TextField>

                  <FormControlLabel
                    control={<Switch checked={hasHdr} onChange={(e) => setHasHdr(e.target.checked)} />}
                    label="High Dynamic Range (HDR10 / Dolby Vision)"
                  />

                  <Button variant="contained" size="large" onClick={handleCalculateDisplay} sx={{ fontWeight: 800, py: 1.25 }}>
                    Calculate Interface Compatibility
                  </Button>
                </Stack>
              </Paper>
            </Grid>

            <Grid item xs={12} md={7}>
              {displayResult ? (
                <Paper variant="outlined" sx={{ p: 3.5, borderRadius: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 800, mb: 1 }}>
                    Bandwidth Throughput Requirements
                  </Typography>

                  <Stack direction="row" spacing={2} alignItems="center" sx={{ my: 2 }}>
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>Raw Uncompressed</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 900, color: 'primary.main' }}>
                        {displayResult.uncompressedGbps} <span style={{ fontSize: 16 }}>Gbps</span>
                      </Typography>
                    </Box>
                    <Box sx={{ borderLeft: '1px solid', borderColor: 'divider', pl: 2 }}>
                      <Typography variant="caption" sx={{ color: 'text.secondary' }}>With VESA DSC (3:1)</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 900, color: 'success.main' }}>
                        {displayResult.compressedWithDscGbps} <span style={{ fontSize: 16 }}>Gbps</span>
                      </Typography>
                    </Box>
                  </Stack>

                  <Typography variant="subtitle2" sx={{ fontWeight: 800, mb: 1 }}>
                    Video Port & Cable Compatibility:
                  </Typography>

                  <Stack spacing={1.5}>
                    {displayResult.interfaces.map((iface: any) => (
                      <Paper
                        key={iface.name}
                        variant="outlined"
                        sx={{
                          p: 1.5,
                          borderRadius: 1.5,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          bgcolor: iface.isCompatibleUncompressed ? 'rgba(34, 197, 94, 0.05)' : 'background.paper',
                        }}
                      >
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                            {iface.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            Max Physical Bandwidth: {iface.maxBandwidthGbps} Gbps
                          </Typography>
                        </Box>

                        <Stack direction="row" spacing={1} alignItems="center">
                          {iface.isCompatibleUncompressed ? (
                            <Chip icon={<CheckCircleIcon />} label="Native Uncompressed" color="success" size="small" sx={{ fontWeight: 700 }} />
                          ) : iface.isCompatibleWithDsc ? (
                            <Chip icon={<CheckCircleIcon />} label="Compatible via DSC" color="warning" size="small" sx={{ fontWeight: 700 }} />
                          ) : (
                            <Chip icon={<CancelIcon />} label="Exceeds Bandwidth" color="error" size="small" sx={{ fontWeight: 700 }} />
                          )}
                        </Stack>
                      </Paper>
                    ))}
                  </Stack>
                </Paper>
              ) : (
                <Paper variant="outlined" sx={{ p: 6, borderRadius: 2, textAlign: 'center' }}>
                  <TvIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 1 }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    Enter Display Refresh Specs and Calculate
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Calculates pixel clock, CVT-RB blanking overhead, and HDMI/DP protocol limits.
                  </Typography>
                </Paper>
              )}
            </Grid>
          </Grid>
        )}

        <AdSlot placement="in_content" slotId="calculators_bottom" />
      </Container>
    </MainLayout>
  )
}
