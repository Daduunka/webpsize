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

const FilmstripCard = ({
    file,
    thumbnailData,
    crop,
    isSelected = false,
    isActive = false,
    onSelect,
    onToggleSelect,
    onRate,
    onSetFlag,
    onOpenLightbox
}) => {
    const { t } = useLanguage();
    const cardRef = useRef(null);
    const hasThumb = thumbnailData && thumbnailData.dataUrl;
    const hasError = thumbnailData && thumbnailData.error;
    const isRejected = file.flag === 'reject';
    const isPick = file.flag === 'pick';
    const hasCrop = Boolean(crop && isRealCrop(crop) && crop.rect);
    const cropViewBox = hasCrop
        ? `inset(${(crop.rect.y * 100).toFixed(3)}% ${Math.max(0, (1 - crop.rect.x - crop.rect.width) * 100).toFixed(3)}% ${Math.max(0, (1 - crop.rect.y - crop.rect.height) * 100).toFixed(3)}% ${(crop.rect.x * 100).toFixed(3)}%)`
        : undefined;

    const flagTooltipText = isPick ? `\n✓ ${t('flags.badgePick')}` : isRejected ? `\n✕ ${t('flags.badgeReject')}` : '';
    const labelTooltipText = file.colorLabel ? `\n● ${t('browser.cards.colorLabel', { label: t(`colorLabels.${file.colorLabel}Name`) || file.colorLabel })}` : '';
    const cardTitle = `${file.name}${flagTooltipText}${labelTooltipText}\n${t('browser.cards.doubleClickHint')}`;

    // Scroll active filmstrip card into view
    useEffect(() => {
        if (isActive && cardRef.current) {
            cardRef.current.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
        }
    }, [isActive]);

    return (
        <div
            ref={cardRef}
            data-testid="filmstrip-card"
            data-file-path={file.path}
            onClick={(e) => {
                if (onSelect) onSelect(file, e);
            }}
            onDoubleClick={(e) => {
                e.stopPropagation();
                if (onOpenLightbox) onOpenLightbox(file);
            }}
            style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                aspectRatio: '4/3',
                borderRadius: '6px',
                background: isSelected ? 'rgba(58, 134, 255, 0.16)' : (isActive ? 'var(--btn-subtle-hover)' : 'var(--bg-card)'),
                border: isActive
                    ? (isSelected ? '2px solid var(--accent-color)' : '2px solid var(--active-border)')
                    : (isSelected ? '1px solid var(--accent-color)' : '1px solid var(--card-border)'),
                boxShadow: isActive
                    ? (isSelected ? '0 0 10px var(--accent-glow)' : 'var(--active-glow)')
                    : 'none',
                overflow: 'hidden',
                cursor: 'pointer',
                flexShrink: 0,
                opacity: isRejected ? 0.6 : 1,
                filter: isRejected ? 'grayscale(0.35)' : 'none',
                transition: 'border-color 0.12s ease, background-color 0.12s ease, box-shadow 0.12s ease, opacity 0.12s ease, filter 0.12s ease',
                userSelect: 'none'
            }}
            onMouseEnter={e => {
                if (isRejected) {
                    e.currentTarget.style.opacity = '1';
                    e.currentTarget.style.filter = 'none';
                }
                if (!isActive && !isSelected) {
                    e.currentTarget.style.borderColor = 'var(--accent-color)';
                }
            }}
            onMouseLeave={e => {
                if (isRejected) {
                    e.currentTarget.style.opacity = '0.6';
                    e.currentTarget.style.filter = 'grayscale(0.35)';
                }
                if (!isActive && !isSelected) {
                    e.currentTarget.style.borderColor = 'var(--card-border)';
                }
            }}
            title={cardTitle}
        >
            {/* Top Bar: Checkbox & Flag & Stars */}
            <div
                style={{
                    position: 'absolute',
                    top: '4px',
                    left: '4px',
                    right: '4px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    zIndex: 2
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                    <div
                        onClick={(e) => {
                            e.stopPropagation();
                            if (onToggleSelect) onToggleSelect(file, e);
                        }}
                        title={t('browser.cards.checkboxTooltip')}
                        style={{
                            width: '16px',
                            height: '16px',
                            borderRadius: '3px',
                            background: isSelected ? 'var(--accent-color)' : 'var(--card-bg)',
                            border: isSelected ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                            boxShadow: '0 1px 4px rgba(0, 0, 0, 0.2)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            backdropFilter: 'blur(4px)'
                        }}
                    >
                        {isSelected && <Check size={11} color="#fff" strokeWidth={3} />}
                    </div>

                    {file.flag && file.flag !== 'unflagged' && (
                        <div
                            onClick={(e) => {
                                e.stopPropagation();
                                if (onSetFlag) onSetFlag(file, 'unflagged');
                            }}
                            style={{
                                width: '16px',
                                height: '16px',
                                borderRadius: '3px',
                                background: file.flag === 'pick' ? '#38bdf8' : '#ef4444',
                                color: '#fff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                boxShadow: '0 1px 4px rgba(0,0,0,0.3)'
                            }}
                            title={file.flag === 'pick' ? t('browser.cards.pickToggleTooltip') : t('browser.cards.rejectToggleTooltip')}
                        >
                            {file.flag === 'pick' ? (
                                <Flag size={9.5} fill="#fff" strokeWidth={2.5} />
                            ) : (
                                <RejectFlagIcon size={10} color="#fff" fill="#fff" xColor="#ef4444" strokeWidth={2.5} />
                            )}
                        </div>
                    )}
                </div>

                <div
                    onClick={e => e.stopPropagation()}
                    style={{
                        background: 'var(--card-bg)',
                        border: '1px solid var(--card-border)',
                        boxShadow: '0 1px 4px rgba(0, 0, 0, 0.2)',
                        padding: '1px 4px',
                        borderRadius: '10px',
                        backdropFilter: 'blur(4px)'
                    }}
                >
                    <StarRating
                        rating={file.rating || 0}
                        onChange={(newRating) => onRate && onRate(file, newRating)}
                        size={10}
                    />
                </div>
            </div>

            {/* Thumbnail */}
            <div
                style={{
                    flex: 1,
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
                    <AlertTriangle size={18} color="#ef4444" />
                ) : (
                    <ImageIcon size={20} style={{ color: 'var(--text-secondary)', opacity: 0.35 }} />
                )}

                {/* Color Label Accent Strip */}
                {file.colorLabel && COLOR_HEX_MAP[file.colorLabel] && (
                    <div
                        style={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            height: '3px',
                            background: COLOR_HEX_MAP[file.colorLabel],
                            zIndex: 4,
                            boxShadow: `0 -1px 4px ${COLOR_HEX_MAP[file.colorLabel]}aa`
                        }}
                        title={t('browser.cards.colorLabel', { label: t(`colorLabels.${file.colorLabel}Name`) || file.colorLabel })}
                    />
                )}
            </div>

            {/* Crop Badge */}
            {crop && crop.rect && (
                <div
                    style={{
                        position: 'absolute',
                        bottom: '22px',
                        right: '4px',
                        background: 'rgba(56, 189, 248, 0.92)',
                        backdropFilter: 'blur(4px)',
                        color: '#ffffff',
                        fontSize: '9.5px',
                        fontWeight: 700,
                        padding: '1px 5px',
                        borderRadius: '4px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '3px',
                        zIndex: 3,
                        boxShadow: '0 1px 4px rgba(0,0,0,0.4)',
                        pointerEvents: 'none'
                    }}
                    title={t('browser.cards.crop', { ratio: getCropAspectLabel(crop, t, { withDims: true }) })}
                >
                    <Crop size={10} />
                    <span>{getCropAspectLabel(crop, t)}</span>
                </div>
            )}

            {/* Bottom Caption */}
            <div
                style={{
                    padding: '2px 6px',
                    background: 'var(--path-box-bg)',
                    fontSize: '10px',
                    color: isActive ? 'var(--accent-color)' : 'var(--text-secondary)',
                    fontWeight: isActive ? 600 : 400,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    textAlign: 'center',
                    borderTop: '1px solid var(--card-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px'
                }}
            >
                {file.colorLabel && COLOR_HEX_MAP[file.colorLabel] && (
                    <span
                        style={{
                            width: '5px',
                            height: '5px',
                            borderRadius: '50%',
                            background: COLOR_HEX_MAP[file.colorLabel],
                            flexShrink: 0
                        }}
                    />
                )}
                {isRawExtension(file.name) && (
                    <span style={{
                        fontSize: '8px',
                        fontWeight: 700,
                        background: 'rgba(239, 68, 68, 0.25)',
                        color: '#f87171',
                        borderRadius: '2px',
                        padding: '0 2px',
                        lineHeight: '11px',
                        flexShrink: 0
                    }}>
                        RAW
                    </span>
                )}
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {file.name}
                </span>
            </div>
        </div>
    );
};

function isRawExtension(filename) {
    if (!filename) return false;
    const ext = filename.split('.').pop().toLowerCase();
    return ['nef', 'nrw', 'cr2', 'cr3', 'crw', 'arw', 'srf', 'sr2', 'dng', 'raf', 'rw2', 'orf', 'pef', '3fr', 'iiq'].includes(ext);
}

function areFilmstripPropsEqual(prev, next) {
    if (prev.isSelected !== next.isSelected) return false;
    if (prev.isActive !== next.isActive) return false;
    if (prev.thumbnailData !== next.thumbnailData) return false;
    if (prev.crop !== next.crop) return false;
    if (prev.file !== next.file) {
        if (
            prev.file.path !== next.file.path ||
            prev.file.rating !== next.file.rating ||
            prev.file.colorLabel !== next.file.colorLabel ||
            prev.file.flag !== next.file.flag
        ) {
            return false;
        }
    }
    return true;
}

export default React.memo(FilmstripCard, areFilmstripPropsEqual);
