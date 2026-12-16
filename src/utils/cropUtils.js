/**
 * cropUtils.js
 * Universal helper utilities and geometric calculation algorithms for
 * non-destructive cropping across WebPsize (Fast Mode & Browser Mode).
 */

/**
 * Determines whether a crop configuration represents an actual active crop
 * (i.e. not null, not undefined, and not a 100% full uncropped image).
 */
export function isRealCrop(crop) {
    if (!crop) return false;
    if (crop.aspectRatio === 'original') return false;
    if (crop.rect && typeof crop.rect.width === 'number' && typeof crop.rect.height === 'number') {
        const { x = 0, y = 0, width = 1, height = 1 } = crop.rect;
        const isFull = (x <= 0.005) && (y <= 0.005) && (width >= 0.995) && (height >= 0.995);
        if (isFull) {
            return false;
        }
        return true;
    }
    if (crop.zoom && Number(crop.zoom) > 1.001) return true;
    if (crop.centerX !== undefined && Math.abs(crop.centerX - 0.5) > 0.01) return true;
    if (crop.centerY !== undefined && Math.abs(crop.centerY - 0.5) > 0.01) return true;
    return false;
}

export const ASPECT_PRESETS = [
    { id: 'original', labelKey: 'crop.aspect.original', defaultLabel: 'Originál' },
    { id: 'free', labelKey: 'crop.aspect.free', defaultLabel: 'Volný' },
    { id: '1:1', labelKey: 'crop.aspect.1_1', defaultLabel: '1:1', ratio: 1.0, subKey: 'crop.social.ig_post' },
    { id: '4:5', labelKey: 'crop.aspect.4_5', defaultLabel: '4:5', ratio: 4 / 5, subKey: 'crop.social.ig_portrait' },
    { id: '9:16', labelKey: 'crop.aspect.9_16', defaultLabel: '9:16', ratio: 9 / 16, subKey: 'crop.social.stories_reels' },
    { id: '16:9', labelKey: 'crop.aspect.16_9', defaultLabel: '16:9', ratio: 16 / 9, subKey: 'crop.social.video_landscape' },
    { id: '3:2', labelKey: 'crop.aspect.3_2', defaultLabel: '3:2', ratio: 3 / 2, subKey: 'crop.social.classic_photo' },
    { id: 'custom', labelKey: 'crop.aspect.custom', defaultLabel: 'Vlastní' }
];

/**
 * Human readable label of a crop's aspect (never the raw ids 'free' / 'custom' / 'original').
 * With `withDims`, a custom crop is described by its pixel size (e.g. "800 × 400 px").
 */
export function getCropAspectLabel(crop, t, { withDims = false } = {}) {
    if (!crop) return '';
    if (withDims && crop.aspectRatio === 'custom' && crop.customWidth && crop.customHeight) {
        return `${crop.customWidth} × ${crop.customHeight} px`;
    }
    const preset = ASPECT_PRESETS.find(a => a.id === crop.aspectRatio);
    if (preset) return (t && t(preset.labelKey)) || preset.defaultLabel;
    return crop.aspectRatio || (t && t('browser.cards.cropDefault')) || 'Crop';
}

export function clamp(min, max, val) {
    return Math.max(min, Math.min(max, val));
}

/**
 * Calculates target numerical aspect ratio based on preset id and portrait flag.
 */
export function getTargetAspect(aspectId, portraitFlag, imgNatW = 1200, imgNatH = 800, socialPreset = null, customDims = null) {
    if (aspectId === 'original') {
        return imgNatW / imgNatH;
    }
    if (aspectId === 'free') return null;
    if (aspectId === 'custom') {
        if (customDims && customDims.width > 0 && customDims.height > 0) {
            return customDims.width / customDims.height;
        }
        return imgNatW / imgNatH;
    }
    if (aspectId === '1:1') return 1.0;
    if (aspectId === '4:5') return portraitFlag ? 4 / 5 : 5 / 4;
    if (aspectId === '9:16') return portraitFlag ? 9 / 16 : 16 / 9;
    if (aspectId === '16:9') return portraitFlag ? 9 / 16 : 16 / 9;
    if (aspectId === '3:2') return portraitFlag ? 2 / 3 : 3 / 2;
    if (socialPreset && socialPreset.width && socialPreset.height) {
        return socialPreset.width / socialPreset.height;
    }
    return null;
}

/**
 * Calculates initial centered crop rectangle for a given target aspect ratio.
 */
export function calculateInitialCropRect(targetAspect, imgNatW = 1200, imgNatH = 800) {
    if (!targetAspect || Math.abs(targetAspect - (imgNatW / imgNatH)) < 0.002) {
        return { x: 0, y: 0, width: 1.0, height: 1.0 };
    }
    const imgAspect = imgNatW / imgNatH;
    if (imgAspect >= targetAspect) {
        const w = targetAspect / imgAspect;
        return { x: Math.max(0, (1.0 - w) / 2), y: 0, width: Math.min(1.0, w), height: 1.0 };
    } else {
        const h = imgAspect / targetAspect;
        return { x: 0, y: Math.max(0, (1.0 - h) / 2), width: 1.0, height: Math.min(1.0, h) };
    }
}

