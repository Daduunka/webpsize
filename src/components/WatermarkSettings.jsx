import React, { useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Type, Image as ImageIcon, Grid, CircleHelp } from 'lucide-react';
import Section from './ui/Section';
import SliderInput from './ui/SliderInput';
import Tooltip from './ui/Tooltip';

const WatermarkSettings = ({ watermark, onChange }) => {
    const { t } = useLanguage();

    // Helper to update specific watermark key
    const update = (key, value) => {
        onChange({ ...watermark, [key]: value });
    };

    const handleSelectImage = async () => {
        if (window.electron && window.electron.selectWatermarkImage) {
            const path = await window.electron.selectWatermarkImage();
            if (path) {
                update('imagePath', path);
            }
        }
    };

    const positions = [
        'top-left', 'top-center', 'top-right',
        'center-left', 'center', 'center-right',
        'bottom-left', 'bottom-center', 'bottom-right'
    ];

    return (
        <Section title={t('settings.watermark.title')} icon={ImageIcon} defaultOpen={watermark.enabled}>

            {/* Enable Toggle */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <label style={{ fontSize: '13px' }}>{t('settings.watermark.enable')}</label>
                <input
                    type="checkbox"
                    checked={watermark.enabled}
                    onChange={(e) => update('enabled', e.target.checked)}
                    style={{ accentColor: 'var(--accent-color)' }}
                />
            </div>

            {watermark.enabled && (
                <div className="watermark-controls" style={{ animation: 'fadeIn 0.3s ease' }}>

                    {/* Tabs */}
                    <div style={{
                        display: 'flex',
                        gap: '4px',
                        marginBottom: '16px',
                        background: 'var(--btn-subtle-bg, rgba(0, 0, 0, 0.05))',
                        border: '1px solid var(--card-border)',
                        padding: '3px',
                        borderRadius: '6px'
                    }}>
                        <button
                            type="button"
                            onClick={() => update('type', 'text')}
                            style={{
                                flex: 1,
                                padding: '6px',
                                border: watermark.type === 'text' ? '1px solid var(--card-border)' : '1px solid transparent',
                                background: watermark.type === 'text' ? 'var(--card-bg)' : 'transparent',
                                color: watermark.type === 'text' ? 'var(--text-primary)' : 'var(--text-secondary)',
                                borderRadius: '4px',
                                fontSize: '12px',
                                fontWeight: watermark.type === 'text' ? 600 : 400,
                                cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                boxShadow: watermark.type === 'text' ? '0 1px 3px rgba(0, 0, 0, 0.08)' : 'none',
                                transition: 'all 0.15s ease'
                            }}>
                            <Type size={14} /> {t('settings.watermark.typeText')}
                        </button>
                        <button
                            type="button"
                            onClick={() => update('type', 'image')}
                            style={{
                                flex: 1,
                                padding: '6px',
                                border: watermark.type === 'image' ? '1px solid var(--card-border)' : '1px solid transparent',
                                background: watermark.type === 'image' ? 'var(--card-bg)' : 'transparent',
                                color: watermark.type === 'image' ? 'var(--text-primary)' : 'var(--text-secondary)',
                                borderRadius: '4px',
                                fontSize: '12px',
                                fontWeight: watermark.type === 'image' ? 600 : 400,
                                cursor: 'pointer',
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
                                boxShadow: watermark.type === 'image' ? '0 1px 3px rgba(0, 0, 0, 0.08)' : 'none',
                                transition: 'all 0.15s ease'
                            }}>
                            <ImageIcon size={14} /> {t('settings.watermark.typeImage')}
                        </button>
                    </div>

                    {/* Text Settings */}
                    {watermark.type === 'text' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                            <input
                                type="text"
                                value={watermark.text}
                                onChange={(e) => update('text', e.target.value)}
                                placeholder={t('settings.watermark.textPlaceholder')}
                                style={{
                                    background: 'var(--card-bg)',
                                    border: '1px solid var(--card-border)',
                                    color: 'var(--text-primary)',
                                    padding: '8px',
                                    borderRadius: '4px',
                                    fontSize: '13px',
                                    marginBottom: '8px'
                                }}
                            />

                            <SliderInput
                                label={t('settings.watermark.fontSize')}
                                value={watermark.fontSize}
                                min={1} max={50} unit="%"
                                onChange={(val) => update('fontSize', val)}
                            />

                            <SliderInput
                                label={t('settings.watermark.opacity')}
                                value={watermark.opacity}
                                min={0} max={100} unit="%"
                                onChange={(val) => update('opacity', val)}
                            />

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0' }}>
                                <label style={{ fontSize: '12px' }}>{t('settings.watermark.color')}</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <input
                                        type="color"
                                        value={watermark.color}
                                        onChange={(e) => update('color', e.target.value)}
                                        style={{ border: 'none', background: 'transparent', width: '24px', height: '24px', cursor: 'pointer' }}
                                    />
                                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{watermark.color}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Image Settings */}
                    {watermark.type === 'image' && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
                            <button
                                onClick={handleSelectImage}
                                style={{
                                    width: '100%',
                                    padding: '8px',
                                    background: 'var(--card-bg)',
                                    border: '1px solid var(--card-border)',
                                    color: watermark.imagePath ? 'var(--text-primary)' : 'var(--text-secondary)',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    cursor: 'pointer',
                                    textAlign: 'left',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    marginBottom: '8px'
                                }}>
                                {watermark.imagePath ? watermark.imagePath.split(/[/\\]/).pop() : t('settings.watermark.selectFile')}
                            </button>

                            <SliderInput
                                label={t('settings.watermark.scale')}
                                value={watermark.imageScale || 20}
                                min={5} max={90} unit="%"
                                onChange={(val) => {
                                    onChange({
                                        ...watermark,
                                        imageScale: val,
                                        landscapeImageScale: val,
                                        portraitImageScale: val
                                    });
                                }}
                            />

                            <SliderInput
                                label={t('settings.watermark.opacity')}
                                value={watermark.opacity}
                                min={0} max={100} unit="%"
                                onChange={(val) => update('opacity', val)}
                            />
                        </div>
                    )}

                    {/* Positioning Grid */}
                    <div style={{ marginTop: '16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                            <label style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{t('settings.watermark.position')}</label>
                            <Tooltip text={t('settings.watermark.positionTooltip')} position="top">
                                <CircleHelp size={12} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)' }} onMouseEnter={(e) => e.target.style.opacity = 1} onMouseLeave={(e) => e.target.style.opacity = 0.6} />
                            </Tooltip>
                        </div>
                        <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
                            {/* Photo Canvas Frame with 3x3 Positioning Grid */}
                            <div 
                                title={t('settings.watermark.positionTooltip')}
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(3, 1fr)',
                                    gridTemplateRows: 'repeat(3, 1fr)',
                                    gap: '5px',
                                    width: '98px',
                                    height: '76px',
                                    padding: '5px',
                                    background: 'var(--canvas-bg, rgba(0, 0, 0, 0.06))',
                                    border: '1.5px solid var(--card-border, rgba(0, 0, 0, 0.15))',
                                    borderRadius: '6px',
                                    boxSizing: 'border-box',
                                    flexShrink: 0
                                }}
                            >
                                {positions.map(pos => {
                                    const isSelected = watermark.position === pos;
                                    const posKey = pos.replace(/-([a-z])/g, (_, g) => g.toUpperCase());
                                    const label = t(`settings.watermark.positions.${posKey}`) || pos;
                                    return (
                                        <button
                                            key={pos}
                                            type="button"
                                            onClick={() => update('position', pos)}
                                            title={label}
                                            aria-label={label}
                                            style={{
                                                all: 'unset',
                                                display: 'block',
                                                width: '100%',
                                                height: '100%',
                                                background: isSelected ? 'var(--accent-color)' : 'var(--card-bg)',
                                                border: isSelected 
                                                    ? '1.5px solid var(--accent-color)' 
                                                    : '1px solid var(--card-border, rgba(0, 0, 0, 0.15))',
                                                borderRadius: '3px',
                                                cursor: 'pointer',
                                                transition: 'all 0.15s ease',
                                                boxShadow: isSelected ? '0 0 8px var(--accent-glow)' : 'none',
                                                boxSizing: 'border-box'
                                            }}
                                            onMouseEnter={(e) => {
                                                if (!isSelected) {
                                                    e.currentTarget.style.borderColor = 'var(--accent-color)';
                                                    e.currentTarget.style.background = 'var(--card-hover)';
                                                }
                                            }}
                                            onMouseLeave={(e) => {
                                                if (!isSelected) {
                                                    e.currentTarget.style.borderColor = 'var(--card-border, rgba(0, 0, 0, 0.15))';
                                                    e.currentTarget.style.background = 'var(--card-bg)';
                                                }
                                            }}
                                        />
                                    );
                                })}
                            </div>

                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div style={{ flex: 1 }}>
                                        <SliderInput
                                            label={t('settings.watermark.xPadding')}
                                            value={watermark.paddingX !== undefined ? watermark.paddingX : watermark.padding} // Fallback if migrating
                                            min={0} max={500} unit="px"
                                            onChange={(val) => update('paddingX', val)}
                                        />
                                    </div>
                                    <Tooltip text={t('settings.watermark.xPaddingTooltip')} position="left">
                                        <CircleHelp size={12} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)', marginLeft: '8px', marginTop: '24px' }} onMouseEnter={(e) => e.target.style.opacity = 1} onMouseLeave={(e) => e.target.style.opacity = 0.6} />
                                    </Tooltip>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <div style={{ flex: 1 }}>
                                        <SliderInput
                                            label={t('settings.watermark.yPadding')}
                                            value={watermark.paddingY !== undefined ? watermark.paddingY : watermark.padding} // Fallback
                                            min={0} max={500} unit="px"
                                            onChange={(val) => update('paddingY', val)}
                                        />
                                    </div>
                                    <Tooltip text={t('settings.watermark.yPaddingTooltip')} position="left">
                                        <CircleHelp size={12} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)', marginLeft: '8px', marginTop: '24px' }} onMouseEnter={(e) => e.target.style.opacity = 1} onMouseLeave={(e) => e.target.style.opacity = 0.6} />
                                    </Tooltip>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            )}
        </Section>
    );
};

export default WatermarkSettings;
