import React from 'react';
import { Flag, FlagOff, Check } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const RejectFlagIcon = ({ size = 14, color = 'currentColor', fill = 'none', xColor = null, strokeWidth = 2, ...props }) => {
    const crossColor = xColor || (fill && fill !== 'none' ? '#ffffff' : color);
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
            {...props}
        >
            <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" fill={fill} />
            <line x1="4" y1="22" x2="4" y2="15" />
            <line x1="9.5" y1="6.5" x2="14.5" y2="11.5" stroke={crossColor} strokeWidth={Math.max(1.8, strokeWidth)} />
            <line x1="14.5" y1="6.5" x2="9.5" y2="11.5" stroke={crossColor} strokeWidth={Math.max(1.8, strokeWidth)} />
        </svg>
    );
};

export const COLOR_LABEL_PALETTE = {
    red: { id: 'red', hex: '#ef4444', shortcut: '6' },
    yellow: { id: 'yellow', hex: '#f59e0b', shortcut: '7' },
    green: { id: 'green', hex: '#10b981', shortcut: '8' },
    blue: { id: 'blue', hex: '#3b82f6', shortcut: '9' }
};

const CullingControls = ({
    flag = 'unflagged',
    colorLabel = null,
    onSetFlag,
    onSetColorLabel,
    size = 'sm',
    disabled = false,
    style = {}
}) => {
    const { t } = useLanguage();
    const isSm = size === 'sm';
    const isFlagged = flag === 'pick';
    const isRejected = flag === 'reject';
    const isUnflagged = !flag || flag === 'unflagged';

    const flagBtnSize = isSm ? 22 : 28;
    const iconSize = isSm ? 12 : 15;
    const dotSize = isSm ? 13 : 16;

    const handlePickClick = (e) => {
        e.stopPropagation();
        if (disabled || !onSetFlag) return;
        onSetFlag(isFlagged ? 'unflagged' : 'pick');
    };

    const handleRejectClick = (e) => {
        e.stopPropagation();
        if (disabled || !onSetFlag) return;
        onSetFlag(isRejected ? 'unflagged' : 'reject');
    };

    const handleUnflagClick = (e) => {
        e.stopPropagation();
        if (disabled || !onSetFlag) return;
        onSetFlag('unflagged');
    };

    const handleColorClick = (colorId, e) => {
        e.stopPropagation();
        if (disabled || !onSetColorLabel) return;
        onSetColorLabel(colorLabel === colorId ? null : colorId);
    };

    return (
        <div
            style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: isSm ? '4px' : '6px',
                background: 'var(--btn-subtle-bg)',
                padding: isSm ? '2px 5px' : '3px 7px',
                borderRadius: '6px',
                border: '1px solid var(--card-border)',
                userSelect: 'none',
                opacity: disabled ? 0.5 : 1,
                pointerEvents: disabled ? 'none' : 'auto',
                ...style
            }}
        >
            {/* Pick Flag (P) */}
            <button
                type="button"
                onClick={handlePickClick}
                title={`${t('flags.pick') || 'Vybrat [P]'}`}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: `${flagBtnSize}px`,
                    height: `${flagBtnSize}px`,
                    borderRadius: '4px',
                    border: isFlagged ? '1px solid #38bdf8' : '1px solid transparent',
                    background: isFlagged ? 'rgba(56, 189, 248, 0.22)' : 'transparent',
                    color: isFlagged ? '#38bdf8' : 'var(--text-secondary)',
                    opacity: isFlagged ? 1 : 0.55,
                    cursor: 'pointer',
                    transition: 'all 0.12s ease'
                }}
                onMouseEnter={e => {
                    if (!isFlagged) {
                        e.currentTarget.style.color = '#38bdf8';
                        e.currentTarget.style.opacity = '1';
                        e.currentTarget.style.background = 'rgba(56, 189, 248, 0.12)';
                    }
                }}
                onMouseLeave={e => {
                    if (!isFlagged) {
                        e.currentTarget.style.color = 'var(--text-secondary)';
                        e.currentTarget.style.opacity = '0.55';
                        e.currentTarget.style.background = 'transparent';
                    }
                }}
            >
                <Flag size={iconSize} fill={isFlagged ? '#38bdf8' : 'none'} strokeWidth={isFlagged ? 2.5 : 2} />
            </button>

            {/* Unflag Button (U) - Flag with cross/slash indicating unflagged status */}
            <button
                type="button"
                onClick={handleUnflagClick}
                title={`${t('flags.unflag') || 'Bez příznaku [U]'}`}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: `${flagBtnSize}px`,
                    height: `${flagBtnSize}px`,
                    borderRadius: '4px',
                    border: isUnflagged ? '1px solid var(--card-border)' : '1px solid transparent',
                    background: isUnflagged ? 'var(--btn-subtle-hover)' : 'transparent',
                    color: isUnflagged ? 'var(--text-primary)' : 'var(--text-secondary)',
                    opacity: isUnflagged ? 0.95 : 0.4,
                    cursor: 'pointer',
                    transition: 'all 0.12s ease'
                }}
                onMouseEnter={e => {
                    e.currentTarget.style.opacity = '1';
                    e.currentTarget.style.background = 'var(--btn-subtle-hover)';
                }}
                onMouseLeave={e => {
                    if (!isUnflagged) {
                        e.currentTarget.style.opacity = '0.4';
                        e.currentTarget.style.background = 'transparent';
                    }
                }}
            >
                <FlagOff size={iconSize} strokeWidth={isUnflagged ? 2.3 : 1.8} />
            </button>

            {/* Reject Flag (X) - Flag with X inside */}
            <button
                type="button"
                onClick={handleRejectClick}
                title={`${t('flags.reject') || 'Odmítnout [X]'}`}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: `${flagBtnSize}px`,
                    height: `${flagBtnSize}px`,
                    borderRadius: '4px',
                    border: isRejected ? '1px solid #ef4444' : '1px solid transparent',
                    background: isRejected ? 'rgba(239, 68, 68, 0.22)' : 'transparent',
                    color: isRejected ? '#ef4444' : 'var(--text-secondary)',
                    opacity: isRejected ? 1 : 0.55,
                    cursor: 'pointer',
                    transition: 'all 0.12s ease'
                }}
                onMouseEnter={e => {
                    if (!isRejected) {
                        e.currentTarget.style.color = '#ef4444';
                        e.currentTarget.style.opacity = '1';
                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.12)';
                    }
                }}
                onMouseLeave={e => {
                    if (!isRejected) {
                        e.currentTarget.style.color = 'var(--text-secondary)';
                        e.currentTarget.style.opacity = '0.55';
                        e.currentTarget.style.background = 'transparent';
                    }
                }}
            >
                <RejectFlagIcon
                    size={iconSize}
                    fill={isRejected ? '#ef4444' : 'none'}
                    color={isRejected ? '#ef4444' : 'currentColor'}
                    strokeWidth={isRejected ? 2.3 : 1.8}
                />
            </button>

            {/* Subtle Divider */}
            <div
                style={{
                    width: '1px',
                    height: `${isSm ? 14 : 18}px`,
                    background: 'var(--card-border)',
                    margin: '0 2px'
                }}
            />

            {/* Color Label Dots (Red 6, Yellow 7, Green 8, Blue 9) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: isSm ? '4px' : '6px' }}>
                {Object.values(COLOR_LABEL_PALETTE).map(({ id, hex, shortcut }) => {
                    const isActive = colorLabel === id;
                    const colorName = t(`colorLabels.${id}Name`) || id;
                    return (
                        <button
                            key={id}
                            type="button"
                            onClick={(e) => handleColorClick(id, e)}
                            title={`${t('colorLabels.title')}: ${colorName} [${shortcut}]`}
                            style={{
                                width: `${dotSize}px`,
                                height: `${dotSize}px`,
                                borderRadius: '50%',
                                background: hex,
                                border: 'none',
                                padding: 0,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
                                transform: isActive ? 'scale(1.15)' : 'scale(1)',
                                boxShadow: isActive
                                    ? `0 0 0 2px var(--panel-bg, #1a1a1a), 0 0 0 3.5px ${hex}, 0 2px 6px ${hex}88`
                                    : '0 1px 3px rgba(0,0,0,0.3)',
                                outline: 'none'
                            }}
                            onMouseEnter={e => {
                                if (!isActive) e.currentTarget.style.transform = 'scale(1.2)';
                            }}
                            onMouseLeave={e => {
                                if (!isActive) e.currentTarget.style.transform = 'scale(1)';
                            }}
                        >
                            {isActive && (
                                <Check
                                    size={isSm ? 9 : 11}
                                    color="#ffffff"
                                    strokeWidth={3.5}
                                    style={{ filter: 'drop-shadow(0 1px 1px rgba(0,0,0,0.5))' }}
                                />
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default CullingControls;