/**
 * Calculates a normalized crop rectangle for exact pixel dimensions (width x height),
 * respecting the image natural bounds and preserving center position if provided.
 */
export function calculateExactPixelCropRect(pixelW, pixelH, imgNatW = 1200, imgNatH = 800, currentRect = null) {
    if (!pixelW || !pixelH || imgNatW <= 0 || imgNatH <= 0) {
        return { x: 0, y: 0, width: 1.0, height: 1.0 };
    }
    let targetW = Math.max(1, Math.round(pixelW));
    let targetH = Math.max(1, Math.round(pixelH));

    // If dimensions exceed image bounds, scale down proportionally to fit inside
    if (targetW > imgNatW || targetH > imgNatH) {
        const scale = Math.min(imgNatW / targetW, imgNatH / targetH);
        targetW = Math.max(1, Math.round(targetW * scale));
        targetH = Math.max(1, Math.round(targetH * scale));
    }

    const normW = targetW / imgNatW;
    const normH = targetH / imgNatH;

    let centerX = 0.5;
    let centerY = 0.5;
    if (currentRect && typeof currentRect.x === 'number' && typeof currentRect.width === 'number') {
        centerX = currentRect.x + currentRect.width / 2;
    }
    if (currentRect && typeof currentRect.y === 'number' && typeof currentRect.height === 'number') {
        centerY = currentRect.y + currentRect.height / 2;
    }

    let x = centerX - normW / 2;
    let y = centerY - normH / 2;

    x = Math.max(0, Math.min(1.0 - normW, x));
    y = Math.max(0, Math.min(1.0 - normH, y));

    return {
        x: Math.round(x * 10000) / 10000,
        y: Math.round(y * 10000) / 10000,
        width: Math.round(normW * 10000) / 10000,
        height: Math.round(normH * 10000) / 10000
    };
}

/**
 * Calculates resized normalized crop rectangle when dragging handles or moving center.
 * Handles 8 directions: 'nw', 'ne', 'se', 'sw', 'n', 's', 'e', 'w', and 'move'.
 */
