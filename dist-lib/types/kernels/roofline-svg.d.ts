import type { RooflinePanel } from './types.js';
/**
 * Renders a standalone, theme-aware log-log Roofline (I, GFLOP/s) SVG diagram.
 * Pure string output makes it fast in browsers and deterministically testable in Node.
 */
export declare function renderRooflineSvg(panel: RooflinePanel, options?: {
    readonly projectedIntensity?: number;
}): string;
