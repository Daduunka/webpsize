import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Crop, RefreshCw, RotateCcw, Trash2, Check, Copy, Undo2 } from 'lucide-react';
import {
    ASPECT_PRESETS,
    getTargetAspect,
    calculateResizedCropRect
} from '../../utils/cropUtils';

/**
 * CropBox: The interactive 8-handle rectangle, rule-of-thirds grid,
 * and dimension tag placed directly over the rendered image wrapper.
 */
export const CropBox = ({
    cropRect,
    onChangeCropRect,
    onDragEnd,
    activeAspectId = 'original',
    onSelectAspect,
    isPortrait = false,
    imgNatW = 1200,
    imgNatH = 800,
    imgDisplayW = 600,
    imgDisplayH = 400,
    zoom = 1,
    customDims = null
}) => {
    const { t } = useLanguage();
    const [isDraggingCrop, setIsDraggingCrop] = useState(false);
    const containerRef = useRef(null);
    const onDragEndRef = useRef(onDragEnd);
    useEffect(() => {
        onDragEndRef.current = onDragEnd;
    }, [onDragEnd]);
    const cropDragRef = useRef({
        isDragging: false,
        handle: null,
        startX: 0,
        startY: 0,
        startRect: null,
        imgDisplayW: Math.max(1, imgDisplayW),
        imgDisplayH: Math.max(1, imgDisplayH),
        aspectId: activeAspectId
    });

    const handleCropMouseDown = (e, handle) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();

        const cont = containerRef.current;
        const rawW = cont?.offsetWidth || imgDisplayW || 600;
        const rawH = cont?.offsetHeight || imgDisplayH || 400;
        const currentZoom = Math.max(0.1, zoom || 1);
        const dW = Math.max(1, rawW * currentZoom);
        const dH = Math.max(1, rawH * currentZoom);

        let effectiveAspectId = activeAspectId;
        // When user drags any resize handle starting from 'original', automatically switch to 'free' (vlastní / volný ořez)
        if (activeAspectId === 'original' && handle !== 'move') {
            effectiveAspectId = 'free';
            onSelectAspect?.('free', true);
        }

        cropDragRef.current = {
            isDragging: true,
            handle,
            startX: e.clientX,
            startY: e.clientY,
            startRect: { ...cropRect },
            imgDisplayW: dW,
            imgDisplayH: dH,
            aspectId: effectiveAspectId,
            // Lock the ratio for the whole drag so rounded px dims fed back during the drag cannot make it drift
            targetAspect: getTargetAspect(effectiveAspectId, isPortrait, imgNatW, imgNatH, null, customDims)
        };
        setIsDraggingCrop(true);
    };

    useEffect(() => {
        if (!isDraggingCrop) return;

        const handleMouseMove = (e) => {
            const { isDragging, handle, startX, startY, startRect, imgDisplayW: dW, imgDisplayH: dH, aspectId, targetAspect } = cropDragRef.current;
            if (!isDragging || !startRect) return;

            const dx = (e.clientX - startX) / dW;
            const dy = (e.clientY - startY) / dH;
            const currentAspect = aspectId || activeAspectId;

            const nextRect = calculateResizedCropRect({
                startRect,
                handle,
                dx,
                dy,
                imgNatW,
                imgNatH,
                targetAspect
            });

            onChangeCropRect(nextRect, currentAspect);
        };

        const handleMouseUp = () => {
            if (cropDragRef.current.isDragging) {
                cropDragRef.current.isDragging = false;
                setIsDraggingCrop(false);
                onDragEndRef.current?.();
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDraggingCrop, activeAspectId, imgNatW, imgNatH, onChangeCropRect]);

    const pixelW = Math.round((cropRect?.width || 1.0) * imgNatW);
    const pixelH = Math.round((cropRect?.height || 1.0) * imgNatH);

    const aspectTagLabel = activeAspectId === 'original'
        ? (t('crop.aspect.original') || 'Originál')
        : activeAspectId === 'free'
            ? (t('crop.aspect.free') || 'Volný')
            : activeAspectId === 'custom'
                ? (t('crop.aspect.custom') || 'Vlastní')
                : activeAspectId;

    return (
        <div
            ref={containerRef}
            style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                userSelect: 'none'
            }}
        >
            <div
                data-crop-box="true"
                style={{
                    position: 'absolute',
                    left: `${(cropRect?.x || 0) * 100}%`,
                    top: `${(cropRect?.y || 0) * 100}%`,
                    width: `${(cropRect?.width || 1) * 100}%`,
                    height: `${(cropRect?.height || 1) * 100}%`,
                    border: '1.5px solid var(--accent-color, #38bdf8)',
                    boxShadow: '0 0 0 9999px rgba(0, 0, 0, 0.62)',
                    cursor: isDraggingCrop ? 'grabbing' : 'grab',
                    boxSizing: 'border-box',
                    pointerEvents: 'auto'
                }}
                onMouseDown={(e) => handleCropMouseDown(e, 'move')}
            >
                {/* Rule of Thirds Grid */}
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: '33.33%', borderLeft: '1px dashed rgba(255,255,255,0.35)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', top: 0, bottom: 0, left: '66.66%', borderLeft: '1px dashed rgba(255,255,255,0.35)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', left: 0, right: 0, top: '33.33%', borderTop: '1px dashed rgba(255,255,255,0.35)', pointerEvents: 'none' }} />
                <div style={{ position: 'absolute', left: 0, right: 0, top: '66.66%', borderTop: '1px dashed rgba(255,255,255,0.35)', pointerEvents: 'none' }} />

                {/* Dimension Tag */}
                <div style={{
                    position: 'absolute',
                    top: '6px',
                    left: '6px',
                    background: 'rgba(0,0,0,0.8)',
                    backdropFilter: 'blur(4px)',
                    color: '#ffffff',
                    fontSize: '10.5px',
                    padding: '2px 7px',
                    borderRadius: '4px',
                    pointerEvents: 'none',
                    fontWeight: 600,
                    letterSpacing: '0.3px',
                    border: '1px solid rgba(255,255,255,0.2)',
                    whiteSpace: 'nowrap'
                }}>
                    {pixelW} × {pixelH} px ({aspectTagLabel})
                </div>

                {/* 4 Corner Handles */}
                <div data-crop-handle="true" onMouseDown={(e) => handleCropMouseDown(e, 'nw')} style={{ position: 'absolute', top: -5, left: -5, width: 10, height: 10, background: '#ffffff', border: '1.5px solid var(--accent-color, #38bdf8)', cursor: 'nwse-resize', borderRadius: 2, pointerEvents: 'auto' }} />
                <div data-crop-handle="true" onMouseDown={(e) => handleCropMouseDown(e, 'ne')} style={{ position: 'absolute', top: -5, right: -5, width: 10, height: 10, background: '#ffffff', border: '1.5px solid var(--accent-color, #38bdf8)', cursor: 'nesw-resize', borderRadius: 2, pointerEvents: 'auto' }} />
                <div data-crop-handle="true" onMouseDown={(e) => handleCropMouseDown(e, 'sw')} style={{ position: 'absolute', bottom: -5, left: -5, width: 10, height: 10, background: '#ffffff', border: '1.5px solid var(--accent-color, #38bdf8)', cursor: 'nesw-resize', borderRadius: 2, pointerEvents: 'auto' }} />
                <div data-crop-handle="true" onMouseDown={(e) => handleCropMouseDown(e, 'se')} style={{ position: 'absolute', bottom: -5, right: -5, width: 10, height: 10, background: '#ffffff', border: '1.5px solid var(--accent-color, #38bdf8)', cursor: 'nwse-resize', borderRadius: 2, pointerEvents: 'auto' }} />

                {/* 4 Edge Handles */}
                <div data-crop-handle="true" onMouseDown={(e) => handleCropMouseDown(e, 'n')} style={{ position: 'absolute', top: -4, left: 'calc(50% - 10px)', width: 20, height: 7, background: '#ffffff', border: '1.5px solid var(--accent-color, #38bdf8)', cursor: 'ns-resize', borderRadius: 3, pointerEvents: 'auto' }} />
                <div data-crop-handle="true" onMouseDown={(e) => handleCropMouseDown(e, 's')} style={{ position: 'absolute', bottom: -4, left: 'calc(50% - 10px)', width: 20, height: 7, background: '#ffffff', border: '1.5px solid var(--accent-color, #38bdf8)', cursor: 'ns-resize', borderRadius: 3, pointerEvents: 'auto' }} />
                <div data-crop-handle="true" onMouseDown={(e) => handleCropMouseDown(e, 'w')} style={{ position: 'absolute', left: -4, top: 'calc(50% - 10px)', width: 7, height: 20, background: '#ffffff', border: '1.5px solid var(--accent-color, #38bdf8)', cursor: 'ew-resize', borderRadius: 3, pointerEvents: 'auto' }} />
                <div data-crop-handle="true" onMouseDown={(e) => handleCropMouseDown(e, 'e')} style={{ position: 'absolute', right: -4, top: 'calc(50% - 10px)', width: 7, height: 20, background: '#ffffff', border: '1.5px solid var(--accent-color, #38bdf8)', cursor: 'ew-resize', borderRadius: 3, pointerEvents: 'auto' }} />
            </div>
        </div>
    );
};

