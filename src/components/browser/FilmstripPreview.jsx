import React, { useState, useEffect, useRef, useCallback } from 'react';
import StarRating from './StarRating';
import CullingControls from './CullingControls';
import { useLanguage } from '../../context/LanguageContext';
import {
    ChevronLeft,
    ChevronRight,
    ZoomIn,
    ZoomOut,
    Maximize2,
    Check,
    Maximize,
    HardDrive,
    AlertTriangle,
    Image as ImageIcon,
    Crop,
    RotateCcw
} from 'lucide-react';
import { CropBox, CropToolbar } from '../crop/CropOverlay';
import {
    getTargetAspect,
    calculateInitialCropRect,
    calculateExactPixelCropRect,
    isRealCrop
} from '../../utils/cropUtils';

function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

const FilmstripPreview = ({
    isActive = true,
    file,
    currentIndex = 0,
    totalFiles = 0,
    isSelected = false,
    crop = null,
    crops = {},
    isCropEditing = false,
    onToggleCropEditing,
    onCropChange,
    onRemoveCrop,
    onApplyCropToAll,
    onToggleSelect,
    onRate,
    onSetFlag,
    onSetColorLabel,
    onNavigate,
    onOpenLightbox
}) => {
    const { t } = useLanguage();
    const [previewData, setPreviewData] = useState(null);
    const [loadedPath, setLoadedPath] = useState(null);
    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });
    const imgRef = useRef(null);
    const canvasRef = useRef(null);
    const [canvasDims, setCanvasDims] = useState({ width: 0, height: 0 });
    const [imgNaturalDims, setImgNaturalDims] = useState({ width: 0, height: 0 });

    // Interactive Crop Internal State
    const [activeAspectId, setActiveAspectId] = useState('original');
    const [isPortrait, setIsPortrait] = useState(false);
    const [cropRect, setCropRect] = useState({ x: 0, y: 0, width: 1.0, height: 1.0 });
    const [customCropDims, setCustomCropDims] = useState({ width: 1200, height: 800 });

    const currentCropRectRef = useRef(cropRect);
    const lastUsedAspectRef = useRef({ aspectId: 'original', isPortrait: false });

    // Per-photo Undo history stack (minimum 50 steps memory-efficient snapshot)
    const historyMapRef = useRef(new Map());
    const [canUndo, setCanUndo] = useState(false);
    const MAX_HISTORY = 60;

    // Observe Canvas dimensions to ensure fit-to-view calculation
    useEffect(() => {
        if (!canvasRef.current) return;
        const updateDims = () => {
            if (canvasRef.current) {
                const rect = canvasRef.current.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    setCanvasDims({ width: rect.width, height: rect.height });
                }
            }
        };
        updateDims();
        const ro = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const { width, height } = entry.contentRect;
                if (width > 0 && height > 0) {
                    setCanvasDims({ width, height });
                }
            }
        });
        ro.observe(canvasRef.current);
        return () => ro.disconnect();
    }, []);

    const loading = loadedPath !== file?.path;
    const isMac = typeof navigator !== 'undefined' && (/Macintosh|Mac OS X/i.test(navigator.userAgent) || navigator.platform?.includes('Mac'));

    // Safe navigation
    const handleSafeNavigate = useCallback((newIdx) => {
        if (newIdx === currentIndex || newIdx < 0 || newIdx >= totalFiles) return;
        onNavigate?.(newIdx);
    }, [currentIndex, totalFiles, onNavigate]);

    // Reset zoom, pan and image natural dimensions immediately whenever active file changes
    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setZoom(1);
        setPan({ x: 0, y: 0 });
        setImgNaturalDims({ width: 0, height: 0 });
    }, [file?.path]);

    // Load preview when active file changes
    useEffect(() => {
        let isMounted = true;
        if (!file?.path) return;
        if (window.electron?.browserGetLargePreview) {
            window.electron.browserGetLargePreview(file.path)
                .then(res => {
                    if (isMounted) {
                        setPreviewData(res);
                        setLoadedPath(file.path);
                    }
                })
                .catch(() => {
                    if (isMounted) setLoadedPath(file.path);
                });
        }
        return () => { isMounted = false; };
    }, [file?.path]);

    // Helper to push a discrete snapshot into per-photo Undo history
    const pushCropHistory = useCallback((nextState) => {
        const key = file?.path || 'default';
        const list = historyMapRef.current.get(key) || [];
        const last = list[list.length - 1];
        if (last) {
            const sameRect = Math.abs(last.rect.x - nextState.rect.x) < 0.0001 &&
                             Math.abs(last.rect.y - nextState.rect.y) < 0.0001 &&
                             Math.abs(last.rect.width - nextState.rect.width) < 0.0001 &&
                             Math.abs(last.rect.height - nextState.rect.height) < 0.0001;
            const sameAsp = last.aspectRatio === nextState.aspectRatio;
            const samePort = last.orientation === nextState.orientation;
            const sameW = last.customWidth === nextState.customWidth;
            const sameH = last.customHeight === nextState.customHeight;
            if (sameRect && sameAsp && samePort && sameW && sameH) return;
        }
        const updated = [...list, {
            rect: { ...nextState.rect },
            aspectRatio: nextState.aspectRatio,
            orientation: nextState.orientation,
            customWidth: nextState.customWidth,
            customHeight: nextState.customHeight
        }];
        if (updated.length > MAX_HISTORY) {
            updated.shift();
        }
        historyMapRef.current.set(key, updated);
        setCanUndo(updated.length > 1);
    }, [file?.path]);

    // Undo action: reverts back one step in per-photo history
    const handleUndo = useCallback(() => {
        const key = file?.path || 'default';
        const list = historyMapRef.current.get(key) || [];
        if (list.length <= 1) return;

        list.pop(); // Remove current state
        const prevState = list[list.length - 1];
        historyMapRef.current.set(key, list);
        setCanUndo(list.length > 1);

        if (prevState) {
            setCropRect(prevState.rect);
            currentCropRectRef.current = prevState.rect;
            setActiveAspectId(prevState.aspectRatio);
            setIsPortrait(prevState.orientation === 'portrait');
            lastUsedAspectRef.current = { aspectId: prevState.aspectRatio, isPortrait: prevState.orientation === 'portrait' };
            if (prevState.customWidth && prevState.customHeight) {
                setCustomCropDims({ width: prevState.customWidth, height: prevState.customHeight });
            }
            if (isRealCrop(prevState) && (prevState.aspectRatio !== 'original' || (prevState.rect && (prevState.rect.width < 0.999 || prevState.rect.height < 0.999)))) {
                onCropChange?.(file, prevState);
            } else {
                onRemoveCrop?.(file);
            }
        }
    }, [file, onCropChange, onRemoveCrop]);

    // Keyboard shortcut: Cmd+Z / Ctrl+Z to undo in Filmstrip preview when crop is open
    useEffect(() => {
        if (!isCropEditing) return;
        const handleKeyDown = (e) => {
            const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
            const targetTag = e.target ? e.target.tagName.toLowerCase() : '';
            if (
                ['input', 'textarea', 'select'].includes(activeTag) ||
                ['input', 'textarea', 'select'].includes(targetTag) ||
                document.activeElement?.isContentEditable ||
                e.target?.isContentEditable
            ) return;
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
                e.preventDefault();
                e.stopPropagation();
                handleUndo();
            }
        };
        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, [isCropEditing, handleUndo]);

    // Synchronize crop when file or external crops change (strictly non-destructive: NEVER auto-crop on load)
    useEffect(() => {
        if (!file?.path) return;
        const currentFileCrop = crops[file.path] || crop;
        const w = previewData?.width || file?.width || imgNaturalDims.width || 1200;
        const h = previewData?.height || file?.height || imgNaturalDims.height || 800;
        const isPhotoPort = h > w;

        let initialRect;
        let initialAspect;
        let initialPortrait;
        const initialW = (currentFileCrop && currentFileCrop.customWidth) || w;
        const initialH = (currentFileCrop && currentFileCrop.customHeight) || h;

        if (currentFileCrop && currentFileCrop.customWidth && currentFileCrop.customHeight) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setCustomCropDims({ width: currentFileCrop.customWidth, height: currentFileCrop.customHeight });
        } else {
            setCustomCropDims({ width: w, height: h });
        }

        // An 'original' crop is by definition 100% of the photograph in its natural orientation.
        if (currentFileCrop && currentFileCrop.rect && isRealCrop(currentFileCrop)) {
            initialRect = currentFileCrop.rect;
            initialAspect = currentFileCrop.aspectRatio || 'original';
            initialPortrait = currentFileCrop.orientation === 'portrait';
            setCropRect(initialRect);
            currentCropRectRef.current = initialRect;
            setActiveAspectId(initialAspect);
            setIsPortrait(initialPortrait);
            lastUsedAspectRef.current = { aspectId: initialAspect, isPortrait: initialPortrait };
        } else {
            initialRect = { x: 0, y: 0, width: 1.0, height: 1.0 };
            initialAspect = 'original';
            initialPortrait = isPhotoPort;
            setCropRect(initialRect);
            currentCropRectRef.current = initialRect;
            setActiveAspectId(initialAspect);
            setIsPortrait(initialPortrait);
            lastUsedAspectRef.current = { aspectId: 'original', isPortrait: isPhotoPort };
        }

        // Initialize history stack for this photo if not present
        const key = file.path;
        if (!historyMapRef.current.has(key)) {
            const originalState = {
                rect: { x: 0, y: 0, width: 1.0, height: 1.0 },
                aspectRatio: 'original',
                orientation: isPhotoPort ? 'portrait' : 'landscape',
                customWidth: w,
                customHeight: h
            };
            if (currentFileCrop && currentFileCrop.rect && isRealCrop(currentFileCrop) && currentFileCrop.aspectRatio !== 'original') {
                historyMapRef.current.set(key, [originalState, {
                    rect: initialRect,
                    aspectRatio: initialAspect,
                    orientation: initialPortrait ? 'portrait' : 'landscape',
                    customWidth: initialW,
                    customHeight: initialH
                }]);
                setCanUndo(true);
            } else {
                historyMapRef.current.set(key, [originalState]);
                setCanUndo(false);
            }
        } else {
            const list = historyMapRef.current.get(key);
            setCanUndo(list && list.length > 1);
        }
    }, [file?.path]);

    // Crop Toolbar Handlers
    const handleSelectAspect = (aspId, keepRect = false) => {
        const w = previewData?.width || file?.width || imgNaturalDims.width || 1200;
        const h = previewData?.height || file?.height || imgNaturalDims.height || 800;
        let nextPortrait = isPortrait;
        if (aspId === '4:5' || aspId === '9:16') {
            nextPortrait = true;
        } else if (aspId === '16:9' || aspId === '3:2') {
            nextPortrait = false;
        } else if (aspId === 'original') {
            nextPortrait = h > w;
        }
        setIsPortrait(nextPortrait);
        setActiveAspectId(aspId);
        lastUsedAspectRef.current = { aspectId: aspId, isPortrait: nextPortrait };

        if (aspId === 'original') {
            const defRect = { x: 0, y: 0, width: 1.0, height: 1.0 };
            setCropRect(defRect);
            currentCropRectRef.current = defRect;
            onRemoveCrop?.(file);
            pushCropHistory({
                rect: defRect,
                aspectRatio: 'original',
                orientation: nextPortrait ? 'portrait' : 'landscape',
                customWidth: w,
                customHeight: h
            });
            return;
        }

        if (aspId === 'free') {
            let freeRect = currentCropRectRef.current || cropRect;
            if (!keepRect && (!freeRect || (freeRect.x <= 0.001 && freeRect.y <= 0.001 && freeRect.width >= 0.999 && freeRect.height >= 0.999))) {
                freeRect = { x: 0.05, y: 0.05, width: 0.9, height: 0.9 };
            }
            setCropRect(freeRect);
            currentCropRectRef.current = freeRect;
            onCropChange?.(file, {
                aspectRatio: 'free',
                orientation: nextPortrait ? 'portrait' : 'landscape',
                rect: freeRect,
                zoom: 1.0
            });
            pushCropHistory({
                rect: freeRect,
                aspectRatio: 'free',
                orientation: nextPortrait ? 'portrait' : 'landscape',
                customWidth: customCropDims?.width || w,
                customHeight: customCropDims?.height || h
            });
            return;
        }

        if (aspId === 'custom') {
            const curW = Math.round((currentCropRectRef.current?.width || cropRect.width || 1.0) * w);
            const curH = Math.round((currentCropRectRef.current?.height || cropRect.height || 1.0) * h);
            const dims = (customCropDims && customCropDims.width > 0 && customCropDims.height > 0)
                ? customCropDims
                : { width: curW || 1200, height: curH || 800 };
            setCustomCropDims(dims);
            nextPortrait = dims.height > dims.width;
            setIsPortrait(nextPortrait);
            lastUsedAspectRef.current = { aspectId: 'custom', isPortrait: nextPortrait };
            const newRect = calculateExactPixelCropRect(dims.width, dims.height, w, h, currentCropRectRef.current);
            setCropRect(newRect);
            currentCropRectRef.current = newRect;
            onCropChange?.(file, {
                aspectRatio: 'custom',
                customWidth: dims.width,
                customHeight: dims.height,
                orientation: nextPortrait ? 'portrait' : 'landscape',
                rect: newRect,
                zoom: 1.0
            });
            pushCropHistory({
                rect: newRect,
                aspectRatio: 'custom',
                orientation: nextPortrait ? 'portrait' : 'landscape',
                customWidth: dims.width,
                customHeight: dims.height
            });
            return;
        }

        const targetAspect = getTargetAspect(aspId, nextPortrait, w, h);
        const newRect = calculateInitialCropRect(targetAspect, w, h);
        setCropRect(newRect);
        currentCropRectRef.current = newRect;
        onCropChange?.(file, {
            aspectRatio: aspId,
            orientation: nextPortrait ? 'portrait' : 'landscape',
            rect: newRect,
            zoom: 1.0
        });
        pushCropHistory({
            rect: newRect,
            aspectRatio: aspId,
            orientation: nextPortrait ? 'portrait' : 'landscape',
            customWidth: customCropDims?.width || w,
            customHeight: customCropDims?.height || h
        });
    };

    const handleChangeCustomDims = (newDims) => {
        setCustomCropDims(newDims);
        const w = previewData?.width || file?.width || imgNaturalDims.width || 1200;
        const h = previewData?.height || file?.height || imgNaturalDims.height || 800;
        const nextPortrait = newDims.height > newDims.width;
        setIsPortrait(nextPortrait);
        lastUsedAspectRef.current = { aspectId: 'custom', isPortrait: nextPortrait };
        const newRect = calculateExactPixelCropRect(newDims.width, newDims.height, w, h, currentCropRectRef.current);
        setCropRect(newRect);
        currentCropRectRef.current = newRect;
        onCropChange?.(file, {
            aspectRatio: 'custom',
            customWidth: newDims.width,
            customHeight: newDims.height,
            orientation: nextPortrait ? 'portrait' : 'landscape',
            rect: newRect,
            zoom: 1.0
        });
        pushCropHistory({
            rect: newRect,
            aspectRatio: 'custom',
            orientation: nextPortrait ? 'portrait' : 'landscape',
            customWidth: newDims.width,
            customHeight: newDims.height
        });
    };

    const handleToggleOrientation = () => {
        const w = previewData?.width || file?.width || imgNaturalDims.width || 1200;
        const h = previewData?.height || file?.height || imgNaturalDims.height || 800;

        if (activeAspectId === 'custom') {
            const swapped = {
                width: customCropDims.height || 800,
                height: customCropDims.width || 1200
            };
            handleChangeCustomDims(swapped);
            return;
        }

        const nextPortrait = !isPortrait;
        setIsPortrait(nextPortrait);
        lastUsedAspectRef.current = { aspectId: activeAspectId, isPortrait: nextPortrait };
        const isPhotoPort = h > w;

        let newRect;
        if (activeAspectId === 'original') {
            if (nextPortrait === isPhotoPort) {
                newRect = { x: 0, y: 0, width: 1.0, height: 1.0 };
            } else {
                const targetAspect = getTargetAspect('original', nextPortrait, w, h);
                newRect = calculateInitialCropRect(targetAspect, w, h);
            }
        } else if (activeAspectId === 'free') {
            newRect = { x: cropRect.y, y: cropRect.x, width: cropRect.height, height: cropRect.width };
        } else {
            const targetAspect = getTargetAspect(activeAspectId, nextPortrait, w, h);
            newRect = calculateInitialCropRect(targetAspect, w, h);
        }

        setCropRect(newRect);
        currentCropRectRef.current = newRect;
        onCropChange?.(file, {
            aspectRatio: activeAspectId,
            orientation: nextPortrait ? 'portrait' : 'landscape',
            rect: newRect,
            zoom: 1.0
        });
        pushCropHistory({
            rect: newRect,
            aspectRatio: activeAspectId,
            orientation: nextPortrait ? 'portrait' : 'landscape',
            customWidth: customCropDims?.width || w,
            customHeight: customCropDims?.height || h
        });
    };

    const handleResetCrop = () => {
        const w = previewData?.width || file?.width || imgNaturalDims.width || 1200;
        const h = previewData?.height || file?.height || imgNaturalDims.height || 800;
        const isPhotoPort = h > w;

        const defRect = { x: 0, y: 0, width: 1.0, height: 1.0 };
        setCropRect(defRect);
        currentCropRectRef.current = defRect;
        setActiveAspectId('original');
        setIsPortrait(isPhotoPort);
        lastUsedAspectRef.current = { aspectId: 'original', isPortrait: isPhotoPort };
        if (onRemoveCrop) {
            onRemoveCrop(file);
        } else {
            onCropChange?.(file, {
                aspectRatio: 'original',
                orientation: isPhotoPort ? 'portrait' : 'landscape',
                rect: defRect,
                zoom: 1.0
            });
        }
        pushCropHistory({
            rect: defRect,
            aspectRatio: 'original',
            orientation: isPhotoPort ? 'portrait' : 'landscape',
            customWidth: w,
            customHeight: h
        });
    };

    const handleDragEnd = useCallback(() => {
        const w = previewData?.width || file?.width || imgNaturalDims.width || 1200;
        const h = previewData?.height || file?.height || imgNaturalDims.height || 800;
        const curRect = currentCropRectRef.current || cropRect;
        pushCropHistory({
            rect: curRect,
            aspectRatio: activeAspectId,
            orientation: isPortrait ? 'portrait' : 'landscape',
            customWidth: activeAspectId === 'custom' ? customCropDims.width : Math.round(curRect.width * w),
            customHeight: activeAspectId === 'custom' ? customCropDims.height : Math.round(curRect.height * h)
        });
    }, [file, previewData, imgNaturalDims, cropRect, activeAspectId, isPortrait, customCropDims, pushCropHistory]);

    const handleDeleteCrop = () => {
        const defRect = { x: 0, y: 0, width: 1.0, height: 1.0 };
        setCropRect(defRect);
        currentCropRectRef.current = defRect;
        setActiveAspectId('original');
        onRemoveCrop?.(file);
    };

    // Keyboard Shortcuts inside FilmstripPreview
    useEffect(() => {
        if (!isActive) return;
        const handleKeyDown = (e) => {
            const activeTag = document.activeElement ? document.activeElement.tagName.toLowerCase() : '';
            const targetTag = e.target ? e.target.tagName.toLowerCase() : '';
            if (
                ['input', 'textarea', 'select'].includes(activeTag) ||
                ['input', 'textarea', 'select'].includes(targetTag) ||
                document.activeElement?.isContentEditable ||
                e.target?.isContentEditable
            ) return;

            // Space: Toggle photo selection for export (in both normal view and during crop editing)
            if (e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                if (document.activeElement && typeof document.activeElement.blur === 'function') {
                    document.activeElement.blur();
                }
                onToggleSelect?.(file);
                return;
            }

            if (isCropEditing) {
                // Safeguard: Delete and Backspace must NEVER delete photo or auto-wipe crop during crop editing
                if (e.key === 'Delete' || e.key === 'Backspace') {
                    e.preventDefault();
                    e.stopPropagation();
                    return;
                }

                // Enter or Escape: confirm and exit crop editing
                if (e.key === 'Enter' || e.key === 'Escape') {
                    e.preventDefault();
                    e.stopPropagation();
                    onToggleCropEditing?.(false);
                    return;
                }

                if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSafeNavigate(currentIndex - 1);
                    return;
                }

                if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSafeNavigate(currentIndex + 1);
                    return;
                }
            }

            if ((e.key === 'c' || e.key === 'C') && !e.metaKey && !e.ctrlKey && !e.altKey) {
                e.preventDefault();
                e.stopPropagation();
                onToggleCropEditing?.(!isCropEditing);
            }
        };

        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, [isActive, isCropEditing, currentIndex, handleSafeNavigate, onToggleCropEditing, file, onToggleSelect]);

    // Mouse drag for panning - enabled in ALL zoom states (zoomed in, zoomed out, or 100% initial load)
    const handleMouseDown = (e) => {
        if (e.button !== 0) return;
        setIsDragging(true);
        dragStartRef.current = {
            x: e.clientX,
            y: e.clientY,
            panX: pan.x,
            panY: pan.y
        };
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - dragStartRef.current.x;
        const deltaY = e.clientY - dragStartRef.current.y;
        setPan({
            x: dragStartRef.current.panX + deltaX,
            y: dragStartRef.current.panY + deltaY
        });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleWheel = (e) => {
        e.preventDefault();
        const delta = -e.deltaY * 0.0015;
        setZoom(z => {
            let next = Math.max(0.25, Math.min(3.5, z + delta));
            if (Math.abs(next - 1) < 0.04) next = 1;
            if (next === 1) setPan({ x: 0, y: 0 });
            return next;
        });
    };

    const stepZoom = (delta) => {
        setZoom(z => {
            let next = Math.max(0.25, Math.min(3.5, z + delta));
            if (Math.abs(next - 1) < 0.04) next = 1;
            if (next === 1) setPan({ x: 0, y: 0 });
            return next;
        });
    };

    const handleResetView = () => {
        setZoom(1);
        setPan({ x: 0, y: 0 });
    };

    const handleDoubleClick = (e) => {
        if (e.target.closest('[data-crop-handle]') || e.target.closest('[data-crop-box]')) return;
        setZoom(z => {
            if (z > 1) {
                setPan({ x: 0, y: 0 });
                return 1;
            }
            return 2;
        });
    };

    const handleImageLoad = (e) => {
        const nw = e.currentTarget.naturalWidth;
        const nh = e.currentTarget.naturalHeight;
        if (nw && nh && (!imgNaturalDims.width || !imgNaturalDims.height)) {
            setImgNaturalDims({ width: nw, height: nh });
            const currentFileCrop = crops[file?.path] || crop;
            if (!currentFileCrop || !isRealCrop(currentFileCrop)) {
                setIsPortrait(nh > nw);
            }
        }
    };

    const natW = previewData?.width || file?.width || imgNaturalDims.width || 1200;
    const natH = previewData?.height || file?.height || imgNaturalDims.height || 800;

    // Available space inside central canvas with proper margins so photo never overflows edges or overlaps toolbars
    // Top toolbar takes ~46px, bottom controls take ~38px (or +44px when crop toolbar is active), side chevrons take ~44px
    const currentCanvasW = canvasDims.width || 800;
    const currentCanvasH = canvasDims.height || 450;

    const marginX = 96;
    const marginY = isCropEditing ? 92 : 76;

    const availW = Math.max(120, currentCanvasW - marginX);
    const availH = Math.max(120, currentCanvasH - marginY);

    const existingCrop = crops[file?.path] || crop;
    const hasActiveCrop = !isCropEditing && Boolean(existingCrop && isRealCrop(existingCrop) && existingCrop.rect);
    const cropRectVal = existingCrop?.rect;

    const imgAspect = natW / natH;
    const cropAspect = (hasActiveCrop && cropRectVal)
        ? Math.max(0.1, (cropRectVal.width * natW) / Math.max(1, cropRectVal.height * natH))
        : imgAspect;
    const activeAspect = hasActiveCrop ? cropAspect : imgAspect;
    const availAspect = availW / availH;

    let displayW = availW;
    let displayH = availH;
    if (activeAspect > availAspect) {
        displayW = availW;
        displayH = Math.max(40, Math.round(availW / activeAspect));
    } else {
        displayH = availH;
        displayW = Math.max(40, Math.round(availH * activeAspect));
    }

    const width = previewData?.width;
    const height = previewData?.height;
    const format = previewData?.format?.toUpperCase() || (file?.name ? file.name.split('.').pop().toUpperCase() : '');
    const size = previewData?.size || file?.size || 0;

    if (!file) {
        return (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                <ImageIcon size={32} style={{ opacity: 0.3 }} />
            </div>
        );
    }

    return (
        <div
            style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                background: 'var(--preview-bg)',
                overflow: 'hidden',
                position: 'relative',
                userSelect: 'none'
            }}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
        >
            {/* Top Toolbar overlay: Title, Navigation & Fullscreen */}
            <div
                style={{
                    position: 'absolute',
                    top: '10px',
                    left: '14px',
                    right: '14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                    zIndex: 20,
                    pointerEvents: 'none'
                }}
            >
                {/* Left: Checkbox & Name */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', pointerEvents: 'auto' }}>
                    <button
                        type="button"
                        onClick={(e) => {
                            onToggleSelect && onToggleSelect(file);
                            if (e?.currentTarget && typeof e.currentTarget.blur === 'function') {
                                e.currentTarget.blur();
                            }
                        }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            background: isSelected ? 'var(--accent-color)' : 'var(--card-bg)',
                            border: '1px solid ' + (isSelected ? 'var(--accent-color)' : 'var(--card-border)'),
                            color: isSelected ? '#fff' : 'var(--text-primary)',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            backdropFilter: 'blur(8px)',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)'
                        }}
                    >
                        <div style={{
                            width: '13px',
                            height: '13px',
                            borderRadius: '3px',
                            border: '1px solid ' + (isSelected ? '#fff' : 'var(--card-border)'),
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: isSelected ? '#fff' : 'transparent'
                        }}>
                            {isSelected && <Check size={10} color="var(--accent-color)" strokeWidth={3} />}
                        </div>
                        <span>{isSelected ? t('browser.preview.selectedBadge') : t('browser.preview.selectAction')}</span>
                    </button>

                    <div
                        style={{
                            background: 'var(--card-bg)',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            border: '1px solid var(--card-border)',
                            backdropFilter: 'blur(8px)',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
                            fontSize: '12px',
                            color: 'var(--text-primary)',
                            fontWeight: 500,
                            maxWidth: '320px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                        }}
                    >
                        {file.name}
                    </div>
                </div>

                {/* Right: Crop toggle, Zoom controls & Lightbox toggle */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', pointerEvents: 'auto' }}>
                    {/* Crop Button */}
                    <button
                        type="button"
                        data-testid="crop-toggle-btn"
                        onClick={(e) => {
                            onToggleCropEditing && onToggleCropEditing(!isCropEditing);
                            if (e?.currentTarget && typeof e.currentTarget.blur === 'function') {
                                e.currentTarget.blur();
                            }
                        }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            background: isCropEditing ? 'var(--accent-color)' : (hasActiveCrop ? 'rgba(56, 189, 248, 0.18)' : 'var(--card-bg)'),
                            border: '1px solid ' + (isCropEditing ? 'var(--accent-color)' : (hasActiveCrop ? '#38bdf8' : 'var(--card-border)')),
                            color: isCropEditing ? '#fff' : (hasActiveCrop ? '#38bdf8' : 'var(--text-primary)'),
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            backdropFilter: 'blur(8px)',
                            boxShadow: isCropEditing ? '0 2px 10px var(--accent-glow)' : '0 2px 8px rgba(0, 0, 0, 0.12)',
                            transition: 'all 0.15s ease'
                        }}
                        title={t('browser.preview.cropTooltip')}
                    >
                        <Crop size={13} />
                        <span>{isCropEditing ? t('browser.preview.cropActive') : (hasActiveCrop ? t('browser.preview.cropRatio', { ratio: existingCrop.aspectRatio === 'custom' ? (t('crop.aspect.custom') || 'Vlastní') : (existingCrop.aspectRatio || t('browser.cards.cropDefault')) }) : t('browser.preview.cropAction'))}</span>
                    </button>

                    {/* Quick Reset Crop Button when crop is active */}
                    {hasActiveCrop && (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                handleResetCrop();
                                if (e?.currentTarget && typeof e.currentTarget.blur === 'function') e.currentTarget.blur();
                            }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '26px',
                                height: '26px',
                                borderRadius: '6px',
                                background: 'rgba(239, 68, 68, 0.15)',
                                border: '1px solid rgba(239, 68, 68, 0.35)',
                                color: '#f87171',
                                cursor: 'pointer',
                                backdropFilter: 'blur(8px)',
                                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
                                transition: 'all 0.15s ease'
                            }}
                            title={t('settings.presets.cropEditor.resetCrop') || 'Resetovat ořez'}
                        >
                            <RotateCcw size={12} />
                        </button>
                    )}

                    {/* Zoom & Reset View Controls - ALWAYS visible and accessible */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        background: 'var(--card-bg)',
                        borderRadius: '6px',
                        border: '1px solid var(--card-border)',
                        backdropFilter: 'blur(8px)',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
                        padding: '2px'
                    }}>
                        <button
                            type="button"
                            onClick={(e) => {
                                stepZoom(-0.25);
                                if (e?.currentTarget && typeof e.currentTarget.blur === 'function') e.currentTarget.blur();
                            }}
                            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', padding: '3px 5px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                            title={t('browser.preview.zoomOut')}
                        >
                            <ZoomOut size={13} />
                        </button>
                        <span
                            style={{
                                padding: '2px 4px',
                                fontSize: '11px',
                                fontVariantNumeric: 'tabular-nums',
                                minWidth: '38px',
                                textAlign: 'center',
                                color: 'var(--text-primary)',
                                fontWeight: 500,
                                userSelect: 'none'
                            }}
                        >
                            {Math.round(zoom * 100)}%
                        </span>
                        <button
                            type="button"
                            onClick={(e) => {
                                stepZoom(0.25);
                                if (e?.currentTarget && typeof e.currentTarget.blur === 'function') e.currentTarget.blur();
                            }}
                            style={{ background: 'none', border: 'none', color: 'var(--text-primary)', padding: '3px 5px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                            title={t('browser.preview.zoomIn')}
                        >
                            <ZoomIn size={13} />
                        </button>

                        <div style={{ width: '1px', height: '14px', background: 'var(--card-border)', margin: '0 2px' }} />

                        {/* Dedicated Resetovat náhled Button */}
                        <button
                            type="button"
                            onClick={(e) => {
                                handleResetView();
                                if (e?.currentTarget && typeof e.currentTarget.blur === 'function') e.currentTarget.blur();
                            }}
                            title={t('modal.shortcuts.reset') || 'Resetovat náhled'}
                            disabled={zoom === 1 && pan.x === 0 && pan.y === 0}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: (zoom !== 1 || pan.x !== 0 || pan.y !== 0) ? 'var(--text-primary)' : 'var(--text-secondary)',
                                opacity: (zoom !== 1 || pan.x !== 0 || pan.y !== 0) ? 1 : 0.4,
                                cursor: (zoom !== 1 || pan.x !== 0 || pan.y !== 0) ? 'pointer' : 'default',
                                padding: '3px 6px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '11px',
                                fontWeight: 500,
                                borderRadius: '4px',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            <RotateCcw size={12} />
                            <span>{t('modal.shortcuts.reset') || 'Resetovat náhled'}</span>
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={(e) => {
                            onOpenLightbox && onOpenLightbox(file);
                            if (e?.currentTarget && typeof e.currentTarget.blur === 'function') e.currentTarget.blur();
                        }}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '28px',
                            height: '28px',
                            background: 'var(--card-bg)',
                            border: '1px solid var(--card-border)',
                            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
                            borderRadius: '6px',
                            color: 'var(--text-primary)',
                            cursor: 'pointer',
                            backdropFilter: 'blur(8px)',
                            transition: 'all 0.12s ease'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-color)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'var(--card-bg)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                        title={t('browser.preview.fullscreenTooltip', { shortcut: isMac ? '⌘F / F' : 'Ctrl+F / F' })}
                    >
                        <Maximize2 size={13} />
                    </button>
                </div>
            </div>

            {/* Central Canvas */}
            <div
                ref={canvasRef}
                style={{
                    flex: 1,
                    minHeight: 0,
                    position: 'relative',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: isDragging ? 'grabbing' : 'grab',
                    userSelect: 'none'
                }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onWheel={handleWheel}
                onDoubleClick={handleDoubleClick}
            >
                {/* Previous Button */}
                {currentIndex > 0 && (
                    <button
                        type="button"
                        data-testid="preview-prev-btn"
                        onClick={() => handleSafeNavigate(currentIndex - 1)}
                        style={{
                            position: 'absolute',
                            left: '12px',
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            background: 'var(--card-bg)',
                            border: '1px solid var(--card-border)',
                            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
                            color: 'var(--text-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            zIndex: 10,
                            backdropFilter: 'blur(8px)',
                            transition: 'all 0.12s ease'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-color)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'var(--card-bg)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                        title={t('browser.preview.prev')}
                    >
                        <ChevronLeft size={20} />
                    </button>
                )}

                {/* Next Button */}
                {currentIndex < totalFiles - 1 && (
                    <button
                        type="button"
                        data-testid="preview-next-btn"
                        onClick={() => handleSafeNavigate(currentIndex + 1)}
                        style={{
                            position: 'absolute',
                            right: '12px',
                            width: '36px',
                            height: '36px',
                            borderRadius: '50%',
                            background: 'var(--card-bg)',
                            border: '1px solid var(--card-border)',
                            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
                            color: 'var(--text-primary)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            zIndex: 10,
                            backdropFilter: 'blur(8px)',
                            transition: 'all 0.12s ease'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-color)'; e.currentTarget.style.color = '#fff'; }}
                        onMouseLeave={e => { e.currentTarget.style.background = 'var(--card-bg)'; e.currentTarget.style.color = 'var(--text-primary)'; }}
                        title={t('browser.preview.next')}
                    >
                        <ChevronRight size={20} />
                    </button>
                )}

                {loading ? (
                    <div style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                        {t('browser.preview.loadingPreview')}
                    </div>
                ) : previewData?.dataUrl ? (
                    <div
                        style={{
                            position: 'relative',
                            width: `${displayW}px`,
                            height: `${displayH}px`,
                            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                            transformOrigin: 'center',
                            transition: isDragging ? 'none' : 'transform 0.12s ease-out',
                            userSelect: 'none',
                            flexShrink: 0,
                            overflow: hasActiveCrop ? 'hidden' : 'visible',
                            borderRadius: '3px',
                            boxShadow: '0 6px 24px rgba(0,0,0,0.45)'
                        }}
                    >
                        <img
                            ref={imgRef}
                            src={previewData.dataUrl}
                            alt={file.name}
                            draggable={false}
                            onLoad={handleImageLoad}
                            style={hasActiveCrop ? {
                                position: 'absolute',
                                left: `${-(cropRectVal.x / cropRectVal.width) * 100}%`,
                                top: `${-(cropRectVal.y / cropRectVal.height) * 100}%`,
                                width: `${(1 / cropRectVal.width) * 100}%`,
                                height: `${(1 / cropRectVal.height) * 100}%`,
                                maxWidth: 'none',
                                maxHeight: 'none',
                                display: 'block',
                                userSelect: 'none',
                                pointerEvents: 'none'
                            } : {
                                width: '100%',
                                height: '100%',
                                display: 'block',
                                objectFit: 'contain',
                                borderRadius: '3px',
                                userSelect: 'none',
                                pointerEvents: 'none'
                            }}
                        />
                        {isCropEditing && (
                            <CropBox
                                cropRect={cropRect}
                                onSelectAspect={handleSelectAspect}
                                onChangeCropRect={(newRect, aspectOverride) => {
                                    setCropRect(newRect);
                                    currentCropRectRef.current = newRect;
                                    const effAspect = aspectOverride || activeAspectId;
                                    if (aspectOverride && aspectOverride !== activeAspectId) {
                                        setActiveAspectId(aspectOverride);
                                    }
                                    const newPixelW = Math.round(newRect.width * natW);
                                    const newPixelH = Math.round(newRect.height * natH);
                                    if (effAspect === 'custom') {
                                        setCustomCropDims({ width: newPixelW, height: newPixelH });
                                    }
                                    onCropChange?.(file, {
                                        aspectRatio: effAspect,
                                        orientation: isPortrait ? 'portrait' : 'landscape',
                                        customWidth: effAspect === 'custom' ? newPixelW : undefined,
                                        customHeight: effAspect === 'custom' ? newPixelH : undefined,
                                        rect: newRect,
                                        zoom: 1.0
                                    });
                                }}
                                activeAspectId={activeAspectId}
                                isPortrait={isPortrait}
                                imgNatW={natW}
                                imgNatH={natH}
                                imgDisplayW={displayW}
                                imgDisplayH={displayH}
                                zoom={zoom}
                                customDims={customCropDims}
                                onDragEnd={handleDragEnd}
                            />
                        )}
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', color: '#ef4444' }}>
                        <AlertTriangle size={28} />
                        <span style={{ fontSize: '12px' }}>{t('browser.preview.cannotGenerate')}</span>
                    </div>
                )}
            </div>

            {/* Crop Toolbar (Visible when isCropEditing is active) */}
            {isCropEditing && (
                <CropToolbar
                    activeAspectId={activeAspectId}
                    onSelectAspect={handleSelectAspect}
                    isPortrait={isPortrait}
                    onToggleOrientation={handleToggleOrientation}
                    onResetCrop={handleResetCrop}
                    onUndo={handleUndo}
                    canUndo={canUndo}
                    onDeleteCrop={handleDeleteCrop}
                    onDone={() => onToggleCropEditing && onToggleCropEditing(false)}
                    hasExistingCrop={Boolean(existingCrop)}
                    pixelW={Math.round((cropRect.width || 1.0) * natW)}
                    pixelH={Math.round((cropRect.height || 1.0) * natH)}
                    customCropDims={customCropDims}
                    onChangeCustomDims={handleChangeCustomDims}
                    onApplyToAll={onApplyCropToAll ? () => {
                        const curRect = currentCropRectRef.current || cropRect;
                        onApplyCropToAll({
                            aspectRatio: activeAspectId,
                            orientation: isPortrait ? 'portrait' : 'landscape',
                            customWidth: activeAspectId === 'custom' ? customCropDims.width : Math.round((curRect.width || 1.0) * natW),
                            customHeight: activeAspectId === 'custom' ? customCropDims.height : Math.round((curRect.height || 1.0) * natH),
                            rect: curRect,
                            zoom: 1.0
                        });
                    } : undefined}
                />
            )}

            {/* Bottom Info Bar of the Preview Area */}
            <div
                style={{
                    height: '38px',
                    padding: '0 16px',
                    background: 'var(--panel-bg)',
                    borderTop: '1px solid var(--card-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    fontSize: '11px',
                    color: 'var(--text-secondary)',
                    zIndex: 10
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    {width && height && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Maximize size={12} style={{ color: 'var(--accent-color)' }} />
                            <span>
                                {hasActiveCrop ? (
                                    <>
                                        {Math.round(cropRectVal.width * natW)} × {Math.round(cropRectVal.height * natH)} px
                                        <span style={{ opacity: 0.65, fontSize: '10px', marginLeft: '4px' }}>
                                            ({existingCrop.aspectRatio === 'custom' ? (t('crop.aspect.custom') || 'Vlastní') : (existingCrop.aspectRatio || t('browser.cards.cropDefault'))})
                                        </span>
                                    </>
                                ) : (
                                    `${width} × ${height} px`
                                )}
                            </span>
                        </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <HardDrive size={12} style={{ color: 'var(--accent-color)' }} />
                        <span>{formatBytes(size)} • {format}</span>
                    </div>
                    <span>{t('browser.preview.indexCounter', { current: currentIndex + 1, total: totalFiles })}</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <CullingControls
                        flag={file?.flag}
                        colorLabel={file?.colorLabel}
                        onSetFlag={(newFlag) => onSetFlag && onSetFlag(file, newFlag)}
                        onSetColorLabel={(newColor) => onSetColorLabel && onSetColorLabel(file, newColor)}
                        size="sm"
                    />

                    <div style={{ width: '1px', height: '16px', background: 'var(--card-border)' }} />

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>{t('browser.rating')}:</span>
                        <StarRating
                            rating={file?.rating || 0}
                            onChange={(newRating) => onRate && onRate(file, newRating)}
                            size={14}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FilmstripPreview;
