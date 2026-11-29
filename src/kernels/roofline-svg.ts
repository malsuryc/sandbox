import type { RooflinePanel } from './types.ts'

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function formatTick(val: number): string {
  if (val >= 100) return String(Math.round(val))
  if (val >= 1) return Number.isInteger(val) ? String(val) : val.toFixed(1)
  return val.toFixed(val < 0.2 ? 3 : 2).replace(/0+$/, '').replace(/\.$/, '')
}

/**
 * Renders a standalone, theme-aware log-log Roofline (I, GFLOP/s) SVG diagram.
 * Pure string output makes it fast in browsers and deterministically testable in Node.
 */
export function renderRooflineSvg(
  panel: RooflinePanel,
  options: { readonly projectedIntensity?: number } = {},
): string {
  const width = 620
  const height = 290
  const padLeft = 56
  const padRight = 22
  const padTop = 22
  const padBottom = 38
  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom

  const { ceilings, points } = panel

  let minI = 0.125
  let maxI = 32
  for (const pt of points) {
    if (pt.arithmeticIntensity < minI * 1.15) minI = Math.min(minI, pt.arithmeticIntensity * 0.75)
    if (pt.arithmeticIntensity > maxI * 0.85) maxI = Math.max(maxI, pt.arithmeticIntensity * 1.35)
  }
  if (options.projectedIntensity !== undefined) {
    minI = Math.min(minI, options.projectedIntensity * 0.75)
    maxI = Math.max(maxI, options.projectedIntensity * 1.35)
  }
  maxI = Math.max(maxI, ceilings.ridgePointFlopsPerByte * 2.4)

  let minG = 0.5
  let maxG = Math.max(ceilings.activeComputePeakGflops * 1.55, 64)
  for (const pt of points) {
    if (pt.gflops > 0) {
      minG = Math.min(minG, pt.gflops * 0.65)
      maxG = Math.max(maxG, pt.gflops * 1.45)
    }
  }
  minG = Math.max(0.05, minG)

  const logMinI = Math.log10(minI)
  const logMaxI = Math.log10(maxI)
  const logMinG = Math.log10(minG)
  const logMaxG = Math.log10(maxG)

  const xOf = (intensity: number): number => {
    const clamped = Math.max(minI, Math.min(maxI, intensity))
    const t = (Math.log10(clamped) - logMinI) / (logMaxI - logMinI)
    return padLeft + t * plotW
  }

  const yOf = (gflops: number): number => {
    const clamped = Math.max(minG, Math.min(maxG, gflops))
    const t = (Math.log10(clamped) - logMinG) / (logMaxG - logMinG)
    return padTop + plotH - t * plotH
  }

  const xTicks = [0.125, 0.25, 0.5, 1, 2, 4, 8, 16, 32, 64].filter(v => v >= minI && v <= maxI)
  const yCandidates = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000]
  const yTicks = yCandidates.filter(v => v >= minG && v <= maxG)

  const ridgeI = ceilings.ridgePointFlopsPerByte
  const ridgeX = xOf(ridgeI)
  const peakY = yOf(ceilings.activeComputePeakGflops)

  // Roofline envelope: from (minI, min(BW*minI, Peak)) -> (ridgeI, Peak) -> (maxI, Peak)
  const startRoofG = Math.min(
    ceilings.peakBandwidthGBps * minI,
    ceilings.activeComputePeakGflops,
  )
  const roofStartX = xOf(minI)
  const roofStartY = yOf(startRoofG)
  const roofEndX = xOf(maxI)
  const roofKneeX = Math.max(roofStartX, Math.min(roofEndX, ridgeX))
  const roofPoints = `${roofStartX.toFixed(1)},${roofStartY.toFixed(1)} ${roofKneeX.toFixed(1)},${peakY.toFixed(1)} ${roofEndX.toFixed(1)},${peakY.toFixed(1)}`

  // Secondary scalar roof (useful when comparing scalar loops vs SIMD128)
  const showScalarRoof =
    ceilings.cpuScalarPeakGflops > minG &&
    ceilings.cpuScalarPeakGflops < ceilings.activeComputePeakGflops * 0.85
  const scalarRidgeI = ceilings.cpuScalarPeakGflops / ceilings.peakBandwidthGBps
  const scalarKneeX = xOf(Math.max(minI, scalarRidgeI))
  const scalarY = yOf(ceilings.cpuScalarPeakGflops)

  // Trajectory polyline connecting sequential runs
  const validPoints = points.filter(p => p.gflops > 0)
  const trajectoryAttr =
    validPoints.length >= 2
      ? validPoints.map(p => `${xOf(p.arithmeticIntensity).toFixed(1)},${yOf(p.gflops).toFixed(1)}`).join(' ')
      : ''

  const gridSvg = [
    ...xTicks.map(v => {
      const x = xOf(v).toFixed(1)
      return `<line x1="${x}" y1="${padTop}" x2="${x}" y2="${padTop + plotH}" class="ka-rf-grid" />
              <text x="${x}" y="${padTop + plotH + 15}" text-anchor="middle" class="ka-rf-tick">${formatTick(v)}</text>`
    }),
    ...yTicks.map(v => {
      const y = yOf(v).toFixed(1)
      return `<line x1="${padLeft}" y1="${y}" x2="${padLeft + plotW}" y2="${y}" class="ka-rf-grid" />
              <text x="${padLeft - 7}" y="${(Number(y) + 3.5).toFixed(1)}" text-anchor="end" class="ka-rf-tick">${formatTick(v)}</text>`
    }),
  ].join('\n')

  const projectedSvg =
    options.projectedIntensity !== undefined
      ? (() => {
          const px = xOf(options.projectedIntensity).toFixed(1)
          return `<line x1="${px}" y1="${padTop}" x2="${px}" y2="${padTop + plotH}" class="ka-rf-projected" />
                  <text x="${px}" y="${padTop + plotH - 6}" text-anchor="middle" class="ka-rf-proj-label">I=${options.projectedIntensity.toFixed(2)}</text>`
        })()
      : ''

  const pointsSvg = validPoints
    .map((pt, idx) => {
      const cx = xOf(pt.arithmeticIntensity)
      const cy = yOf(pt.gflops)
      const tone = !pt.passedAccuracy
        ? 'bad'
        : pt.backend === 'webgpu'
          ? 'gpu'
          : pt.regime === 'compute-bound'
            ? 'compute'
            : 'memory'
      const labelOffsetY = idx % 2 === 0 ? -10 : 15
      const labelAnchor = cx > padLeft + plotW - 95 ? 'end' : cx < padLeft + 55 ? 'start' : 'middle'
      const tooltip = `${pt.label} (${pt.precision.toUpperCase()}, N=${pt.n}) — I=${pt.arithmeticIntensity.toFixed(2)} FLOP/B, ${pt.gflops.toFixed(2)} GFLOP/s (${pt.pctOfRoof.toFixed(0)}% of roof, ${pt.regime})`

      return `
        <g class="ka-rf-point" data-tone="${tone}" data-latest="${pt.isLatest}" data-kernel="${escapeXml(pt.kernelId)}">
          <title>${escapeXml(tooltip)}</title>
          ${pt.isLatest ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="9.5" class="ka-rf-ring" />` : ''}
          <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${pt.isLatest ? '5.2' : '4.2'}" class="ka-rf-dot" />
          <text x="${cx.toFixed(1)}" y="${(cy + labelOffsetY).toFixed(1)}" text-anchor="${labelAnchor}" class="ka-rf-pt-label">${escapeXml(pt.label)} (${pt.gflops.toFixed(1)})</text>
        </g>
      `
    })
    .join('\n')

  return `
    <svg class="ka-roofline-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Log-log Roofline plot of Operational Intensity (FLOP/Byte) versus Throughput (GFLOP/s)">
      <rect x="${padLeft}" y="${padTop}" width="${Math.max(0, roofKneeX - padLeft).toFixed(1)}" height="${plotH}" class="ka-rf-zone-mem" />
      <rect x="${roofKneeX.toFixed(1)}" y="${padTop}" width="${Math.max(0, padLeft + plotW - roofKneeX).toFixed(1)}" height="${plotH}" class="ka-rf-zone-comp" />
      ${gridSvg}
      <rect x="${padLeft}" y="${padTop}" width="${plotW}" height="${plotH}" class="ka-rf-frame" />

      <line x1="${roofKneeX.toFixed(1)}" y1="${padTop}" x2="${roofKneeX.toFixed(1)}" y2="${padTop + plotH}" class="ka-rf-ridge" />
      <text x="${(roofKneeX + 5).toFixed(1)}" y="${padTop + 13}" class="ka-rf-ridge-label">Ridge I*=${ridgeI.toFixed(2)}</text>

      ${
        showScalarRoof
          ? `<line x1="${scalarKneeX.toFixed(1)}" y1="${scalarY.toFixed(1)}" x2="${roofEndX.toFixed(1)}" y2="${scalarY.toFixed(1)}" class="ka-rf-scalar" />
             <text x="${(roofEndX - 4).toFixed(1)}" y="${(scalarY - 4).toFixed(1)}" text-anchor="end" class="ka-rf-scalar-label">Scalar roof ${ceilings.cpuScalarPeakGflops.toFixed(1)} GFLOP/s</text>`
          : ''
      }

      <polyline points="${roofPoints}" class="ka-rf-envelope" />
      <text x="${(padLeft + 8).toFixed(1)}" y="${Math.max(padTop + 14, roofStartY - 6).toFixed(1)}" class="ka-rf-roof-label">BW ${ceilings.peakBandwidthGBps.toFixed(1)} GB/s × I</text>
      <text x="${(roofEndX - 5).toFixed(1)}" y="${Math.max(padTop + 13, peakY - 5).toFixed(1)}" text-anchor="end" class="ka-rf-roof-label">Peak ${ceilings.activeComputePeakGflops.toFixed(1)} GFLOP/s</text>

      ${projectedSvg}
      ${trajectoryAttr ? `<polyline points="${trajectoryAttr}" class="ka-rf-trajectory" />` : ''}
      ${pointsSvg}

      <text x="${padLeft + plotW / 2}" y="${height - 6}" text-anchor="middle" class="ka-rf-axis-title">Operational Intensity I (FLOP / Byte, log₁₀)</text>
      <text x="15" y="${padTop + plotH / 2}" text-anchor="middle" transform="rotate(-90 15 ${padTop + plotH / 2})" class="ka-rf-axis-title">Sustained GFLOP/s (log₁₀)</text>
    </svg>
  `.trim()
}