/**
 * CropToolbar: The bottom toolbar with presets, orientation swap,
 * custom dimensions (width x height in px), apply to all,
 * reset, remove crop, and done buttons.
 */
export const CropToolbar = ({
    activeAspectId = 'original',
    onSelectAspect,
    isPortrait = false,
    onToggleOrientation,
    onResetCrop,
    onUndo,
    canUndo = false,
    onDeleteCrop,
    onDone,
    hasExistingCrop = false,
    pixelW = 1200,
    pixelH = 800,
    customCropDims = null,
    onChangeCustomDims,
    onApplyToAll
}) => {
    const { t } = useLanguage();

    const effCustomW = customCropDims?.width ?? pixelW;
    const effCustomH = customCropDims?.height ?? pixelH;
    const [inputW, setInputW] = useState(String(effCustomW || ''));
    const [inputH, setInputH] = useState(String(effCustomH || ''));

    useEffect(() => {
        setInputW(String(effCustomW || ''));
    }, [effCustomW]);

    useEffect(() => {
        setInputH(String(effCustomH || ''));
    }, [effCustomH]);

    return (
        <div style={{
            // The toolbar is always dark (it sits over the image), so pin the text colors to light
            // values; otherwise the light theme's dark --text-primary makes buttons invisible.
            '--text-primary': '#f1f5f9',
            '--text-secondary': 'rgba(241, 245, 249, 0.65)',
            color: '#f1f5f9',
            position: 'relative',
            padding: '8px 16px',
            background: 'rgba(10, 10, 12, 0.94)',
            backdropFilter: 'blur(12px)',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            zIndex: 25,
            flexWrap: 'wrap',
            userSelect: 'none'
        }}>
            {/* Left: Mode Title & Active Aspect Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{
                    background: 'rgba(56, 189, 248, 0.2)',
                    color: '#38bdf8',
                    border: '1px solid rgba(56, 189, 248, 0.4)',
                    borderRadius: '6px',
                    padding: '4px 8px',
                    fontSize: '11px',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px'
                }}>
                    <Crop size={13} />
                    {t('crop.toolTitle') || 'Ořez fotografie'}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                    {pixelW} × {pixelH} px
                </span>
            </div>

            {/* Center: Aspect Ratio Presets & Orientation Swap + Custom px Inputs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '3px', background: 'rgba(0,0,0,0.35)', padding: '3px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                    {ASPECT_PRESETS.map(asp => {
                        const isSelected = activeAspectId === asp.id;
                        return (
                            <button
                                key={asp.id}
                                type="button"
                                onClick={(e) => {
                                    onSelectAspect(asp.id);
                                    if (e?.currentTarget && typeof e.currentTarget.blur === 'function') {
                                        e.currentTarget.blur();
                                    }
                                }}
                                title={asp.subKey ? (t(asp.subKey) || asp.defaultLabel) : asp.defaultLabel}
                                style={{
                                    background: isSelected ? 'var(--accent-color)' : 'transparent',
                                    color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                                    border: 'none',
                                    borderRadius: '5px',
                                    padding: '3px 7px',
                                    fontSize: '11px',
                                    fontWeight: isSelected ? 600 : 500,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease'
                                }}
                            >
                                {t(asp.labelKey) || asp.defaultLabel}
                            </button>
                        );
                    })}

                    {/* Orientation Swap Button (Výška <-> Šířka) */}
                    <button
                        type="button"
                        onClick={(e) => {
                            onToggleOrientation();
                            if (e?.currentTarget && typeof e.currentTarget.blur === 'function') {
                                e.currentTarget.blur();
                            }
                        }}
                        title={t('crop.swapOrientation') || 'Přepnout orientaci (Výška ↔ Šířka)'}
                        style={{
                            background: 'rgba(255,255,255,0.08)',
                            color: 'var(--text-primary)',
                            border: 'none',
                            borderRadius: '5px',
                            padding: '3px 8px',
                            fontSize: '11px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            marginLeft: '4px'
                        }}
                    >
                        <RefreshCw size={11} />
                        <span>{isPortrait ? (t('crop.orientation.portrait') || 'Na výšku') : (t('crop.orientation.landscape') || 'Na šířku')}</span>
                    </button>
                </div>

                {/* Custom Dimensions Editor (Width x Height px + Fast Swap) */}
                {activeAspectId === 'custom' && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: 'rgba(0, 0, 0, 0.45)',
                        padding: '3px 8px',
                        borderRadius: '8px',
                        border: '1px solid rgba(56, 189, 248, 0.35)'
                    }}>
                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span>{t('crop.customWidth') || 'Šířka'}:</span>
                            <input
                                type="number"
                                min="1"
                                step="1"
                                value={inputW}
                                onChange={(e) => {
                                    setInputW(e.target.value);
                                    const val = parseInt(e.target.value, 10);
                                    if (!isNaN(val) && val > 0) {
                                        onChangeCustomDims?.({
                                            width: val,
                                            height: parseInt(inputH, 10) || effCustomH || 800
                                        });
                                    }
                                }}
                                onBlur={() => {
                                    const val = parseInt(inputW, 10);
                                    if (isNaN(val) || val <= 0) {
                                        setInputW(String(effCustomW || 1200));
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        const val = parseInt(e.currentTarget.value, 10);
                                        if (!isNaN(val) && val > 0) {
                                            onChangeCustomDims?.({
                                                width: val,
                                                height: parseInt(inputH, 10) || effCustomH || 800
                                            });
                                        }
                                        e.currentTarget.blur();
                                        onDone?.();
                                    }
                                }}
                                style={{
                                    width: '60px',
                                    padding: '2px 5px',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    borderRadius: '4px',
                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                    background: 'rgba(255, 255, 255, 0.08)',
                                    color: '#ffffff',
                                    textAlign: 'center',
                                    outline: 'none'
                                }}
                            />
                            <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>px</span>
                        </label>

                        <button
                            type="button"
                            onClick={(e) => {
                                const currentW = parseInt(inputW, 10) || effCustomW || 1200;
                                const currentH = parseInt(inputH, 10) || effCustomH || 800;
                                onChangeCustomDims?.({
                                    width: currentH,
                                    height: currentW
                                });
                                if (e?.currentTarget && typeof e.currentTarget.blur === 'function') {
                                    e.currentTarget.blur();
                                }
                            }}
                            title={t('crop.swapDimensions') || 'Otočit orientaci (Šířka ↔ Výška)'}
                            style={{
                                background: 'rgba(255, 255, 255, 0.08)',
                                color: 'var(--text-primary)',
                                border: '1px solid rgba(255, 255, 255, 0.15)',
                                borderRadius: '4px',
                                padding: '3px 6px',
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            <RefreshCw size={11} />
                        </button>

                        <label style={{ fontSize: '11px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <span>{t('crop.customHeight') || 'Výška'}:</span>
                            <input
                                type="number"
                                min="1"
                                step="1"
                                value={inputH}
                                onChange={(e) => {
                                    setInputH(e.target.value);
                                    const val = parseInt(e.target.value, 10);
                                    if (!isNaN(val) && val > 0) {
                                        onChangeCustomDims?.({
                                            width: parseInt(inputW, 10) || effCustomW || 1200,
                                            height: val
                                        });
                                    }
                                }}
                                onBlur={() => {
                                    const val = parseInt(inputH, 10);
                                    if (isNaN(val) || val <= 0) {
                                        setInputH(String(effCustomH || 800));
                                    }
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        const val = parseInt(e.currentTarget.value, 10);
                                        if (!isNaN(val) && val > 0) {
                                            onChangeCustomDims?.({
                                                width: parseInt(inputW, 10) || effCustomW || 1200,
                                                height: val
                                            });
                                        }
                                        e.currentTarget.blur();
                                        onDone?.();
                                    }
                                }}
                                style={{
                                    width: '60px',
                                    padding: '2px 5px',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    borderRadius: '4px',
                                    border: '1px solid rgba(255, 255, 255, 0.2)',
                                    background: 'rgba(255, 255, 255, 0.08)',
                                    color: '#ffffff',
                                    textAlign: 'center',
                                    outline: 'none'
                                }}
                            />
                            <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>px</span>
                        </label>
                    </div>
                )}
            </div>

            {/* Right: Actions (Apply to All, Reset, Remove Crop, Done) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {onApplyToAll && (
                    <button
                        type="button"
                        onClick={(e) => {
                            onApplyToAll();
                            if (e?.currentTarget && typeof e.currentTarget.blur === 'function') {
                                e.currentTarget.blur();
                            }
                        }}
                        title={t('crop.applyToAll') || 'Použít pro všechny'}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 500,
                            background: 'rgba(56, 189, 248, 0.15)',
                            border: '1px solid rgba(56, 189, 248, 0.35)',
                            color: '#38bdf8',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <Copy size={12} />
                        <span>{t('crop.applyToAll') || 'Použít pro všechny'}</span>
                    </button>
                )}

                {onUndo && (
                    <button
                        type="button"
                        data-testid="crop-toolbar-btn-undo"
                        onClick={(e) => {
                            if (canUndo) {
                                onUndo();
                            } else {
                                onDone?.();
                            }
                            if (e?.currentTarget && typeof e.currentTarget.blur === 'function') {
                                e.currentTarget.blur();
                            }
                        }}
                        title={canUndo ? (t('crop.undoTooltip') || 'Vrátit zpět (⌘Z / Ctrl+Z)') : (t('crop.back') || 'Zpět (zavřít ořez)')}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: canUndo ? 600 : 500,
                            background: canUndo ? 'rgba(56, 189, 248, 0.15)' : 'rgba(255, 255, 255, 0.08)',
                            border: canUndo ? '1px solid rgba(56, 189, 248, 0.4)' : '1px solid var(--card-border)',
                            color: canUndo ? '#38bdf8' : 'var(--text-secondary)',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <Undo2 size={12} />
                        <span>{t('crop.undo') || 'Zpět'}</span>
                    </button>
                )}

                <button
                    type="button"
                    onClick={(e) => {
                        onResetCrop();
                        if (e?.currentTarget && typeof e.currentTarget.blur === 'function') {
                            e.currentTarget.blur();
                        }
                    }}
                    title={t('crop.reset') || 'Resetovat ořez na celou fotografii'}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        background: 'rgba(255, 255, 255, 0.08)',
                        border: '1px solid var(--card-border)',
                        color: 'var(--text-primary)',
                        cursor: 'pointer'
                    }}
                >
                    <RotateCcw size={12} />
                    <span>{t('crop.reset') || 'Reset'}</span>
                </button>

                {hasExistingCrop && (
                    <button
                        type="button"
                        onClick={(e) => {
                            onDeleteCrop();
                            if (e?.currentTarget && typeof e.currentTarget.blur === 'function') {
                                e.currentTarget.blur();
                            }
                        }}
                        title={t('crop.remove') || 'Zrušit ořez pro tuto fotografii'}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '4px 10px',
                            borderRadius: '6px',
                            fontSize: '11px',
                            background: 'rgba(239, 68, 68, 0.15)',
                            border: '1px solid rgba(239, 68, 68, 0.3)',
                            color: '#f87171',
                            cursor: 'pointer'
                        }}
                    >
                        <Trash2 size={12} />
                        <span>{t('crop.remove') || 'Zrušit ořez'}</span>
                    </button>
                )}

                <button
                    type="button"
                    data-testid="crop-toolbar-btn-done"
                    title={t('crop.doneShortcut') || 'Potvrdit ořez (Enter)'}
                    onClick={(e) => {
                        onDone();
                        if (e?.currentTarget && typeof e.currentTarget.blur === 'function') {
                            e.currentTarget.blur();
                        }
                    }}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 12px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: 600,
                        background: 'var(--accent-color)',
                        color: '#ffffff',
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px var(--accent-glow)'
                    }}
                >
                    <Check size={13} />
                    <span>{t('crop.done') || 'Hotovo'}</span>
                </button>
            </div>
        </div>
    );
};

/**
 * Combined default CropOverlay component.
 */
const CropOverlay = ({
    cropRect,
    onChangeCropRect,
    onDragEnd,
    activeAspectId = 'original',
    onSelectAspect,
    isPortrait = false,
    onToggleOrientation,
    onResetCrop,
    onUndo,
    canUndo = false,
    onDeleteCrop,
    onDone,
    hasExistingCrop = false,
    imgNatW = 1200,
    imgNatH = 800,
    imgDisplayW = 600,
    imgDisplayH = 400,
    customCropDims = null,
    onChangeCustomDims,
    onApplyToAll
}) => {
    const pixelW = Math.round((cropRect?.width || 1.0) * imgNatW);
    const pixelH = Math.round((cropRect?.height || 1.0) * imgNatH);

    return (
        <>
            <CropBox
                cropRect={cropRect}
                onChangeCropRect={onChangeCropRect}
                onDragEnd={onDragEnd}
                activeAspectId={activeAspectId}
                onSelectAspect={onSelectAspect}
                isPortrait={isPortrait}
                imgNatW={imgNatW}
                imgNatH={imgNatH}
                imgDisplayW={imgDisplayW}
                imgDisplayH={imgDisplayH}
                customDims={customCropDims}
            />
            <CropToolbar
                activeAspectId={activeAspectId}
                onSelectAspect={onSelectAspect}
                isPortrait={isPortrait}
                onToggleOrientation={onToggleOrientation}
                onResetCrop={onResetCrop}
                onUndo={onUndo}
                canUndo={canUndo}
                onDeleteCrop={onDeleteCrop}
                onDone={onDone}
                hasExistingCrop={hasExistingCrop}
                pixelW={pixelW}
                pixelH={pixelH}
                customCropDims={customCropDims}
                onChangeCustomDims={onChangeCustomDims}
                onApplyToAll={onApplyToAll}
            />
        </>
    );
};

export default CropOverlay;