export function calculateResizedCropRect({ startRect, handle, dx, dy, imgNatW, imgNatH, targetAspect }) {
    const normRatio = targetAspect ? targetAspect * (imgNatH / imgNatW) : null;
    const minW = Math.max(0.04, 30 / imgNatW);
    const minH = Math.max(0.04, 30 / imgNatH);
    let { x, y, width: w, height: h } = startRect;

    if (handle === 'move') {
        const newX = Math.max(0, Math.min(1.0 - w, x + dx));
        const newY = Math.max(0, Math.min(1.0 - h, y + dy));
        return { x: newX, y: newY, width: w, height: h };
    }

    if (handle === 'se') {
        let effDx = dx;
        if (normRatio) {
            effDx = Math.abs(dx) > Math.abs(dy * normRatio) ? dx : (dy * normRatio);
        }
        let newW = clamp(minW, 1.0 - x, w + effDx);
        let newH = normRatio ? newW / normRatio : clamp(minH, 1.0 - y, h + dy);
        if (normRatio) {
            if (y + newH > 1.0) {
                newH = 1.0 - y;
                newW = newH * normRatio;
            }
            if (x + newW > 1.0) {
                newW = 1.0 - x;
                newH = newW / normRatio;
            }
        }
        return { x, y, width: newW, height: newH };
    }
    if (handle === 'sw') {
        let effDx = -dx;
        if (normRatio) {
            effDx = Math.abs(-dx) > Math.abs(dy * normRatio) ? -dx : (dy * normRatio);
        }
        let newW = clamp(minW, x + w, w + effDx);
        let newH = normRatio ? newW / normRatio : clamp(minH, 1.0 - y, h + dy);
        if (normRatio) {
            if (y + newH > 1.0) {
                newH = 1.0 - y;
                newW = newH * normRatio;
            }
            if (newW > x + w) {
                newW = x + w;
                newH = newW / normRatio;
            }
        }
        let newX = x + (w - newW);
        return { x: newX, y, width: newW, height: newH };
    }
    if (handle === 'ne') {
        let effDx = dx;
        if (normRatio) {
            effDx = Math.abs(dx) > Math.abs(-dy * normRatio) ? dx : (-dy * normRatio);
        }
        let newW = clamp(minW, 1.0 - x, w + effDx);
        let newH = normRatio ? newW / normRatio : clamp(minH, y + h, h - dy);
        if (normRatio) {
            if (newH > y + h) {
                newH = y + h;
                newW = newH * normRatio;
            }
            if (x + newW > 1.0) {
                newW = 1.0 - x;
                newH = newW / normRatio;
            }
        }
        let newY = y + (h - newH);
        return { x, y: newY, width: newW, height: newH };
    }
    if (handle === 'nw') {
        let effDx = -dx;
        if (normRatio) {
            effDx = Math.abs(-dx) > Math.abs(-dy * normRatio) ? -dx : (-dy * normRatio);
        }
        let newW = clamp(minW, x + w, w + effDx);
        let newH = normRatio ? newW / normRatio : clamp(minH, y + h, h - dy);
        if (normRatio) {
            if (newH > y + h) {
                newH = y + h;
                newW = newH * normRatio;
            }
            if (newW > x + w) {
                newW = x + w;
                newH = newW / normRatio;
            }
        }
        let newX = x + (w - newW);
        let newY = y + (h - newH);
        return { x: newX, y: newY, width: newW, height: newH };
    }
    if (handle === 'e') {
        let newW = clamp(minW, 1.0 - x, w + dx);
        let newH = normRatio ? newW / normRatio : h;
        let newY = y;
        if (normRatio) {
            if (y + (h - newH) / 2 < 0) newY = 0;
            else if (y + (h - newH) / 2 + newH > 1.0) newY = 1.0 - newH;
            else newY = y + (h - newH) / 2;
            if (newH > 1.0) { newH = 1.0; newW = newH * normRatio; newY = 0; }
        }
        return { x, y: newY, width: newW, height: newH };
    }
    if (handle === 'w') {
        let newW = clamp(minW, x + w, w - dx);
        let newH = normRatio ? newW / normRatio : h;
        let newX = x + (w - newW);
        let newY = y;
        if (normRatio) {
            if (y + (h - newH) / 2 < 0) newY = 0;
            else if (y + (h - newH) / 2 + newH > 1.0) newY = 1.0 - newH;
            else newY = y + (h - newH) / 2;
            if (newH > 1.0) { newH = 1.0; newW = newH * normRatio; newY = 0; }
        }
        return { x: newX, y: newY, width: newW, height: newH };
    }
    if (handle === 's') {
        let newH = clamp(minH, 1.0 - y, h + dy);
        let newW = normRatio ? newH * normRatio : w;
        let newX = x;
        if (normRatio) {
            if (x + (w - newW) / 2 < 0) newX = 0;
            else if (x + (w - newW) / 2 + newW > 1.0) newX = 1.0 - newW;
            else newX = x + (w - newW) / 2;
            if (newW > 1.0) { newW = 1.0; newH = newW / normRatio; newX = 0; }
        }
        return { x: newX, y, width: newW, height: newH };
    }
    if (handle === 'n') {
        let newH = clamp(minH, y + h, h - dy);
        let newW = normRatio ? newH * normRatio : w;
        let newY = y + (h - newH);
        let newX = x;
        if (normRatio) {
            if (x + (w - newW) / 2 < 0) newX = 0;
            else if (x + (w - newW) / 2 + newW > 1.0) newX = 1.0 - newW;
            else newX = x + (w - newW) / 2;
            if (newW > 1.0) { newW = 1.0; newH = newW / normRatio; newX = 0; }
        }
        return { x: newX, y: newY, width: newW, height: newH };
    }
    return startRect;
}

/**
 * Adapts a source crop configuration safely to a target photo's dimensions.
 * Ensures aspect ratio is preserved and coordinates are strictly inside [0, 1].
 */
export function adaptCropToTarget(sourceCrop, targetWidth = 1200, targetHeight = 800) {
    if (!sourceCrop) return null;

    const aspectId = sourceCrop.aspectRatio || 'original';
    const isPortrait = sourceCrop.orientation === 'portrait';
    const customDims = (sourceCrop.customWidth && sourceCrop.customHeight)
        ? { width: sourceCrop.customWidth, height: sourceCrop.customHeight }
        : null;
    const targetAspect = getTargetAspect(aspectId, isPortrait, targetWidth, targetHeight, null, customDims);

    let rect;
    if (aspectId === 'custom' && customDims && customDims.width > 0 && customDims.height > 0) {
        rect = calculateExactPixelCropRect(customDims.width, customDims.height, targetWidth, targetHeight);
    } else if (targetAspect) {
        rect = calculateInitialCropRect(targetAspect, targetWidth, targetHeight);
    } else {
        const srcRect = sourceCrop.rect || { x: 0, y: 0, width: 1.0, height: 1.0 };
        const w = clamp(0.05, 1.0, srcRect.width || 1.0);
        const h = clamp(0.05, 1.0, srcRect.height || 1.0);
        const x = clamp(0, 1.0 - w, srcRect.x || 0);
        const y = clamp(0, 1.0 - h, srcRect.y || 0);
        rect = { x, y, width: w, height: h };
    }

    const tW = targetWidth || 1200;
    const tH = targetHeight || 800;

    return {
        rect,
        aspectRatio: aspectId,
        orientation: isPortrait ? 'portrait' : 'landscape',
        customWidth: sourceCrop.customWidth,
        customHeight: sourceCrop.customHeight,
        cropX: Math.round(rect.x * tW),
        cropY: Math.round(rect.y * tH),
        cropWidth: Math.round(rect.width * tW),
        cropHeight: Math.round(rect.height * tH),
        originalWidth: tW,
        originalHeight: tH,
        updatedAt: Date.now()
    };
}
