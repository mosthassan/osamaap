export interface CropRectResult {
  drawX: number;
  drawY: number;
  drawW: number;
  drawH: number;
  maxOffsetX: number;
  maxOffsetY: number;
}

/**
 * Computes cover-fit image dimensions and clamped pan offsets inside a square crop viewport.
 * Ensures the source image always covers the circular crop frame without leaving blank gaps.
 */
export function computeCropLayout(
  imgWidth: number,
  imgHeight: number,
  viewportSize: number,
  zoom: number,
  offsetX: number,
  offsetY: number
): CropRectResult {
  const safeW = Math.max(1, imgWidth);
  const safeH = Math.max(1, imgHeight);
  const safeViewport = Math.max(1, viewportSize);
  const safeZoom = Math.min(3, Math.max(1, zoom));

  const baseScale = Math.max(safeViewport / safeW, safeViewport / safeH);
  const effectiveScale = baseScale * safeZoom;

  const drawW = safeW * effectiveScale;
  const drawH = safeH * effectiveScale;

  const maxOffsetX = Math.max(0, (drawW - safeViewport) / 2);
  const maxOffsetY = Math.max(0, (drawH - safeViewport) / 2);

  const clampedX = Math.max(-maxOffsetX, Math.min(maxOffsetX, offsetX));
  const clampedY = Math.max(-maxOffsetY, Math.min(maxOffsetY, offsetY));

  const drawX = (safeViewport - drawW) / 2 + clampedX;
  const drawY = (safeViewport - drawH) / 2 + clampedY;

  return {
    drawX,
    drawY,
    drawW,
    drawH,
    maxOffsetX,
    maxOffsetY,
  };
}
