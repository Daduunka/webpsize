import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Eye, EyeOff, ZoomIn, ZoomOut, RotateCcw, Folder, AlertTriangle, Crop, RefreshCw, Check, Trash2 } from 'lucide-react';
import {
    ASPECT_PRESETS,
    clamp,
    getTargetAspect as getSharedTargetAspect,
    calculateInitialCropRect,
    calculateExactPixelCropRect,
    calculateResizedCropRect,
    isRealCrop,
    getCropAspectLabel
} from '../utils/cropUtils';
import { CropBox, CropToolbar } from './crop/CropOverlay';
import { toFileUrl } from '../utils/fileUrl';





const PreviewPanel = ({ isActive = true, file, watermark, previewData, settings, onCropChange, onRemoveCrop, onApplyCropToAll, height = 360 }) => {
    const { t } = useLanguage();
    const [localSrc, setLocalSrc] = useState(null);
    const [imgDims, setImgDims] = useState({ width: 0, height: 0 });
    const imgRef = useRef(null);
    const containerRef = useRef(null);
    // The workspace container is not rendered while the queue is empty (early return below),
    // so effects that observe it must re-run once it mounts – a plain ref would leave them detached.
    const [containerEl, setContainerEl] = useState(null);
    const setContainerNode = useCallback((el) => {
        containerRef.current = el;
        setContainerEl(el);
    }, []);

    // Interactive Crop State
    const [isCropEditing, setIsCropEditing] = useState(false);
    const [activeAspectId, setActiveAspectId] = useState('original');
    const [isPortrait, setIsPortrait] = useState(false);
    const [cropRect, setCropRect] = useState({ x: 0, y: 0, width: 1.0, height: 1.0 });
    const [customCropDims, setCustomCropDims] = useState(null);
    // Crop object most recently sent to the parent. When it comes back via file.crop,
    // the sync effect must not re-initialize the editor (that used to snap 'Vlastní'/'Volný' back to 'Originál').
    const lastEmittedCropRef = useRef(null);
    const syncContextRef = useRef({ key: {}, social: {} });

    // Standard Zoom & Pan State (Regular Mode)
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStartRef = useRef({ startX: 0, startY: 0, panX: 0, panY: 0, moved: false });
    const holdTimerRef = useRef(null);

    // Social Media Mode State
    const initialH = typeof height === 'number' && !isNaN(height) ? height : 600;
    const [containerDims, setContainerDims] = useState({ width: 800, height: initialH });
    const [isDraggingSocial, setIsDraggingSocial] = useState(false);
    const socialDragRef = useRef({ startX: 0, startY: 0, startCenterX: 0.5, startCenterY: 0.5, maxTravelX: 0, maxTravelY: 0 });

    const isSocialMode = Boolean(settings?.socialPreset && settings?.cropMode === 'canvas');
    const socialCrop = (file && file.crop) || { centerX: 0.5, centerY: 0.5, zoom: 1.0 };
    const socialZoom = Math.max(1.0, Math.min(3.0, socialCrop.zoom || 1.0));


    // Observe Container Dimensions for Dynamic Canvas & Preview Fitting
    useEffect(() => {
        if (!containerEl) return;
        let rafId = null;
        const ro = new ResizeObserver((entries) => {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
                rafId = null;
                for (let entry of entries) {
                    if (entry.contentRect.width > 0 && entry.contentRect.height > 0) {
                        setContainerDims({
                            width: Math.round(entry.contentRect.width),
                            height: Math.round(entry.contentRect.height)
                        });
                    }
                }
            });
        });
        ro.observe(containerEl);
        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            ro.disconnect();
        };
    }, [containerEl]);

    // Observe Image Natural / Rendered Dimensions
    useEffect(() => {
        if (!imgRef.current) return;

        const observer = new ResizeObserver((entries) => {
            for (let entry of entries) {
                setImgDims({
                    width: entry.contentRect.width,
                    height: entry.contentRect.height
                });
            }
        });

        observer.observe(imgRef.current);
        return () => observer.disconnect();
    }, [localSrc, previewData]);


    const isRawFile = (pathStr) => {
        if (!pathStr || typeof pathStr !== "string") return false;
        return /\.(nef|nrw|cr2|cr3|crw|arw|dng|raf|rw2|orf|pef|srw|erf|mrw|heic|heif)$/i.test(pathStr);
    };

    // Handle File Changes
    const [imgLoadError, setImgLoadError] = useState(false);

    useEffect(() => {
        setImgLoadError(false);
        if (file && file.path && typeof file.path === 'string') {
            if (isRawFile(file.path) && window.electron?.browserGetLargePreview) {
                window.electron.browserGetLargePreview(file.path)
                    .then(res => {
                        if (res && res.dataUrl) {
                            setLocalSrc(res.dataUrl);
                        } else {
                            setImgLoadError(true);
                        }
                    })
                    .catch(() => setImgLoadError(true));
            } else {
                const src = toFileUrl(file.path);
                setLocalSrc(src);
            }
            setZoom(1);
            setPan({ x: 0, y: 0 });
        } else if (file && file.preview) {
            setLocalSrc(file.preview);
            setZoom(1);
            setPan({ x: 0, y: 0 });
        } else {
            setLocalSrc(null);
        }
    }, [file]);

    const previewUrl = previewData ? previewData.url : null;
    const activeSrc = previewUrl || localSrc;

    const [showOriginal, setShowOriginal] = useState(false);

    // Helper: calculate target aspect ratio for a preset ID
    const getTargetAspect = useCallback((aspectId, portraitFlag) => {
        const imgNatW = (file && file.width) || imgDims.width || 1200;
        const imgNatH = (file && file.height) || imgDims.height || 800;
        return getSharedTargetAspect(aspectId, portraitFlag, imgNatW, imgNatH, settings?.socialPreset, customCropDims);
    }, [file, imgDims, settings, customCropDims]);

    const getNatDims = () => ({
        w: (file && file.width) || imgDims.width || 1200,
        h: (file && file.height) || imgDims.height || 800
    });

    // Human readable crop label (never the raw ids 'free' / 'custom' / 'original')
    const getCropLabel = (crop) => getCropAspectLabel(crop, t, { withDims: true });

    const emitCropChange = (cropData) => {
        lastEmittedCropRef.current = cropData;
        onCropChange?.(cropData);
    };

    const emitRemoveCrop = () => {
        lastEmittedCropRef.current = null;
        onRemoveCrop?.();
    };

    // Synchronize crop state when active file changes (or the crop was changed from outside, e.g. "apply to all")
    useEffect(() => {
        const fileKey = file?.path ?? file?.name ?? null;
        const prevCtx = syncContextRef.current;
        const sameContext = prevCtx.key === fileKey && prevCtx.social === settings?.socialPreset;
        syncContextRef.current = { key: fileKey, social: settings?.socialPreset };
        // Echo of our own change → keep the editor state as the user left it
        if (sameContext && (file?.crop ?? null) === lastEmittedCropRef.current) return;
        lastEmittedCropRef.current = file?.crop ?? null;

        if (file?.crop?.customWidth && file?.crop?.customHeight) {
            setCustomCropDims({ width: file.crop.customWidth, height: file.crop.customHeight });
        } else {
            setCustomCropDims(null);
        }

        if (file && isRealCrop(file.crop) && file.crop.rect) {
            setCropRect(file.crop.rect);
            if (file.crop.aspectRatio) {
                setActiveAspectId(file.crop.aspectRatio);
            }
            if (file.crop.orientation === 'portrait') {
                setIsPortrait(true);
            } else if (file.crop.orientation === 'landscape') {
                setIsPortrait(false);
            }
        } else if (settings?.socialPreset && settings.socialPreset.width && settings.socialPreset.height) {
            const spW = settings.socialPreset.width;
            const spH = settings.socialPreset.height;
            const spRatio = spW / spH;
            setIsPortrait(spH > spW);
            const imgNatW = (file && file.width) || imgDims.width || 1200;
            const imgNatH = (file && file.height) || imgDims.height || 800;
            const imgAspect = imgNatW / imgNatH;
            let baseW = 1.0, baseH = 1.0, baseX = 0, baseY = 0;
            if (imgAspect >= spRatio) {
                baseH = 1.0;
                baseW = spRatio / imgAspect;
                baseX = (1.0 - baseW) / 2;
            } else {
                baseW = 1.0;
                baseH = imgAspect / spRatio;
                baseY = (1.0 - baseH) / 2;
            }
            setCropRect({ x: baseX, y: baseY, width: baseW, height: baseH });
            setActiveAspectId('social');
        } else {
            setCropRect({ x: 0, y: 0, width: 1.0, height: 1.0 });
            setActiveAspectId('original');
        }
    }, [file?.path, file?.crop, settings?.socialPreset]);

    // Keyboard shortcut: C to toggle crop mode, Esc to exit, Enter to confirm
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Hidden Fast-mode preview must not toggle its crop editor while Browser/Settings are shown
            if (!isActive) return;
            const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
            if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;
            if (e.key === 'c' || e.key === 'C') {
                if (!e.metaKey && !e.ctrlKey && !e.altKey) {
                    e.preventDefault();
                    setIsCropEditing(prev => !prev);
                }
            } else if (e.key === 'Escape' && isCropEditing) {
                e.preventDefault();
                setIsCropEditing(false);
            } else if ((e.key === 'Enter' || e.key === 'Return' || e.code === 'NumpadEnter') && isCropEditing) {
                e.preventDefault();
                setIsCropEditing(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isCropEditing, isActive]);

    // Aspect preset selection handler
    const handleSelectAspect = (aspId, keepRect = false) => {
        const { w: imgNatW, h: imgNatH } = getNatDims();
        if (aspId === 'original') {
            setActiveAspectId('original');
            setIsPortrait(imgNatH > imgNatW);
            setCropRect({ x: 0, y: 0, width: 1.0, height: 1.0 });
            emitRemoveCrop();
            return;
        }
        setActiveAspectId(aspId);

        if (aspId === 'free') {
            // Free crop: keep the current frame; when it covers the whole photo, inset it so handles are reachable
            let freeRect = cropRect;
            if (!keepRect && (!freeRect || (freeRect.x <= 0.001 && freeRect.y <= 0.001 && freeRect.width >= 0.999 && freeRect.height >= 0.999))) {
                freeRect = { x: 0.05, y: 0.05, width: 0.9, height: 0.9 };
            }
            setCropRect(freeRect);
            emitCropChange({
                aspectRatio: 'free',
                orientation: isPortrait ? 'portrait' : 'landscape',
                rect: freeRect,
                zoom: 1.0
            });
            return;
        }

        if (aspId === 'custom') {
            const dims = (customCropDims && customCropDims.width > 0 && customCropDims.height > 0)
                ? customCropDims
                : {
                    width: Math.round((cropRect?.width || 1.0) * imgNatW) || imgNatW,
                    height: Math.round((cropRect?.height || 1.0) * imgNatH) || imgNatH
                };
            applyCustomDims(dims);
            return;
        }

        const targetAspect = getTargetAspect(aspId, isPortrait);
        const newRect = calculateInitialCropRect(targetAspect, imgNatW, imgNatH);
        setCropRect(newRect);
        emitCropChange({
            aspectRatio: aspId,
            orientation: isPortrait ? 'portrait' : 'landscape',
            rect: newRect,
            zoom: 1.0
        });
    };

    // Custom pixel dimensions (Šířka × Výška px)
    const applyCustomDims = (dims) => {
        const { w: imgNatW, h: imgNatH } = getNatDims();
        const nextPortrait = dims.height > dims.width;
        setActiveAspectId('custom');
        setCustomCropDims(dims);
        setIsPortrait(nextPortrait);
        const newRect = calculateExactPixelCropRect(dims.width, dims.height, imgNatW, imgNatH, cropRect);
        setCropRect(newRect);
        emitCropChange({
            aspectRatio: 'custom',
            customWidth: dims.width,
            customHeight: dims.height,
            orientation: nextPortrait ? 'portrait' : 'landscape',
            rect: newRect,
            zoom: 1.0
        });
    };

    // Swap orientation (Portrait <-> Landscape)
    const handleSwapOrientation = () => {
        if (activeAspectId === 'custom' && customCropDims) {
            applyCustomDims({ width: customCropDims.height, height: customCropDims.width });
            return;
        }
        const nextPortrait = !isPortrait;
        setIsPortrait(nextPortrait);
        const targetAspect = getTargetAspect(activeAspectId, nextPortrait);
        const imgNatW = (file && file.width) || imgDims.width || 1200;
        const imgNatH = (file && file.height) || imgDims.height || 800;

        let newRect;
        if (!targetAspect) {
            newRect = { x: cropRect.y, y: cropRect.x, width: cropRect.height, height: cropRect.width };
        } else {
            newRect = calculateInitialCropRect(targetAspect, imgNatW, imgNatH);
        }
        setCropRect(newRect);
        emitCropChange({
            aspectRatio: activeAspectId,
            orientation: nextPortrait ? 'portrait' : 'landscape',
            rect: newRect,
            zoom: 1.0
        });
    };

    // Reset crop to full coverage of current aspect
    const handleResetCrop = () => {
        if (activeAspectId === 'original') {
            setCropRect({ x: 0, y: 0, width: 1.0, height: 1.0 });
            emitRemoveCrop();
            return;
        }
        const targetAspect = getTargetAspect(activeAspectId, isPortrait);
        const imgNatW = (file && file.width) || imgDims.width || 1200;
        const imgNatH = (file && file.height) || imgDims.height || 800;
        const newRect = calculateInitialCropRect(targetAspect, imgNatW, imgNatH);
        setCropRect(newRect);
        let customPart = {};
        if (activeAspectId === 'custom') {
            const resetDims = {
                width: Math.round(newRect.width * imgNatW),
                height: Math.round(newRect.height * imgNatH)
            };
            setCustomCropDims(resetDims);
            customPart = { customWidth: resetDims.width, customHeight: resetDims.height };
        }
        emitCropChange({
            aspectRatio: activeAspectId,
            orientation: isPortrait ? 'portrait' : 'landscape',
            ...customPart,
            rect: newRect,
            zoom: 1.0
        });
    };

    // Remove / delete crop
    const handleDeleteCrop = () => {
        setCropRect({ x: 0, y: 0, width: 1.0, height: 1.0 });
        setActiveAspectId('original');
        setCustomCropDims(null);
        setIsCropEditing(false);
        emitRemoveCrop();
    };

    // Standard Mode Pan & Compare Handlers
    const handleMouseDown = (e) => {
        if (e.button !== 0 || isSocialMode || isCropEditing) return;
        e.preventDefault();

        if (holdTimerRef.current) {
            clearTimeout(holdTimerRef.current);
            holdTimerRef.current = null;
        }

        dragStartRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            panX: pan.x,
            panY: pan.y,
            moved: false
        };

        // When clicking and holding still on the photo without moving, display original for inspection
        holdTimerRef.current = setTimeout(() => {
            if (!dragStartRef.current.moved) {
                setShowOriginal(true);
            }
        }, 130);
    };

    const handleMouseMove = (e) => {
        if (isSocialMode || isCropEditing) return;

        // If mouse button is held down
        if (e.buttons === 1 && dragStartRef.current.startX !== undefined) {
            const dx = e.clientX - dragStartRef.current.startX;
            const dy = e.clientY - dragStartRef.current.startY;
            const dist = Math.hypot(dx, dy);

            // Drag threshold: if user moves cursor > 4px, it is a PAN gesture, NOT compare!
            if (dist > 4) {
                if (holdTimerRef.current) {
                    clearTimeout(holdTimerRef.current);
                    holdTimerRef.current = null;
                }
                if (!dragStartRef.current.moved) {
                    dragStartRef.current.moved = true;
                    setIsDragging(true);
                    setShowOriginal(false); // Never show original when panning
                }
                setPan({
                    x: dragStartRef.current.panX + dx,
                    y: dragStartRef.current.panY + dy
                });
            }
        }
    };

    const handleMouseUp = () => {
        if (isSocialMode || isCropEditing) return;
        if (holdTimerRef.current) {
            clearTimeout(holdTimerRef.current);
            holdTimerRef.current = null;
        }
        setIsDragging(false);
        setShowOriginal(false);
        dragStartRef.current = {};
    };

    const handleMouseLeave = () => {
        if (isSocialMode || isCropEditing) return;
        if (holdTimerRef.current) {
            clearTimeout(holdTimerRef.current);
            holdTimerRef.current = null;
        }
        setIsDragging(false);
        setShowOriginal(false);
        dragStartRef.current = {};
    };

    const displaySrc = isCropEditing ? localSrc : (showOriginal ? localSrc : (previewUrl || localSrc));


    // Zoom Step Function
    const stepZoom = (delta) => {
        setZoom(prev => {
            let next = prev + delta;
            next = Math.round(next * 4) / 4;
            next = Math.min(Math.max(next, 0.25), 3.0);
            if (next === 1) setPan({ x: 0, y: 0 });
            return next;
        });
    };

    // Wheel Zoom for Standard Mode
    const handleStandardWheel = (e) => {
        if (!imgRef.current || !containerRef.current || isSocialMode) return;
        e.preventDefault();
        const delta = -e.deltaY * 0.001;
        let newZoom = Math.min(Math.max(zoom + delta, 0.1), 3.0);
        if (Math.abs(newZoom - 1) < 0.04) {
            newZoom = 1;
            setPan({ x: 0, y: 0 });
        }
        setZoom(newZoom);
    };

    useEffect(() => {
        const container = containerEl;
        if (!container || isSocialMode) return;
        container.addEventListener('wheel', handleStandardWheel, { passive: false });
        return () => container.removeEventListener('wheel', handleStandardWheel);
    }, [containerEl, zoom, pan, isSocialMode]);

    // Social Media Mode Calculations
    const socialPreset = settings?.socialPreset;
    const targetAspect = socialPreset ? (socialPreset.width / socialPreset.height) : 1;

    // Available space inside container for canvas
    const availW = Math.max(120, containerDims.width - 32);
    const availH = Math.max(120, containerDims.height - 76); // reserves room for bottom bar and top margins

    let canvasW = availW;
    let canvasH = availH;
    if (availW / availH > targetAspect) {
        canvasH = availH;
        canvasW = Math.round(availH * targetAspect);
    } else {
        canvasW = availW;
        canvasH = Math.round(availW / targetAspect);
    }

    const imgNaturalW = (file && file.width) || imgDims.width || 1200;
    const imgNaturalH = (file && file.height) || imgDims.height || 800;
    const imgAspect = imgNaturalW / imgNaturalH;

    // Cover math: photo fills 100% of canvas with zero blank borders
    let baseW = canvasW;
    let baseH = canvasH;
    if (imgAspect >= targetAspect) {
        baseH = canvasH;
        baseW = canvasH * imgAspect;
    } else {
        baseW = canvasW;
        baseH = canvasW / imgAspect;
    }

    const currentImgW = baseW * socialZoom;
    const currentImgH = baseH * socialZoom;
    const maxTravelX = Math.max(0, currentImgW - canvasW);
    const maxTravelY = Math.max(0, currentImgH - canvasH);

    const currentCenterX = typeof socialCrop.centerX === 'number' ? socialCrop.centerX : 0.5;
    const currentCenterY = typeof socialCrop.centerY === 'number' ? socialCrop.centerY : 0.5;

    const socialPosX = -(currentCenterX * maxTravelX);
    const socialPosY = -(currentCenterY * maxTravelY);

    // Social Drag Handlers
    const handleSocialMouseDown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        setIsDraggingSocial(true);
        socialDragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            startCenterX: currentCenterX,
            startCenterY: currentCenterY,
            maxTravelX,
            maxTravelY
        };
    };

    useEffect(() => {
        if (!isDraggingSocial) return;

        const handleMouseMove = (e) => {
            const { startX, startY, startCenterX, startCenterY, maxTravelX: curMaxX, maxTravelY: curMaxY } = socialDragRef.current;
            const dx = e.clientX - startX;
            const dy = e.clientY - startY;

            let newCenterX = startCenterX;
            let newCenterY = startCenterY;

            if (curMaxX > 0) {
                const startPixelOffset = -startCenterX * curMaxX;
                const newPixelOffset = Math.min(0, Math.max(-curMaxX, startPixelOffset + dx));
                newCenterX = -newPixelOffset / curMaxX;
            }

            if (curMaxY > 0) {
                const startPixelOffset = -startCenterY * curMaxY;
                const newPixelOffset = Math.min(0, Math.max(-curMaxY, startPixelOffset + dy));
                newCenterY = -newPixelOffset / curMaxY;
            }

            onCropChange?.({
                centerX: Math.max(0, Math.min(1, newCenterX)),
                centerY: Math.max(0, Math.min(1, newCenterY)),
                zoom: socialZoom
            });
        };

        const handleMouseUp = () => {
            setIsDraggingSocial(false);
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDraggingSocial, onCropChange, socialZoom]);

    // Social Wheel Zoom Listener
    const handleSocialWheel = (e) => {
        e.preventDefault();
        const delta = -e.deltaY * 0.0015;
        const newZoom = Math.min(3.0, Math.max(1.0, Math.round((socialZoom + delta) * 100) / 100));
        if (newZoom !== socialZoom) {
            onCropChange?.({
                centerX: currentCenterX,
                centerY: currentCenterY,
                zoom: newZoom
            });
        }
    };

    // Reset Social Crop to Centered Cover
    const handleResetSocialCrop = () => {
        onCropChange?.({
            centerX: 0.5,
            centerY: 0.5,
            zoom: 1.0
        });
    };

    // Formatting Helpers
    const formatBytes = (bytes, decimals = 1) => {
        if (!+bytes) return '0 B';
        const k = 1024;
        const dm = decimals < 0 ? 0 : decimals;
        const sizes = ['B', 'kB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
    };

    const hasCorruptError = file && (file.error || file.status === 'error' || imgLoadError);

    if (hasCorruptError) {
        return (
            <div className="glass-panel" style={{
                height: typeof height === 'number' ? `${height}px` : (height || '100%'),
                flex: height === '100%' ? 1 : 'none',
                flexShrink: height === '100%' ? 1 : 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '30px',
                textAlign: 'center',
                borderRadius: 'var(--radius-lg)',
                gap: '14px',
                background: 'rgba(239, 68, 68, 0.05)',
                border: '1px solid rgba(239, 68, 68, 0.25)'
            }}>
                <div style={{
                    width: '56px',
                    height: '56px',
                    borderRadius: '50%',
                    background: 'rgba(239, 68, 68, 0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ef4444'
                }}>
                    <AlertTriangle size={32} />
                </div>
                <div style={{ maxWidth: '420px' }}>
                    <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#f87171', marginBottom: '6px' }}>
                        {t('preview.corruptedTitle') || 'Soubor nelze načíst'}
                    </h3>
                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, margin: 0 }}>
                        {file.error || t('preview.corruptedDesc') || 'Soubor je poškozený, má neplatnou hlavičku nebo nepodporovaný formát obrazu.'}
                    </p>
                    <div style={{
                        marginTop: '12px',
                        fontSize: '11px',
                        fontFamily: 'monospace',
                        color: 'rgba(255,255,255,0.6)',
                        background: 'rgba(0,0,0,0.35)',
                        padding: '4px 10px',
                        borderRadius: '4px',
                        wordBreak: 'break-all'
                    }}>
                        {file.name || file.path}
                    </div>
                </div>
            </div>
        );
    }

    if (!file || !activeSrc) {
        return (
            <div className="glass-panel" style={{
                height: typeof height === 'number' ? `${height}px` : (height || '100%'),
                flex: height === '100%' ? 1 : 'none',
                flexShrink: height === '100%' ? 1 : 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-secondary)',
                borderRadius: 'var(--radius-lg)',
                gap: '10px'
            }}>
                <EyeOff size={48} style={{ opacity: 0.3 }} />
                <h3 style={{ fontSize: '16px', fontWeight: 600 }}>{t('preview.noPreview')}</h3>
            </div>
        );
    }

    // Watermark Overlay for Standard Mode
    const renderStandardWatermark = () => {
        if (showOriginal) return null;
        if (!watermark || !watermark.enabled || imgDims.width === 0 || imgDims.height === 0) return null;

        const padX = (watermark.paddingX !== undefined ? watermark.paddingX : watermark.padding) || 20;
        const padY = (watermark.paddingY !== undefined ? watermark.paddingY : watermark.padding) || 20;
        const px = `${padX}px`;
        const py = `${padY}px`;
        let posStyle = {};

        switch (watermark.position) {
            case 'top-left': posStyle = { top: py, left: px }; break;
            case 'top-center': posStyle = { top: py, left: '50%', transform: 'translateX(-50%)' }; break;
            case 'top-right': posStyle = { top: py, right: px }; break;
            case 'center-left': posStyle = { top: '50%', left: px, transform: 'translateY(-50%)' }; break;
            case 'center': posStyle = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }; break;
            case 'center-right': posStyle = { top: '50%', right: px, transform: 'translateY(-50%)' }; break;
            case 'bottom-left': posStyle = { bottom: py, left: px }; break;
            case 'bottom-center': posStyle = { bottom: py, left: '50%', transform: 'translateX(-50%)' }; break;
            case 'bottom-right': posStyle = { bottom: py, right: px }; break;
            default: posStyle = { bottom: py, right: px };
        }

        const commonStyle = {
            position: 'absolute',
            opacity: watermark.opacity / 100,
            zIndex: 10,
            pointerEvents: 'none',
            ...posStyle
        };

        const orientation = file.orientation || 'square';

        if (watermark.type === 'text') {
            const scaleVal = watermark.fontSize !== undefined
                ? watermark.fontSize
                : (orientation === 'landscape' ? (watermark.landscapeScale || 5) : (watermark.portraitScale || 5));
            const fontSizePx = (imgDims.height * scaleVal) / 100;

            return (
                <div style={{
                    ...commonStyle,
                    color: watermark.color,
                    fontSize: `${fontSizePx}px`,
                    fontFamily: 'Arial, sans-serif',
                    whiteSpace: 'nowrap',
                    textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                    userSelect: 'none'
                }}>
                    {watermark.text}
                </div>
            );
        } else if (watermark.type === 'image' && watermark.imagePath && typeof watermark.imagePath === 'string') {
            const imgScaleVal = watermark.imageScale !== undefined
                ? watermark.imageScale
                : (orientation === 'landscape' ? (watermark.landscapeImageScale || 20) : (watermark.portraitImageScale || 20));
            const widthPx = (imgDims.width * imgScaleVal) / 100;
            const wmSrc = toFileUrl(watermark.imagePath);

            return (
                <img
                    src={wmSrc}
                    alt="watermark"
                    style={{
                        ...commonStyle,
                        width: `${widthPx}px`,
                        height: 'auto',
                        maxWidth: '85%',
                        maxHeight: '85%',
                        objectFit: 'contain'
                    }}
                />
            );
        }
        return null;
    };

    // Watermark Overlay for Social Canvas Mode
    const renderSocialWatermark = () => {
        if (!watermark || !watermark.enabled || canvasW === 0 || canvasH === 0 || !socialPreset) return null;

        const padX = (watermark.paddingX !== undefined ? watermark.paddingX : watermark.padding) || 20;
        const padY = (watermark.paddingY !== undefined ? watermark.paddingY : watermark.padding) || 20;
        const scaleFactor = canvasH / socialPreset.height;
        const px = `${Math.round(padX * scaleFactor)}px`;
        const py = `${Math.round(padY * scaleFactor)}px`;

        let posStyle = {};
        switch (watermark.position) {
            case 'top-left': posStyle = { top: py, left: px }; break;
            case 'top-center': posStyle = { top: py, left: '50%', transform: 'translateX(-50%)' }; break;
            case 'top-right': posStyle = { top: py, right: px }; break;
            case 'center-left': posStyle = { top: '50%', left: px, transform: 'translateY(-50%)' }; break;
            case 'center': posStyle = { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }; break;
            case 'center-right': posStyle = { top: '50%', right: px, transform: 'translateY(-50%)' }; break;
            case 'bottom-left': posStyle = { bottom: py, left: px }; break;
            case 'bottom-center': posStyle = { bottom: py, left: '50%', transform: 'translateX(-50%)' }; break;
            case 'bottom-right': posStyle = { bottom: py, right: px }; break;
            default: posStyle = { bottom: py, right: px };
        }

        const commonStyle = {
            position: 'absolute',
            opacity: watermark.opacity / 100,
            zIndex: 10,
            pointerEvents: 'none',
            ...posStyle
        };

        if (watermark.type === 'text') {
            const fontSizePx = (canvasH * (watermark.fontSize || 5)) / 100;
            return (
                <div style={{
                    ...commonStyle,
                    color: watermark.color,
                    fontSize: `${fontSizePx}px`,
                    fontFamily: 'Arial, sans-serif',
                    whiteSpace: 'nowrap',
                    textShadow: '0 2px 4px rgba(0,0,0,0.5)',
                    userSelect: 'none'
                }}>
                    {watermark.text}
                </div>
            );
        } else if (watermark.type === 'image' && watermark.imagePath) {
            const imgScaleVal = watermark.imageScale || 20;
            const widthPx = (canvasW * imgScaleVal) / 100;
            const wmSrc = toFileUrl(watermark.imagePath);
            return (
                <img
                    src={wmSrc}
                    alt="watermark"
                    style={{
                        ...commonStyle,
                        width: `${widthPx}px`,
                        height: 'auto',
                        maxWidth: '85%',
                        maxHeight: '85%',
                        objectFit: 'contain'
                    }}
                />
            );
        }
        return null;
    };

    return (
        <div className="glass-panel" style={{
            height: typeof height === 'number' ? `${height}px` : (height || '100%'),
            flex: height === '100%' ? 1 : 'none',
            flexShrink: height === '100%' ? 1 : 0,
            padding: '0',
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            position: 'relative',
            background: '#09090b',
            userSelect: 'none'
        }}>
            {/* Main Visual Workspace Container */}
            <div
                ref={setContainerNode}
                style={{
                    flex: 1,
                    overflow: 'hidden',
                    position: 'relative',
                    cursor: isSocialMode ? (isDraggingSocial ? 'grabbing' : 'grab') : (isDragging ? 'grabbing' : 'grab'),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: `repeating-conic-gradient(#1a1a1a 0% 25%, #111 0% 50%) 50% / 20px 20px`
                }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseLeave}
            >
                {isSocialMode ? (
                    /* ----------------------------------------------------
                       SOCIAL CANVAS EDITOR (Canva-like fixed canvas frame)
                       ---------------------------------------------------- */
                    <div
                        onWheel={handleSocialWheel}
                        onMouseDown={handleSocialMouseDown}
                        style={{
                            width: `${canvasW}px`,
                            height: `${canvasH}px`,
                            position: 'relative',
                            overflow: 'hidden',
                            borderRadius: '8px',
                            boxShadow: '0 12px 40px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.18)',
                            background: '#000',
                            cursor: isDraggingSocial ? 'grabbing' : 'grab',
                            transition: isDraggingSocial ? 'none' : 'box-shadow 0.2s ease'
                        }}
                    >
                        {/* The Cover Photo */}
                        <img
                            src={localSrc}
                            alt="Social Canvas Photo"
                            draggable={false}
                            onError={() => setImgLoadError(true)}
                            style={{
                                position: 'absolute',
                                left: `${socialPosX}px`,
                                top: `${socialPosY}px`,
                                width: `${currentImgW}px`,
                                height: `${currentImgH}px`,
                                maxWidth: 'none',
                                maxHeight: 'none',
                                display: 'block',
                                pointerEvents: 'none',
                                userSelect: 'none',
                                transition: isDraggingSocial ? 'none' : 'transform 0.05s ease-out'
                            }}
                        />

                        {/* Interactive Photography Grid (Rule of Thirds) during Drag */}
                        {isDraggingSocial && (
                            <div style={{
                                position: 'absolute',
                                inset: 0,
                                pointerEvents: 'none',
                                zIndex: 6,
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr 1fr',
                                gridTemplateRows: '1fr 1fr 1fr'
                            }}>
                                <div style={{ borderRight: '1px dashed rgba(255,255,255,0.3)', borderBottom: '1px dashed rgba(255,255,255,0.3)' }} />
                                <div style={{ borderRight: '1px dashed rgba(255,255,255,0.3)', borderBottom: '1px dashed rgba(255,255,255,0.3)' }} />
                                <div style={{ borderBottom: '1px dashed rgba(255,255,255,0.3)' }} />
                                <div style={{ borderRight: '1px dashed rgba(255,255,255,0.3)', borderBottom: '1px dashed rgba(255,255,255,0.3)' }} />
                                <div style={{ borderRight: '1px dashed rgba(255,255,255,0.3)', borderBottom: '1px dashed rgba(255,255,255,0.3)' }} />
                                <div style={{ borderBottom: '1px dashed rgba(255,255,255,0.3)' }} />
                                <div style={{ borderRight: '1px dashed rgba(255,255,255,0.3)' }} />
                                <div style={{ borderRight: '1px dashed rgba(255,255,255,0.3)' }} />
                                <div />
                            </div>
                        )}

                        {/* Social Canvas Watermark */}
                        {renderSocialWatermark()}
                    </div>
                ) : (
                    /* ----------------------------------------------------
                       STANDARD PREVIEW MODE (Free pan & zoom)
                       ---------------------------------------------------- */
                    <div
                        style={{
                            position: 'relative',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                            transformOrigin: 'center',
                            transition: isDragging ? 'none' : 'transform 0.1s ease-out',
                            width: '100%',
                            height: '100%',
                            minHeight: 0,
                            minWidth: 0,
                            padding: '52px 24px 56px 24px',
                            boxSizing: 'border-box',
                            overflow: 'hidden'
                        }}
                    >
                        <div style={{
                            position: 'relative',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                            borderRadius: '4px',
                            overflow: 'hidden',
                            maxWidth: '100%',
                            maxHeight: '100%',
                            minHeight: 0,
                            minWidth: 0
                        }}>
                            <img
                                ref={imgRef}
                                src={displaySrc}
                                alt="Preview"
                                draggable={false}
                                onError={() => setImgLoadError(true)}
                                style={{
                                    display: 'block',
                                    // Fit the whole photo inside the workspace (minus the 24/24 px and 52/56 px padding).
                                    // A percentage max-height does not resolve here (the wrapper has no definite height),
                                    // so in a short preview a portrait photo was only shown as a strip from its middle.
                                    maxWidth: `min(100%, ${Math.max(40, containerDims.width - 48)}px)`,
                                    maxHeight: `${Math.max(40, containerDims.height - 108)}px`,
                                    width: 'auto',
                                    height: 'auto',
                                    objectFit: 'contain',
                                    userSelect: 'none'
                                }}
                            />
                            {!isCropEditing && renderStandardWatermark()}
                            {isCropEditing && (
                                <CropBox
                                    cropRect={cropRect}
                                    onSelectAspect={handleSelectAspect}
                                    onChangeCropRect={(newRect, aspectOverride) => {
                                        const { w: natW, h: natH } = getNatDims();
                                        const effAspect = aspectOverride || activeAspectId;
                                        if (effAspect !== activeAspectId) {
                                            setActiveAspectId(effAspect);
                                        }
                                        setCropRect(newRect);
                                        let customPart = {};
                                        if (effAspect === 'custom') {
                                            const dragDims = {
                                                width: Math.round(newRect.width * natW),
                                                height: Math.round(newRect.height * natH)
                                            };
                                            setCustomCropDims(dragDims);
                                            customPart = { customWidth: dragDims.width, customHeight: dragDims.height };
                                        }
                                        emitCropChange({
                                            aspectRatio: effAspect,
                                            orientation: isPortrait ? 'portrait' : 'landscape',
                                            ...customPart,
                                            rect: newRect,
                                            zoom: 1.0
                                        });
                                    }}
                                    activeAspectId={activeAspectId}
                                    isPortrait={isPortrait}
                                    imgNatW={(file && file.width) || imgDims.width || 1200}
                                    imgNatH={(file && file.height) || imgDims.height || 800}
                                    customDims={customCropDims}
                                />
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Controls Bar: Interactive Crop Toolbar OR Social Canvas OR Standard Zoom */}
            {isCropEditing ? (
                <CropToolbar
                    activeAspectId={activeAspectId}
                    onSelectAspect={handleSelectAspect}
                    isPortrait={isPortrait}
                    onToggleOrientation={handleSwapOrientation}
                    onResetCrop={handleResetCrop}
                    onDeleteCrop={handleDeleteCrop}
                    onDone={() => setIsCropEditing(false)}
                    hasExistingCrop={Boolean(file?.crop)}
                    pixelW={Math.round(cropRect.width * ((file && file.width) || imgDims.width || 1200))}
                    pixelH={Math.round(cropRect.height * ((file && file.height) || imgDims.height || 800))}
                    customCropDims={customCropDims}
                    onChangeCustomDims={applyCustomDims}
                />
            ) : isSocialMode ? (
                <div style={{
                    padding: '8px 16px',
                    background: 'rgba(10, 10, 12, 0.85)',
                    backdropFilter: 'blur(12px)',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    zIndex: 20
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{
                            background: 'rgba(56, 189, 248, 0.15)',
                            color: '#38bdf8',
                            border: '1px solid rgba(56, 189, 248, 0.3)',
                            borderRadius: '12px',
                            padding: '3px 10px',
                            fontSize: '11px',
                            fontWeight: 600
                        }}>
                            {socialPreset?.name} • {socialPreset?.width} × {socialPreset?.height} px
                        </span>
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                            {t('settings.presets.cropEditor.dragHint') || '💡 Tažením myši posouvejte fotografii v plátnu'}
                        </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <ZoomIn size={14} style={{ color: 'var(--text-secondary)' }} />
                            <input
                                type="range"
                                min="1.0"
                                max="3.0"
                                step="0.05"
                                value={socialZoom}
                                onChange={(e) => onCropChange?.({
                                    centerX: currentCenterX,
                                    centerY: currentCenterY,
                                    zoom: parseFloat(e.target.value)
                                })}
                                style={{ width: '90px', accentColor: 'var(--accent-color)', cursor: 'pointer' }}
                            />
                            <span style={{ fontSize: '11.5px', color: 'var(--text-primary)', width: '38px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                                {Math.round(socialZoom * 100)} %
                            </span>
                        </div>

                        <button
                            onClick={handleResetSocialCrop}
                            className="icon-btn-round"
                            title={t('settings.presets.cropEditor.resetCrop') || 'Reset ořezu'}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '4px 10px',
                                borderRadius: '6px',
                                fontSize: '11px',
                                background: 'rgba(255, 255, 255, 0.08)',
                                border: '1px solid var(--card-border)',
                                color: 'var(--text-primary)',
                                cursor: 'pointer',
                                transition: 'all 0.15s ease'
                            }}
                            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--accent-color)'}
                            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--card-border)'}
                        >
                            <RotateCcw size={13} />
                            <span>{t('settings.presets.cropEditor.resetCrop') || 'Reset ořezu'}</span>
                        </button>
                    </div>
                </div>
            ) : (
                /* Bottom-right Zoom Overlay for Standard Mode */
                <div style={{
                    position: 'absolute',
                    bottom: '12px',
                    right: '12px',
                    background: 'rgba(0,0,0,0.65)',
                    backdropFilter: 'blur(12px)',
                    borderRadius: '20px',
                    padding: '4px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    border: '1px solid rgba(255,255,255,0.1)',
                    zIndex: 20,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    color: 'white'
                }}>
                    <button
                        type="button"
                        onMouseDown={() => setShowOriginal(true)}
                        onMouseUp={() => setShowOriginal(false)}
                        onMouseLeave={() => setShowOriginal(false)}
                        onTouchStart={() => setShowOriginal(true)}
                        onTouchEnd={() => setShowOriginal(false)}
                        className="icon-btn-round"
                        title={t('preview.holdOriginal') || 'Podržet pro zobrazení originálu'}
                        style={{
                            background: showOriginal ? 'var(--accent-color)' : 'transparent',
                            border: 'none',
                            color: showOriginal ? '#ffffff' : 'rgba(255,255,255,0.85)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '4px',
                            borderRadius: '50%',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <Eye size={15} />
                    </button>

                    <div style={{ width: '1px', height: '14px', background: 'rgba(255,255,255,0.2)' }} />

                    <button
                        type="button"
                        onClick={() => stepZoom(-0.25)}
                        className="icon-btn-round"
                        title={t('modal.shortcuts.zoomOut')}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#ffffff',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '4px',
                            borderRadius: '50%',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <ZoomOut size={16} />
                    </button>

                    <span style={{ fontSize: '12px', width: '38px', textAlign: 'center', fontVariantNumeric: 'tabular-nums', color: '#ffffff' }}>
                        {Math.round(zoom * 100)}%
                    </span>

                    <button
                        type="button"
                        onClick={() => stepZoom(0.25)}
                        className="icon-btn-round"
                        title={t('modal.shortcuts.zoomIn')}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#ffffff',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '4px',
                            borderRadius: '50%',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <ZoomIn size={16} />
                    </button>

                    <div style={{ width: '1px', height: '14px', background: 'rgba(255,255,255,0.2)' }} />

                    <button
                        type="button"
                        onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
                        className="icon-btn-round"
                        title={t('modal.shortcuts.reset')}
                        disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#ffffff',
                            opacity: (zoom !== 1 || pan.x !== 0 || pan.y !== 0) ? 1 : 0.35,
                            cursor: (zoom !== 1 || pan.x !== 0 || pan.y !== 0) ? 'pointer' : 'default',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: '4px',
                            borderRadius: '50%',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <RotateCcw size={15} />
                    </button>
                </div>
            )}

            {/* Top-right Controls (Layout Toggle & Crop Button) */}
            {!isCropEditing && (
                <div style={{
                    position: 'absolute',
                    top: '12px',
                    right: '12px',
                    zIndex: 20
                }}>
                    <button
                        type="button"
                        onClick={() => setIsCropEditing(true)}
                        title={file?.crop ? (t('crop.editCrop') || 'Upravit ořez') : (t('crop.openCrop') || 'Ořez fotografie')}
                        style={{
                            background: file?.crop ? 'rgba(56, 189, 248, 0.25)' : 'rgba(0,0,0,0.7)',
                            backdropFilter: 'blur(8px)',
                            border: file?.crop ? '1px solid #38bdf8' : '1px solid rgba(255,255,255,0.12)',
                            color: file?.crop ? '#38bdf8' : '#ffffff',
                            borderRadius: '6px',
                            padding: '5px 11px',
                            fontSize: '11px',
                            fontWeight: 600,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.25)'
                        }}
                        onMouseEnter={e => {
                            e.currentTarget.style.borderColor = 'var(--accent-color)';
                            e.currentTarget.style.color = '#38bdf8';
                        }}
                        onMouseLeave={e => {
                            if (!file?.crop) {
                                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)';
                                e.currentTarget.style.color = '#ffffff';
                            }
                        }}
                    >
                        <Crop size={14} />
                        <span>{file?.crop ? `${t('crop.button') || 'Ořez'} (${getCropLabel(file.crop)})` : (t('crop.button') || 'Ořez')}</span>
                    </button>
                </div>
            )}

            {/* Info overlay (top-left) */}
            <div style={{
                position: 'absolute',
                top: '12px',
                left: '12px',
                background: 'rgba(0,0,0,0.7)',
                backdropFilter: 'blur(6px)',
                padding: '5px 10px',
                borderRadius: '6px',
                fontSize: '11px',
                border: '1px solid rgba(255,255,255,0.08)',
                zIndex: 20,
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '6px 8px',
                // Leave room for the top-right crop button so the two never overlap
                maxWidth: 'calc(100% - 190px)',
                color: 'white',
                boxShadow: '0 4px 12px rgba(0,0,0,0.25)'
            }}>
                <span style={{ whiteSpace: 'nowrap' }}>
                    {(() => {
                        // With an active crop, describe the cropped result (what will actually be exported)
                        const srcW = file.width || imgNaturalW;
                        const srcH = file.height || imgNaturalH;
                        const rect = file?.crop?.rect;
                        const w = rect && srcW ? Math.round(rect.width * srcW) : srcW;
                        const h = rect && srcH ? Math.round(rect.height * srcH) : srcH;
                        const orient = (rect && w && h)
                            ? (w > h ? 'landscape' : w < h ? 'portrait' : 'square')
                            : file.orientation;
                        const orientLabel = orient === 'landscape' ? t('preview.orientation.landscape') : orient === 'portrait' ? t('preview.orientation.portrait') : t('preview.orientation.square');
                        return `${orientLabel} • ${w} × ${h} px${file.size ? ` (${formatBytes(file.size)})` : ''}`;
                    })()}
                </span>

                {file?.crop && (
                    <span style={{ color: '#38bdf8', fontWeight: 600, background: 'rgba(56, 189, 248, 0.15)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                        <Crop size={10} />
                        {getCropLabel(file.crop)}
                    </span>
                )}

                {isSocialMode ? (
                    <span style={{ color: '#38bdf8', fontWeight: 600, background: 'rgba(56, 189, 248, 0.15)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px' }}>
                        {socialPreset?.name}
                    </span>
                ) : showOriginal ? (
                    <span style={{ color: '#ff6b6b', fontWeight: 600, background: 'rgba(255,0,0,0.15)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px' }}>
                        {t('preview.original')}
                    </span>
                ) : !!previewUrl ? (
                    <span style={{ color: '#4cc9f0', fontWeight: 600, background: 'rgba(76, 201, 240, 0.15)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px' }}>
                        {t('preview.exportPreview')}
                    </span>
                ) : null}

                {file.status === 'error' && (
                    <span style={{ color: '#ef4444', fontWeight: 600, background: 'rgba(239, 68, 68, 0.2)', padding: '2px 6px', borderRadius: '4px', fontSize: '10px' }}>
                        ⚠️ {file.error || 'Chyba'}
                    </span>
                )}
            </div>

            {/* File Path Overlay (bottom-left) */}
            {file && file.path && !isSocialMode && !isCropEditing && (
                <div 
                    onClick={() => {
                        if (window.electron && window.electron.showItemInFolder) {
                            window.electron.showItemInFolder(file.path);
                        } else if (window.electron && window.electron.openFolder) {
                            window.electron.openFolder(file.path);
                        }
                    }}
                    style={{
                        position: 'absolute',
                        bottom: '12px',
                        left: '12px',
                        maxWidth: 'calc(100% - 270px)',
                        background: 'rgba(0,0,0,0.65)',
                        backdropFilter: 'blur(8px)',
                        padding: '5px 10px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        color: 'rgba(255,255,255,0.85)',
                        border: '1px solid rgba(255,255,255,0.08)',
                        zIndex: 15,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.25)'
                    }} 
                    title={`${file.path}\n(${t('preview.revealInFolderHint') || 'Kliknutím zobrazíte ve správci souborů'})`}
                    onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = 'var(--accent-color)';
                        e.currentTarget.style.color = '#ffffff';
                        e.currentTarget.style.background = 'rgba(0,0,0,0.85)';
                    }}
                    onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                        e.currentTarget.style.color = 'rgba(255,255,255,0.85)';
                        e.currentTarget.style.background = 'rgba(0,0,0,0.65)';
                    }}
                >
                    <Folder size={13} style={{ flexShrink: 0, color: 'var(--accent-color)' }} />
                    <span style={{ 
                        overflow: 'hidden', 
                        textOverflow: 'ellipsis', 
                        whiteSpace: 'nowrap',
                        direction: 'rtl', 
                        textAlign: 'left' 
                    }}>
                        &#x200E;{file.path}&#x200E;
                    </span>
                </div>
            )}
        </div>
    );
};

export default PreviewPanel;
