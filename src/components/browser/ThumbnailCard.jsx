import React, { useRef, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import StarRating from './StarRating';
import { Check, Image as ImageIcon, AlertTriangle, Crop, Flag } from 'lucide-react';
import { RejectFlagIcon } from './CullingControls';
import { isRealCrop, getCropAspectLabel } from '../../utils/cropUtils';

const COLOR_HEX_MAP = {
    red: '#ef4444',
    yellow: '#f59e0b',
    green: '#10b981',
    blue: '#3b82f6'
};

function formatBytes(bytes) {
    if (!bytes || bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

const ThumbnailCard = ({
    file,
    thumbnailData,
    crop,
    isSelected = false,
    isActive = false,
    onSelectActive,
    onToggleSelect,
    onRate,
    onSetFlag,
    onOpenLightbox
}) => {
    const { t } = useLanguage();
    const cardRef = useRef(null);
    const hasThumb = thumbnailData && thumbnailData.dataUrl;
    const hasError = thumbnailData && thumbnailData.error;

    const width = thumbnailData?.width;
    const height = thumbnailData?.height;
    const dimensionsText = width && height ? `${width}×${height}` : '';
    const isRejected = file.flag === 'reject';
    const isPick = file.flag === 'pick';
    const hasCrop = Boolean(crop && isRealCrop(crop) && crop.rect);
    const cropViewBox = hasCrop
        ? `inset(${(crop.rect.y * 100).toFixed(3)}% ${Math.max(0, (1 - crop.rect.x - crop.rect.width) * 100).toFixed(3)}% ${Math.max(0, (1 - crop.rect.y - crop.rect.height) * 100).toFixed(3)}% ${(crop.rect.x * 100).toFixed(3)}%)`
        : undefined;

    const flagTooltipText = isPick ? `\n✓ ${t('flags.badgePick')}` : isRejected ? `\n✕ ${t('flags.badgeReject')}` : '';
    const labelTooltipText = file.colorLabel ? `\n● ${t('browser.cards.colorLabel', { label: t(`colorLabels.${file.colorLabel}Name`) || file.colorLabel })}` : '';
    const cardTitle = `${file.name}\n${dimensionsText ? dimensionsText + ' • ' : ''}${formatBytes(file.size)}${flagTooltipText}${labelTooltipText}\n${t('browser.cards.doubleClickHint')}`;

    // Scroll active card into view if needed
    useEffect(() => {
        if (isActive && cardRef.current) {
            cardRef.current.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
        }
    }, [isActive]);

    return (
        <div
            ref={cardRef}
            onClick={(e) => {
                if (onSelectActive) onSelectActive(file, e);
            }}
            onDoubleClick={(e) => {
                e.stopPropagation();
                if (onOpenLightbox) onOpenLightbox(file);
            }}
            style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '8px',
                background: isSelected ? 'rgba(58, 134, 255, 0.14)' : (isActive ? 'var(--btn-subtle-hover)' : 'var(--bg-card)'),
                border: isActive
                    ? (isSelected ? '2px solid var(--accent-color)' : '2px solid var(--active-border)')
                    : (isSelected ? '1px solid var(--accent-color)' : '1px solid var(--card-border)'),
                boxShadow: isActive
                    ? (isSelected ? '0 0 16px var(--accent-glow)' : 'var(--active-glow)')
                    : (isSelected ? '0 0 10px rgba(58, 134, 255, 0.25)' : '0 2px 6px rgba(0,0,0,0.08)'),
                outline: 'none',
                overflow: 'hidden',
                cursor: 'pointer',
                opacity: isRejected ? 0.6 : 1,
                filter: isRejected ? 'grayscale(0.35)' : 'none',
                transition: 'border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease, filter 0.15s ease',
                userSelect: 'none'
            }}
            onMouseEnter={e => {
                if (isRejected) {
                    e.currentTarget.style.opacity = '1';
                    e.currentTarget.style.filter = 'none';
                }
                if (!isSelected && !isActive) {
                    e.currentTarget.style.borderColor = 'var(--accent-color)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                }
            }}
            onMouseLeave={e => {
                if (isRejected) {
                    e.currentTarget.style.opacity = '0.6';
                    e.currentTarget.style.filter = 'grayscale(0.35)';
                }
                if (!isSelected && !isActive) {
                    e.currentTarget.style.borderColor = 'var(--card-border)';
                    e.currentTarget.style.transform = 'translateY(0)';
                }
            }}
            title={cardTitle}
        >
            {/* Top Overlay: Checkbox (Left) and StarRating (Right) */}
            <div
                style={{
                    position: 'absolute',
                    top: '8px',
                    left: '8px',
                    right: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    zIndex: 2,
                    pointerEvents: 'none' // Allow click to pass unless on interactive elements
                }}
            >
                {/* Left: Selection Checkbox & Flag Badge */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', pointerEvents: 'auto' }}>
                    <div
                        onClick={(e) => {
                            e.stopPropagation();
                            if (onToggleSelect) onToggleSelect(file, e);
                        }}
                        title={t('browser.cards.checkboxTooltip')}
                        style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '4px',
                            background: isSelected ? 'var(--accent-color)' : 'var(--card-bg)',
                            border: isSelected ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                            boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            backdropFilter: 'blur(6px)',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        {isSelected && <Check size={13} color="#fff" strokeWidth={3} />}
                    </div>

                    {file.flag && file.flag !== 'unflagged' && (
                        <div
                            onClick={(e) => {
                                e.stopPropagation();
                                if (onSetFlag) onSetFlag(file, 'unflagged');
                            }}
                            style={{
                                width: '20px',
                                height: '20px',
                                borderRadius: '4px',
                                background: file.flag === 'pick' ? '#38bdf8' : '#ef4444',
                                color: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                boxShadow: '0 2px 5px rgba(0, 0, 0, 0.3)',
                                transition: 'all 0.15s ease'
                            }}
                            title={file.flag === 'pick' ? t('browser.cards.pickToggleTooltip') : t('browser.cards.rejectToggleTooltip')}
                        >
                            {file.flag === 'pick' ? (
                                <Flag size={11} fill="#fff" strokeWidth={2.5} />
                            ) : (
                                <RejectFlagIcon size={12} color="#fff" fill="#fff" xColor="#ef4444" strokeWidth={2.5} />
                            )}
                        </div>
                    )}
                </div>

                {/* Rating Stars Badge */}
                <div
                    onClick={e => e.stopPropagation()}
                    style={{
                        pointerEvents: 'auto',
                        background: 'var(--card-bg)',
                        padding: '2px 6px',
                        borderRadius: '12px',
                        border: '1px solid var(--card-border)',
                        boxShadow: '0 2px 5px rgba(0, 0, 0, 0.2)',
                        backdropFilter: 'blur(6px)'
                    }}
                >
                    <StarRating
                        rating={file.rating || 0}
                        onChange={(newRating) => onRate && onRate(file, newRating)}
                        size={12}
                    />
                </div>
            </div>

            {/* Thumbnail Canvas / Container */}
            <div
                style={{
                    width: '100%',
                    aspectRatio: '4/3',
                    background: 'var(--canvas-bg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    position: 'relative'
                }}
            >
                {hasThumb ? (
                    <img
                        src={thumbnailData.dataUrl}
                        alt={file.name}
                        loading="lazy"
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'contain',
                            display: 'block',
                            ...(cropViewBox ? { objectViewBox: cropViewBox } : {})
                        }}
                    />
                ) : hasError ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', color: '#ef4444', opacity: 0.8 }}>
                        <AlertTriangle size={24} />
                        <span style={{ fontSize: '10px' }}>{t('browser.preview.cannotLoad')}</span>
                    </div>
                ) : (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', opacity: 0.35 }}>
                        <ImageIcon size={28} />
                    </div>
                )}

                {crop && crop.rect && (
                    <div
                        style={{
                            position: 'absolute',
                            bottom: '8px',
                            right: '6px',
                            background: 'rgba(56, 189, 248, 0.92)',
                            backdropFilter: 'blur(4px)',
                            color: '#ffffff',
                            fontSize: '10px',
                            fontWeight: 700,
                            padding: '1px 6px',
                            borderRadius: '4px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '3px',
                            zIndex: 3,
                            boxShadow: '0 1px 5px rgba(0,0,0,0.4)',
                            pointerEvents: 'none'
                        }}
                        title={t('browser.cards.crop', { ratio: getCropAspectLabel(crop, t, { withDims: true }) })}
                    >
                        <Crop size={11} />
                        <span>{getCropAspectLabel(crop, t)}</span>
                    </div>
                )}

                {/* Color Label Strip on bottom of thumbnail image */}
                {file.colorLabel && COLOR_HEX_MAP[file.colorLabel] && (
                    <div
                        style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            height: '4px',
                            background: COLOR_HEX_MAP[file.colorLabel],
                            zIndex: 4,
                            boxShadow: `0 -1px 6px ${COLOR_HEX_MAP[file.colorLabel]}99`
                        }}
                        title={t('browser.cards.colorLabel', { label: t(`colorLabels.${file.colorLabel}Name`) || file.colorLabel })}
                    />
                )}
            </div>

            {/* Card Footer: Metadata */}
            <div
                style={{
                    padding: '8px 10px',
                    borderTop: '1px solid var(--card-border)',
                    background: isSelected ? 'rgba(58, 134, 255, 0.08)' : 'var(--path-box-bg)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px'
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                    }}
                >
                    {file.colorLabel && COLOR_HEX_MAP[file.colorLabel] && (
                        <span
                            style={{
                                width: '7px',
                                height: '7px',
                                borderRadius: '50%',
                                background: COLOR_HEX_MAP[file.colorLabel],
                                flexShrink: 0,
                                boxShadow: `0 0 4px ${COLOR_HEX_MAP[file.colorLabel]}`
                            }}
                            title={t('browser.cards.colorLabel', { label: t(`colorLabels.${file.colorLabel}Name`) || file.colorLabel })}
                        />
                    )}
                    <div
                        style={{
                            fontSize: '12px',
                            fontWeight: 500,
                            color: 'var(--text-primary)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                        }}
                    >
                        {isRawExtension(file.name) && (
                            <span style={{
                                fontSize: '9px',
                                fontWeight: 700,
                                background: 'rgba(239, 68, 68, 0.18)',
                                color: '#f87171',
                                border: '1px solid rgba(239, 68, 68, 0.4)',
                                borderRadius: '3px',
                                padding: '0px 3px',
                                letterSpacing: '0.4px',
                                flexShrink: 0
                            }}>
                                RAW
                            </span>
                        )}
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</span>
                    </div>
                </div>

                <div
                    style={{
                        fontSize: '11px',
                        color: 'var(--text-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        opacity: 0.85
                    }}
                >
                    <span>{dimensionsText || pathExtension(file.name)}</span>
                    <span>{formatBytes(file.size)}</span>
                </div>
            </div>
        </div>
    );
};

function isRawExtension(filename) {
    if (!filename) return false;
    const ext = filename.split('.').pop().toLowerCase();
    return ['nef', 'nrw', 'cr2', 'cr3', 'crw', 'arw', 'srf', 'sr2', 'dng', 'raf', 'rw2', 'orf', 'pef', '3fr', 'iiq'].includes(ext);
}

function pathExtension(filename) {
    if (!filename) return '';
    const parts = filename.split('.');
    return parts.length > 1 ? parts.pop().toUpperCase() : '';
}

function areThumbnailPropsEqual(prev, next) {
    if (prev.isSelected !== next.isSelected) return false;
    if (prev.isActive !== next.isActive) return false;
    if (prev.thumbnailData !== next.thumbnailData) return false;
    if (prev.crop !== next.crop) return false;
    if (prev.file !== next.file) {
        if (
            prev.file.path !== next.file.path ||
            prev.file.rating !== next.file.rating ||
            prev.file.colorLabel !== next.file.colorLabel ||
            prev.file.flag !== next.file.flag ||
            prev.file.size !== next.file.size
        ) {
            return false;
        }
    }
    return true;
}

export default React.memo(ThumbnailCard, areThumbnailPropsEqual);
