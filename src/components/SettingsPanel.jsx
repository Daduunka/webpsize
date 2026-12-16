import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Sliders, Maximize, FolderOutput, Image as ImageIcon, Settings as SettingsIcon, CircleHelp, BookmarkPlus, Plus, Trash2, Check, X, RotateCcw, Layers } from 'lucide-react';
import WatermarkSettings from './WatermarkSettings';
import SliderInput from './ui/SliderInput';
import Section from './ui/Section';
import NamingSettings from './NamingSettings';
import SaveProfileModal, { areProfileSettingsIdentical, getProfileDifferences } from './profile/SaveProfileModal';
import ConfirmDeleteProfileModal from './profile/ConfirmDeleteProfileModal';
import UnsavedProfileChangesModal from './profile/UnsavedProfileChangesModal';

import Tooltip from './ui/Tooltip';

const MAIN_PRESETS = [
    {
        id: 'web',
        labelKey: 'settings.presets.web.label',
        descKey: 'settings.presets.web.desc',
        settings: {
            format: 'webp',
            formats: ['webp'],
            isMultiFormat: false,
            // Presets are quality based: leave a previously chosen 'target file size' mode
            sizeMode: 'quality',
            quality: 80,
            resize: true,
            maxSize: 2000,
            keepColorProfile: false,
            sharpeningEnabled: false,
            keepMetadata: false,
            watermark: { enabled: false },
            cropMode: 'none',
            socialPreset: null
        }
    },
    {
        id: 'jpg-for-web',
        labelKey: 'settings.presets.jpgForWeb.label',
        descKey: 'settings.presets.jpgForWeb.desc',
        settings: {
            format: 'jpeg',
            formats: ['jpeg'],
            isMultiFormat: false,
            // Presets are quality based: leave a previously chosen 'target file size' mode
            sizeMode: 'quality',
            quality: 82,
            resize: true,
            maxSize: 2000,
            keepColorProfile: false,
            sharpeningEnabled: true,
            sharpeningStrength: 12,
            keepMetadata: false,
            watermark: { enabled: false },
            cropMode: 'none',
            socialPreset: null
        }
    },
    {
        id: 'avif',
        labelKey: 'settings.presets.avif.label',
        descKey: 'settings.presets.avif.desc',
        settings: {
            format: 'avif',
            formats: ['avif'],
            isMultiFormat: false,
            // Presets are quality based: leave a previously chosen 'target file size' mode
            sizeMode: 'quality',
            quality: 75,
            resize: true,
            maxSize: 2000,
            keepColorProfile: false,
            sharpeningEnabled: false,
            keepMetadata: false,
            watermark: { enabled: false },
            cropMode: 'none',
            socialPreset: null
        }
    }
];

const MULTI_PRESET = {
    id: 'web-multi',
    labelKey: 'settings.presets.webMulti.label',
    descKey: 'settings.presets.webMulti.desc',
    settings: {
        format: 'webp',
        formats: ['webp', 'jpeg', 'avif'],
        isMultiFormat: true,
        // Presets are quality based: leave a previously chosen 'target file size' mode
        sizeMode: 'quality',
        formatQualities: {
            webp: 80,
            jpeg: 82,
            avif: 75,
            png: 100
        },
        quality: 80,
        resize: true,
        maxSize: 2000,
        keepColorProfile: false,
        sharpeningEnabled: false,
        keepMetadata: false,
        watermark: { enabled: false },
        cropMode: 'none',
        socialPreset: null
    }
};

const SettingsPanel = ({
    settings,
    onSettingsChange,
    activeFile,
    previewData,
    sourceFolderCount = 1,
    hasFolderBatch = false,
    customProfiles = [],
    onApplyProfile,
    onCreateProfile,
    onUpdateProfile,
    onDeleteProfile,
    onDuplicateProfile
}) => {
    const { t, language } = useLanguage();
    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
    const [profilePendingDelete, setProfilePendingDelete] = useState(null);
    const [pendingSwitchAction, setPendingSwitchAction] = useState(null);

    const activeCustomProfile = customProfiles.find(p => p.id === settings.presetId);
    const profileDifferences = activeCustomProfile ? getProfileDifferences(activeCustomProfile.settings, settings, t) : [];
    const hasUnsavedChanges = profileDifferences.length > 0;

    const handleSafeSwitch = (action) => {
        if (hasUnsavedChanges) {
            setPendingSwitchAction(() => action);
        } else {
            action();
        }
    };

    const maxAllowedSize = settings.maxAllowedSize || 4000;

    // Auto-clamp maxSize if it exceeds allowed limit
    React.useEffect(() => {
        if (!settings.socialPreset && settings.resize && settings.maxSize > maxAllowedSize) {
            handleChange('maxSize', maxAllowedSize);
        }
    }, [maxAllowedSize, settings.resize, settings.maxSize, settings.socialPreset]);

    // Helper to keep custom profile active during adjustments
    const getTargetPresetId = (prev) => {
        const isCustomProfile = customProfiles.some(p => p.id === prev.presetId);
        if (isCustomProfile) return prev.presetId;
        return 'custom';
    };

    const handleChange = (key, value) => {
        onSettingsChange(prev => {
            const next = { ...prev, [key]: value };
            const targetPresetId = getTargetPresetId(prev);
            return {
                ...next,
                presetId: targetPresetId
            };
        });
    };

    const handleWatermarkChange = (newWatermark) => {
        onSettingsChange(prev => ({
            ...prev,
            watermark: newWatermark,
            presetId: getTargetPresetId(prev)
        }));
    };

    const updateWatermark = (key, value) => {
        onSettingsChange(prev => ({
            ...prev,
            watermark: { ...prev.watermark, [key]: value },
            presetId: getTargetPresetId(prev)
        }));
    };

    const activeFormats = Array.isArray(settings.formats) && settings.formats.length > 0
        ? settings.formats
        : [settings.format || 'webp'];

    const handleToggleMultiFormat = (enableMulti) => {
        onSettingsChange(prev => {
            const targetPresetId = getTargetPresetId(prev);
            if (enableMulti) {
                const currentFmt = prev.format || 'webp';
                const formats = prev.formats && prev.formats.length > 0 ? prev.formats : [currentFmt];
                return {
                    ...prev,
                    isMultiFormat: true,
                    formats,
                    format: formats[0] || currentFmt,
                    presetId: targetPresetId
                };
            } else {
                const fallbackFmt = prev.format || (prev.formats && prev.formats[0]) || 'webp';
                return {
                    ...prev,
                    isMultiFormat: false,
                    formats: [fallbackFmt],
                    format: fallbackFmt,
                    presetId: targetPresetId
                };
            }
        });
    };

    const handleFormatClick = (fmt) => {
        onSettingsChange(prev => {
            const targetPresetId = getTargetPresetId(prev);
            const currentFormats = Array.isArray(prev.formats) && prev.formats.length > 0
                ? prev.formats
                : [prev.format || 'webp'];

            if (!prev.isMultiFormat) {
                // Single format mode: switch directly
                const formatQuality = prev.formatQualities?.[fmt] || (fmt === 'avif' ? 75 : fmt === 'jpeg' ? 82 : 80);
                return {
                    ...prev,
                    format: fmt,
                    formats: [fmt],
                    quality: formatQuality,
                    presetId: targetPresetId
                };
            } else {
                // Multi format mode: toggle selection
                let nextFormats;
                if (currentFormats.includes(fmt)) {
                    if (currentFormats.length > 1) {
                        nextFormats = currentFormats.filter(f => f !== fmt);
                    } else {
                        // At least one format must remain selected
                        nextFormats = currentFormats;
                    }
                } else {
                    nextFormats = [...currentFormats, fmt];
                }
                const activeFmt = nextFormats.includes(prev.format) ? prev.format : nextFormats[0];
                return {
                    ...prev,
                    formats: nextFormats,
                    format: activeFmt,
                    presetId: targetPresetId
                };
            }
        });
    };

    const handleFormatQualityChange = (fmt, val) => {
        onSettingsChange(prev => {
            const nextQualities = {
                ...(prev.formatQualities || {}),
                [fmt]: val
            };
            return {
                ...prev,
                format: fmt,
                quality: val,
                formatQualities: nextQualities,
                presetId: getTargetPresetId(prev)
            };
        });
    };

    const handleSelectPreviewFormat = (fmt) => {
        onSettingsChange(prev => {
            const currentQ = prev.formatQualities?.[fmt] || (fmt === 'avif' ? 75 : fmt === 'jpeg' ? 82 : 80);
            return {
                ...prev,
                format: fmt,
                quality: currentQ,
                presetId: getTargetPresetId(prev)
            };
        });
    };

    const applyPreset = (preset) => {
        onSettingsChange(prev => {
            const newSettings = { ...prev, ...preset.settings };
            if (preset.settings.watermark) {
                newSettings.watermark = {
                    ...prev.watermark,
                    ...preset.settings.watermark
                };
            }
            if (preset.settings.formatQualities) {
                newSettings.formatQualities = {
                    ...prev.formatQualities,
                    ...preset.settings.formatQualities
                };
            }
            if (preset.settings.formats) {
                newSettings.formats = [...preset.settings.formats];
            } else if (preset.settings.format) {
                newSettings.formats = [preset.settings.format];
            }
            newSettings.presetId = preset.id;
            newSettings.socialPreset = null;
            newSettings.cropMode = 'none';
            return newSettings;
        });
    };

    // Style helper for preset buttons
    const getPresetStyle = (id) => {
        const isActive = settings.presetId === id;
        return {
            padding: '6px 12px',
            borderRadius: '16px',
            border: isActive ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
            background: isActive ? 'var(--accent-color)' : 'rgba(255,255,255,0.05)',
            color: isActive ? 'white' : 'var(--text-secondary)',
            fontSize: '11px',
            cursor: 'pointer',
            transition: 'all 0.2s',
            fontWeight: 500
        };
    };

    const getEstimatedSize = () => {
        // Check if preview data matches current format
        let usePreview = false;
        if (previewData && previewData.size && previewData.url) {
            const mime = previewData.url.split(';')[0].split(':')[1];
            if (settings.format === 'webp' && mime === 'image/webp') usePreview = true;
            else if ((settings.format === 'jpeg' || settings.format === 'jpg') && mime === 'image/jpeg') usePreview = true;
            else if (settings.format === 'png' && mime === 'image/png') usePreview = true;
            else if (settings.format === 'avif' && mime === 'image/avif') usePreview = true;
        }

        // Use actual preview size if available and valid (much more accurate)
        if (usePreview) {
            const bytes = previewData.size;
            const kb = Math.round(bytes / 1024);

            if (kb > 1000) {
                return `${(kb / 1024).toFixed(1)} MB`;
            }
            return `${kb} KB`;
        }

        // Fallback Heuristic
        // Base logic: 
        // 12MP photo (4000x3000) at 80% WebP ~ 1.5MB - 2MB depending on content? No, WebP is efficient.
        // Let's use a simpler heuristic: Pixel Count * BytesPerPixel * CompressionFactor
        // Raw RGB is 3 bytes/pixel.
        // WebP at 80% is roughly 10-15% of raw size? Or even less?
        // Let's use empirical: quality 80 -> ~0.15 bytes/pixel. quality 60 -> ~0.08 bpp. 
        // Curve: q/100 * q/100 * constant?

        let width = 0;
        let height = 0;

        if (activeFile && activeFile.width && activeFile.height) {
            width = activeFile.width;
            height = activeFile.height;
        } else {
            // Default reference: 12MP
            width = 4000;
            height = 3000;
        }

        // Apply resize if enabled
        if (settings.resize && settings.maxSize) {
            const aspect = width / height;
            if (width > height) {
                if (width > settings.maxSize) {
                    width = settings.maxSize;
                    height = width / aspect;
                }
            } else {
                if (height > settings.maxSize) {
                    height = settings.maxSize;
                    width = height * aspect;
                }
            }
        }

        const pixels = width * height;
        // Heuristic: 
        // q=100 => ~0.8 bpp ?
        // q=80  => ~0.15 bpp
        // q=50  => ~0.06 bpp
        // This is extremely rough but serves as an indicator.

        const q = settings.quality;
        let bpp = 0.06 + (Math.pow(q / 100, 2.2) * 0.45);

        if (settings.format === 'jpeg' || settings.format === 'jpg') {
            bpp *= 2.65;
        } else if (settings.format === 'png') {
            bpp *= 3.8;
        } else if (settings.format === 'avif') {
            bpp *= 0.85;
        }

        const bytes = pixels * bpp;
        const kb = Math.round(bytes / 1024);

        if (kb > 1000) {
            return `~${(kb / 1024).toFixed(1)} MB`;
        }
        return `~${kb} KB`;
    };

    return (
        <div className="glass-panel" style={{
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 'var(--radius-lg)',
            // height: 'auto' is default
        }}>
            <div style={{ padding: '20px', paddingBottom: '0' }}>
                <h3 style={{ fontSize: '14px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sliders size={16} className="text-accent" /> {t('settings.title')}
                </h3>
            </div>

            <div style={{ padding: '0 20px 20px 20px' }}>

                {/* Presets Chips */}
                {/* Presets Header */}
                <div style={{ marginBottom: '8px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{t('settings.presets.label')}</label>
                </div>

                {/* Presets Chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                    {MAIN_PRESETS.map(preset => (
                        <button
                            key={preset.id}
                            onClick={() => handleSafeSwitch(() => applyPreset(preset))}
                            style={{
                                ...getPresetStyle(preset.id),
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}
                            onMouseEnter={(e) => {
                                if (settings.presetId !== preset.id) {
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                                    e.currentTarget.style.color = 'var(--text-primary)';
                                }
                            }}
                            onMouseLeave={(e) => {
                                if (settings.presetId !== preset.id) {
                                    e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                    e.currentTarget.style.color = 'var(--text-secondary)';
                                }
                            }}
                        >
                            {t(preset.labelKey)}
                            {preset.descKey && (
                                <div onClick={(e) => e.stopPropagation()}>
                                    <Tooltip text={<span style={{ whiteSpace: 'pre-line' }}>{t(preset.descKey)}</span>}>
                                        <CircleHelp size={12} style={{ opacity: 0.6, cursor: 'help' }} />
                                    </Tooltip>
                                </div>
                            )}
                        </button>
                    ))}

                    {/* Multi-Format Export Preset */}
                    <button
                        onClick={() => handleSafeSwitch(() => applyPreset(MULTI_PRESET))}
                        style={{
                            ...getPresetStyle(MULTI_PRESET.id),
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}
                        onMouseEnter={(e) => {
                            if (settings.presetId !== MULTI_PRESET.id) {
                                e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
                                e.currentTarget.style.color = 'var(--text-primary)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (settings.presetId !== MULTI_PRESET.id) {
                                e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                e.currentTarget.style.color = 'var(--text-secondary)';
                            }
                        }}
                    >
                        {t(MULTI_PRESET.labelKey)}
                        {MULTI_PRESET.descKey && (
                            <div onClick={(e) => e.stopPropagation()}>
                                <Tooltip text={<span style={{ whiteSpace: 'pre-line' }}>{t(MULTI_PRESET.descKey)}</span>}>
                                    <CircleHelp size={12} style={{ opacity: 0.6, cursor: 'help' }} />
                                </Tooltip>
                            </div>
                        )}
                    </button>

                    {/* Custom Button */}
                    <button
                        style={{
                            ...getPresetStyle('custom'),
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px'
                        }}
                        onClick={() => {
                            handleSafeSwitch(() => {
                                onSettingsChange(prev => ({
                                    ...prev,
                                    presetId: 'custom',
                                    cropMode: 'none',
                                    socialPreset: null
                                }));
                            });
                        }}
                    >
                        {t('settings.presets.custom.label')}
                        <div onClick={(e) => e.stopPropagation()}>
                            <Tooltip text={<span style={{ whiteSpace: 'pre-line' }}>{t('settings.presets.custom.desc')}</span>}>
                                <CircleHelp size={12} style={{ opacity: 0.6, cursor: 'help' }} />
                            </Tooltip>
                        </div>
                    </button>

                    {/* Custom Profiles Chips (Phase 4) */}
                    {customProfiles.map(p => {
                        const isActive = settings.presetId === p.id;
                        return (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                    if (settings.presetId === p.id) return;
                                    handleSafeSwitch(() => (onApplyProfile ? onApplyProfile(p) : applyPreset(p)));
                                }}
                                style={{
                                    ...getPresetStyle(p.id),
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    borderRadius: '16px'
                                }}
                            >
                                <BookmarkPlus size={11} className={isActive ? 'text-white' : 'text-accent'} />
                                <span>{p.name}</span>
                            </button>
                        );
                    })}

                    {/* + Save as Profile Chip */}
                    <button
                        type="button"
                        onClick={() => setIsSaveModalOpen(true)}
                        title={t('profiles.saveAsNew') || 'Uložit současné nastavení jako nový profil'}
                        style={{
                            padding: '6px 11px',
                            borderRadius: '16px',
                            border: '1px dashed var(--card-border)',
                            background: 'rgba(255, 255, 255, 0.03)',
                            color: 'var(--text-secondary)',
                            fontSize: '11px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            transition: 'all 0.15s ease'
                        }}
                    >
                        <Plus size={12} className="text-accent" />
                        <span>{t('profiles.saveAsNew') || 'Uložit profil…'}</span>
                    </button>
                </div>

                {/* Active Custom Profile Actions Strip (rendered cleanly BELOW the chip list) */}
                {activeCustomProfile && (
                    <div style={{
                        marginTop: '-12px',
                        marginBottom: '18px',
                        padding: '9px 12px',
                        background: 'rgba(56, 189, 248, 0.08)',
                        border: '1px solid rgba(56, 189, 248, 0.22)',
                        borderRadius: '10px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '8px 10px',
                        animation: 'fadeIn 0.2s ease-out'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '7px', minWidth: 0, overflow: 'hidden', flex: '1 1 150px' }}>
                            <BookmarkPlus size={14} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
                            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', flexShrink: 0 }}>
                                {t('profiles.selected') || 'Aktivní profil'}:
                            </span>
                            <strong style={{ fontSize: '12px', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {activeCustomProfile.name}
                            </strong>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                            <button
                                type="button"
                                onClick={() => onUpdateProfile && onUpdateProfile(activeCustomProfile.id)}
                                title={t('profiles.saveChanges') || 'Uložit aktuální změny nastavení do tohoto profilu'}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '4px 9px',
                                    borderRadius: '6px',
                                    background: 'rgba(56, 189, 248, 0.18)',
                                    border: '1px solid rgba(56, 189, 248, 0.4)',
                                    color: '#38bdf8',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    cursor: 'pointer'
                                }}
                            >
                                <Check size={12} strokeWidth={2.5} />
                                <span>{t('profiles.saveChanges') || 'Uložit změny'}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setProfilePendingDelete(activeCustomProfile)}
                                title={t('profiles.delete') || 'Smazat tento profil'}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '4px 8px',
                                    borderRadius: '6px',
                                    background: 'rgba(239, 68, 68, 0.12)',
                                    border: '1px solid rgba(239, 68, 68, 0.3)',
                                    color: '#f87171',
                                    fontSize: '11px',
                                    fontWeight: 500,
                                    cursor: 'pointer'
                                }}
                            >
                                <Trash2 size={12} />
                                <span>{t('common.delete') || 'Smazat'}</span>
                            </button>
                        </div>
                    </div>
                )}

                {/* Format Selection */}
                <div style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                                {t('settings.format.label') || 'Výstupní formát'}
                            </label>
                            <Tooltip text={t('settings.format.tooltip')}>
                                <CircleHelp size={14} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)' }} />
                            </Tooltip>
                        </div>

                        {/* Multi-Format Toggle */}
                        <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer', fontSize: '11px', color: 'var(--text-secondary)' }}>
                            <input
                                type="checkbox"
                                checked={Boolean(settings.isMultiFormat)}
                                onChange={(e) => handleToggleMultiFormat(e.target.checked)}
                                style={{ accentColor: 'var(--accent-color)', cursor: 'pointer', width: '14px', height: '14px' }}
                            />
                            <span style={{ fontWeight: settings.isMultiFormat ? 600 : 400, color: settings.isMultiFormat ? 'var(--accent-color)' : 'var(--text-secondary)' }}>
                                {t('settings.format.multiFormatToggle') || 'Více formátů současně'}
                            </span>
                        </label>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', background: 'rgba(0,0,0,0.2)', padding: '4px', borderRadius: '8px' }}>
                        {['webp', 'jpeg', 'avif', 'png'].map(fmt => {
                            const isSelected = activeFormats.includes(fmt);
                            return (
                                <button
                                    key={fmt}
                                    onClick={() => handleFormatClick(fmt)}
                                    onMouseEnter={(e) => {
                                        if (!isSelected) {
                                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                                            e.currentTarget.style.color = 'var(--text-primary)';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!isSelected) {
                                            e.currentTarget.style.background = 'transparent';
                                            e.currentTarget.style.color = 'var(--text-secondary)';
                                        }
                                    }}
                                    style={{
                                        flex: 1,
                                        padding: '8px 4px',
                                        borderRadius: '6px',
                                        border: isSelected ? '1px solid var(--accent-color)' : '1px solid transparent',
                                        background: isSelected ? 'rgba(58, 134, 255, 0.14)' : 'transparent',
                                        color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                                        fontSize: '11px',
                                        fontWeight: isSelected ? 600 : 400,
                                        cursor: 'pointer',
                                        boxShadow: isSelected ? '0 1px 3px rgba(0,0,0,0.2)' : 'none',
                                        transition: 'all 0.15s ease',
                                        whiteSpace: 'nowrap',
                                        position: 'relative'
                                    }}
                                >
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '3px' }}>
                                        {settings.isMultiFormat && (
                                            isSelected ? <Check size={11} style={{ color: 'var(--accent-color)' }} /> : <span style={{ opacity: 0.5 }}>+</span>
                                        )}
                                        {fmt === 'webp' ? 'WebP' :
                                         fmt === 'jpeg' ? 'JPG' :
                                         fmt === 'avif' ? 'AVIF' : 'PNG'}
                                    </span>
                                    {fmt === 'avif' && (
                                        <span style={{ display: 'block', fontSize: '9px', color: isSelected ? 'var(--accent-color)' : 'var(--text-secondary)', fontWeight: 400 }}>
                                            −50%
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    {settings.isMultiFormat && activeFormats.length > 1 && (
                        <div style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '3px',
                            fontSize: '11px',
                            color: 'var(--accent-color)',
                            marginTop: '6px',
                            background: 'rgba(58, 134, 255, 0.08)',
                            padding: '6px 10px',
                            borderRadius: '6px',
                            border: '1px solid rgba(58, 134, 255, 0.2)'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600 }}>
                                <Layers size={13} style={{ flexShrink: 0 }} />
                                <span>
                                    {t(
                                        activeFormats.length >= 2 && activeFormats.length <= 4
                                            ? 'settings.format.multiSummaryFew'
                                            : 'settings.format.multiSummary',
                                        {
                                            count: activeFormats.length,
                                            formats: activeFormats.map(f => f === 'jpeg' ? 'JPG' : f.toUpperCase()).join(' + ')
                                        }
                                    ) || `Z každé fotografie bude vytvořeno ${activeFormats.length} souborů (${activeFormats.map(f => f === 'jpeg' ? 'JPG' : f.toUpperCase()).join(' + ')})`}
                                </span>
                            </div>
                            <span style={{ fontSize: '10.5px', color: 'var(--text-secondary)', paddingLeft: '19px', lineHeight: 1.35 }}>
                                {t('settings.format.multiSummaryDesc') || 'Každý snímek se vyexportuje do všech vybraných formátů současně se sdíleným nastavením.'}
                            </span>
                        </div>
                    )}

                    {activeFormats.includes('avif') && (
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: 1.4 }}>
                            {t('settings.avifHint') || 'AVIF: nejlepší komprese, pomalejší encoding (doporučeno 70–80 %)'}
                        </div>
                    )}
                </div>


                {/* Quality / Size Mode Section */}
                <Section title={t('settings.sizeMode.title') || 'Kvalita a velikost'} icon={Sliders} defaultOpen={true}>
                    {/* Size Mode Segmented Switch */}
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '4px',
                        background: 'rgba(0, 0, 0, 0.25)',
                        padding: '3px',
                        borderRadius: '8px',
                        marginBottom: '14px',
                        border: '1px solid var(--card-border)'
                    }}>
                        <button
                            type="button"
                            onClick={() => handleChange('sizeMode', 'quality')}
                            style={{
                                background: (!settings.sizeMode || settings.sizeMode === 'quality') ? 'var(--accent-color)' : 'transparent',
                                color: (!settings.sizeMode || settings.sizeMode === 'quality') ? '#fff' : 'var(--text-secondary)',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '6px 8px',
                                fontSize: '11px',
                                fontWeight: (!settings.sizeMode || settings.sizeMode === 'quality') ? 600 : 500,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            {t('settings.sizeMode.qualityMode') || 'Kvalita v procentech'}
                        </button>
                        <button
                            type="button"
                            onClick={() => handleChange('sizeMode', 'targetSize')}
                            style={{
                                background: settings.sizeMode === 'targetSize' ? 'var(--accent-color)' : 'transparent',
                                color: settings.sizeMode === 'targetSize' ? '#fff' : 'var(--text-secondary)',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '6px 8px',
                                fontSize: '11px',
                                fontWeight: settings.sizeMode === 'targetSize' ? 600 : 500,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            {t('settings.sizeMode.targetSizeMode') || 'Cílová velikost souboru'}
                        </button>
                    </div>

                    {(!settings.sizeMode || settings.sizeMode === 'quality') ? (
                        !settings.isMultiFormat ? (
                            <>
                                {settings.format === 'png' ? (
                                    <div style={{
                                        background: 'rgba(58, 134, 255, 0.08)',
                                        border: '1px solid rgba(58, 134, 255, 0.25)',
                                        borderRadius: '8px',
                                        padding: '10px 12px',
                                        fontSize: '11.5px',
                                        color: 'var(--text-primary)',
                                        marginBottom: '12px'
                                    }}>
                                        💎 <strong>PNG:</strong> {t('settings.quality.pngLosslessNotice') || 'Bezztrátový formát (komprese úroveň 9 bez degradace pixelů).'}
                                    </div>
                                ) : (
                                    <SliderInput
                                        label={settings.format === 'webp' ? t('settings.quality.labelWebP') :
                                               settings.format === 'avif' ? (t('settings.quality.labelAvif') || 'Kvalita AVIF') :
                                               t('settings.quality.labelJpg')}
                                        value={settings.quality}
                                        min={10}
                                        max={100}
                                        unit="%"
                                        onChange={(val) => handleChange('quality', val)}
                                        tooltip={settings.format === 'webp'
                                            ? t('settings.quality.tooltipWebP')
                                            : settings.format === 'avif'
                                            ? (t('settings.quality.tooltipAvif') || 'AVIF kvalita 10–100. Doporučeno 70–80 pro výborný poměr kvalita/velikost.')
                                            : t('settings.quality.tooltipJpg')
                                        }
                                    />
                                )}
                                <div style={{
                                    fontSize: '11px',
                                    color: 'var(--text-secondary)',
                                    textAlign: 'right',
                                    marginTop: '-10px',
                                    marginBottom: '10px',
                                    paddingRight: '4px'
                                }}>
                                    {t('settings.quality.estimatedSize')} <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{getEstimatedSize()}</span>
                                </div>
                            </>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
                                {activeFormats.map(fmt => {
                                    const isCurrentPreview = (settings.format || activeFormats[0]) === fmt;
                                    if (fmt === 'png') {
                                        return (
                                            <div
                                                key="png"
                                                onClick={() => handleSelectPreviewFormat('png')}
                                                style={{
                                                    background: isCurrentPreview ? 'rgba(58, 134, 255, 0.12)' : 'rgba(255, 255, 255, 0.02)',
                                                    border: isCurrentPreview ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                                                    borderRadius: '8px',
                                                    padding: '8px 12px',
                                                    fontSize: '11px',
                                                    color: 'var(--text-primary)',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'space-between',
                                                    transition: 'all 0.15s ease'
                                                }}
                                            >
                                                <span>💎 <strong>PNG:</strong> {t('settings.quality.pngLosslessNotice') || 'Bezztrátový formát (úroveň 9).'}</span>
                                                <span style={{
                                                    fontSize: '9.5px',
                                                    fontWeight: 600,
                                                    color: isCurrentPreview ? 'var(--accent-color)' : 'var(--text-secondary)',
                                                    background: isCurrentPreview ? 'rgba(58, 134, 255, 0.18)' : 'rgba(255, 255, 255, 0.06)',
                                                    padding: '2px 8px',
                                                    borderRadius: '10px'
                                                }}>
                                                    {isCurrentPreview
                                                        ? (t('settings.format.previewBadgeActive') || '● Náhled')
                                                        : (t('settings.format.previewBadgeShow') || 'Zobrazit náhled')}
                                                </span>
                                            </div>
                                        );
                                    }
                                    const val = (settings.formatQualities && settings.formatQualities[fmt] !== undefined)
                                        ? settings.formatQualities[fmt]
                                        : (fmt === 'avif' ? 75 : fmt === 'jpeg' ? 82 : 80);
                                    const label = fmt === 'webp' ? t('settings.quality.labelWebP') :
                                                  fmt === 'avif' ? (t('settings.quality.labelAvif') || 'Kvalita AVIF') :
                                                  t('settings.quality.labelJpg');
                                    const tooltip = fmt === 'webp' ? t('settings.quality.tooltipWebP') :
                                                    fmt === 'avif' ? (t('settings.quality.tooltipAvif') || 'AVIF kvalita 10–100. Doporučeno 70–80.') :
                                                    t('settings.quality.tooltipJpg');
                                    return (
                                        <div
                                            key={fmt}
                                            onClick={() => { if (!isCurrentPreview) handleSelectPreviewFormat(fmt); }}
                                            style={{
                                                background: isCurrentPreview ? 'rgba(58, 134, 255, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                                                border: isCurrentPreview ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                                                borderRadius: '8px',
                                                padding: '8px 10px 4px 10px',
                                                cursor: isCurrentPreview ? 'default' : 'pointer',
                                                transition: 'all 0.15s ease'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' }}>
                                                <span style={{ fontSize: '11px', fontWeight: 600, color: isCurrentPreview ? 'var(--accent-color)' : 'var(--text-secondary)' }}>
                                                    {fmt === 'jpeg' ? 'JPG' : fmt.toUpperCase()}
                                                </span>
                                                <span style={{
                                                    fontSize: '9.5px',
                                                    fontWeight: 600,
                                                    color: isCurrentPreview ? 'var(--accent-color)' : 'var(--text-secondary)',
                                                    background: isCurrentPreview ? 'rgba(58, 134, 255, 0.18)' : 'rgba(255, 255, 255, 0.06)',
                                                    padding: '2px 7px',
                                                    borderRadius: '10px'
                                                }}>
                                                    {isCurrentPreview
                                                        ? (t('settings.format.previewStatusActive') || '● Zobrazuje se v náhledu')
                                                        : (t('settings.format.previewStatusShow') || 'Kliknutím zobrazit náhled')}
                                                </span>
                                            </div>
                                            <SliderInput
                                                label={label}
                                                value={val}
                                                min={10}
                                                max={100}
                                                unit="%"
                                                onChange={(newVal) => handleFormatQualityChange(fmt, newVal)}
                                                tooltip={tooltip}
                                            />
                                        </div>
                                    );
                                })}
                                <div style={{
                                    fontSize: '11px',
                                    color: 'var(--text-secondary)',
                                    textAlign: 'right',
                                    marginTop: '-2px',
                                    paddingRight: '4px'
                                }}>
                                    {t('settings.quality.estimatedSize')} ({settings.format === 'jpeg' ? 'JPG' : settings.format.toUpperCase()}): <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{getEstimatedSize()}</span>
                                </div>
                            </div>
                        )
                    ) : (
                        <div style={{ marginBottom: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                                <label style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                                    {t('settings.sizeMode.targetSizeLabel') || 'Cílová velikost souboru'}
                                </label>
                                <Tooltip text={t('settings.sizeMode.targetSizeTooltip')} position="top">
                                    <CircleHelp size={14} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)' }} />
                                </Tooltip>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                                <input
                                    type="number"
                                    min={1}
                                    max={50000}
                                    step={1}
                                    value={settings.targetFileSizeKB || 150}
                                    onChange={(e) => {
                                        const raw = e.target.value;
                                        const val = raw === '' ? 1 : Math.max(1, Math.min(50000, Number(raw) || 1));
                                        handleChange('targetFileSizeKB', val);
                                    }}
                                    style={{
                                        flex: 1,
                                        background: 'rgba(255, 255, 255, 0.05)',
                                        border: '1px solid var(--card-border)',
                                        borderRadius: '8px',
                                        padding: '8px 12px',
                                        color: 'var(--text-primary)',
                                        fontSize: '13px',
                                        fontWeight: 600,
                                        outline: 'none'
                                    }}
                                />
                                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', paddingRight: '4px' }}>
                                    KB
                                </span>
                            </div>

                            {/* Quick Presets Chips */}
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                                {[
                                    { kb: 50, label: '50 KB' },
                                    { kb: 100, label: '100 KB' },
                                    { kb: 150, label: '150 KB' },
                                    { kb: 300, label: '300 KB' },
                                    { kb: 500, label: '500 KB' },
                                    { kb: 1024, label: '1 MB' }
                                ].map(chip => {
                                    const active = (settings.targetFileSizeKB || 150) === chip.kb;
                                    return (
                                        <button
                                            key={chip.kb}
                                            type="button"
                                            onClick={() => handleChange('targetFileSizeKB', chip.kb)}
                                            style={{
                                                background: active ? 'rgba(var(--accent-rgb, 0, 180, 160), 0.2)' : 'rgba(255, 255, 255, 0.04)',
                                                border: `1px solid ${active ? 'var(--accent-color)' : 'var(--card-border)'}`,
                                                color: active ? 'var(--accent-color)' : 'var(--text-secondary)',
                                                borderRadius: '6px',
                                                padding: '4px 8px',
                                                fontSize: '10px',
                                                fontWeight: active ? 600 : 500,
                                                cursor: 'pointer',
                                                transition: 'all 0.15s ease'
                                            }}
                                        >
                                            {chip.label}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Live preview feedback */}
                            {previewData && (
                                previewData.targetSizeMet === false ? (
                                    <div style={{
                                        background: 'rgba(234, 179, 8, 0.12)',
                                        border: '1px solid rgba(234, 179, 8, 0.35)',
                                        borderRadius: '6px',
                                        padding: '7px 10px',
                                        fontSize: '11px',
                                        color: '#eab308',
                                        display: 'flex',
                                        gap: '6px',
                                        alignItems: 'flex-start',
                                        marginBottom: '10px'
                                    }}>
                                        <span style={{ fontSize: '13px', lineHeight: 1.2 }}>⚠️</span>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                                            <div style={{ fontWeight: 600 }}>
                                                {t('settings.sizeMode.targetExceededNotice')} (~{(previewData.size / 1024).toFixed(0)} KB)
                                            </div>
                                            <div style={{ fontSize: '10.5px', color: 'rgba(234, 179, 8, 0.9)', lineHeight: '1.4' }}>
                                                {t('settings.sizeMode.targetExceededTip')}
                                            </div>
                                        </div>
                                    </div>
                                ) : previewData.finalQuality ? (
                                    <div style={{
                                        fontSize: '11px',
                                        color: 'var(--text-secondary)',
                                        textAlign: 'right',
                                        marginTop: '-4px',
                                        marginBottom: '10px',
                                        paddingRight: '4px'
                                    }}>
                                        {t('settings.sizeMode.foundQuality')}: <span style={{ color: 'var(--accent-color)', fontWeight: 600 }}>{previewData.finalQuality}%</span> (~{(previewData.size / 1024).toFixed(0)} KB)
                                    </div>
                                ) : null
                            )}

                            {/* PNG Warning */}
                            {activeFormats.includes('png') && (
                                <div style={{
                                    background: 'rgba(234, 179, 8, 0.12)',
                                    border: '1px solid rgba(234, 179, 8, 0.35)',
                                    borderRadius: '6px',
                                    padding: '7px 10px',
                                    fontSize: '11px',
                                    color: '#eab308',
                                    display: 'flex',
                                    gap: '6px',
                                    alignItems: 'flex-start',
                                    marginBottom: '10px'
                                }}>
                                    <span>ℹ️</span>
                                    <div>{t('settings.sizeMode.targetSizeWarningPng')}</div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Sharpening – applies to all formats after resize */}
                    <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '12px', marginTop: '4px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <label style={{ fontSize: '13px', flex: 1, cursor: 'pointer' }}
                                   onClick={() => handleChange('sharpeningEnabled', !settings.sharpeningEnabled)}>
                                {t('settings.sharpening.title')}
                            </label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <Tooltip text={t('settings.sharpening.tooltip')} position="top">
                                    <CircleHelp size={14} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)' }} />
                                </Tooltip>
                                <input
                                    type="checkbox"
                                    checked={!!settings.sharpeningEnabled}
                                    onChange={e => handleChange('sharpeningEnabled', e.target.checked)}
                                    style={{ accentColor: 'var(--accent-color)' }}
                                />
                            </div>
                        </div>
                        {settings.sharpeningEnabled && (
                            <SliderInput
                                label={t('settings.sharpening.strength')}
                                value={settings.sharpeningStrength || 15}
                                min={1}
                                max={30}
                                unit=""
                                onChange={(val) => handleChange('sharpeningStrength', val)}
                                tooltip={t('settings.sharpening.strengthTooltip')}
                            />
                        )}
                    </div>
                </Section>

                {/* Resize Section ('Změna rozlišení') */}
                <Section title={t('settings.resize.title')} icon={Maximize} defaultOpen={settings.resize}>
                    {settings.socialPreset ? (
                        <div style={{
                            background: 'rgba(56, 189, 248, 0.08)',
                            border: '1px solid rgba(56, 189, 248, 0.25)',
                            borderRadius: '8px',
                            padding: '10px 12px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px',
                            marginBottom: '4px'
                        }}>
                            <div style={{ fontSize: '12px', fontWeight: 600, color: '#38bdf8' }}>
                                {settings.socialPreset.name || 'Sociální sítě'} • {settings.socialPreset.width} × {settings.socialPreset.height} px
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                                {t('settings.presets.socialMedia.cropNotice') || 'Ořez plátna: upravte tažením myši a lupou v náhledu.'}
                            </div>
                        </div>
                    ) : (
                        <>
                            <div style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <label style={{ fontSize: '13px', flex: 1 }}>{t('settings.resize.enable')}</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Tooltip text={t('settings.resize.tooltip')}>
                                        <CircleHelp size={14} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)' }} onMouseEnter={(e) => e.target.style.opacity = 1} onMouseLeave={(e) => e.target.style.opacity = 0.6} />
                                    </Tooltip>
                                    <input
                                        type="checkbox"
                                        checked={settings.resize}
                                        onChange={(e) => handleChange('resize', e.target.checked)}
                                        style={{ accentColor: 'var(--accent-color)' }}
                                    />
                                </div>
                            </div>

                            {settings.resize && (
                                <div style={{ animation: 'fadeIn 0.3s ease' }}>
                                    <SliderInput
                                        label={t('settings.resize.maxSize')}
                                        value={settings.maxSize}
                                        min={100}
                                        max={maxAllowedSize}
                                        step={10}
                                        unit="px"
                                        onChange={(val) => handleChange('maxSize', Math.min(val, maxAllowedSize))}
                                        tooltip={t('settings.resize.maxSizeTooltip')}
                                    />
                                    {((settings.limitToSmallest && maxAllowedSize < 6000) || (!settings.limitToSmallest && activeFile && Math.max(activeFile.width || 0, activeFile.height || 0) < settings.maxSize)) && (
                                        <div style={{
                                            fontSize: '11px',
                                            color: 'var(--warning-color, #e67e22)',
                                            marginTop: '6px',
                                            textAlign: 'right',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'flex-end',
                                            gap: '6px'
                                        }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                                {settings.limitToSmallest
                                                    ? `${t('settings.resize.limitInfo')} (${maxAllowedSize}px)`
                                                    : t('settings.advanced.dontUpscale')
                                                }
                                            </span>
                                            <Tooltip text={t('settings.resize.limitInfoTooltip') || t('settings.advanced.dontUpscaleTooltip')}>
                                                <CircleHelp size={14} style={{ cursor: 'help', opacity: 0.8 }} />
                                            </Tooltip>
                                        </div>
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </Section>

                {/* Watermark Section */}
                <WatermarkSettings
                    watermark={settings.watermark}
                    onChange={handleWatermarkChange}
                />

                {/* Advanced Section */}
                <Section title={t('settings.advanced.title')} icon={SettingsIcon} defaultOpen={false}>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>


                        {/* Image Processing */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{t('settings.advanced.processing')}</label>


                            {/* LIMIT TO SMALLEST (New Feature) */}
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px', minHeight: '24px' }}>
                                <label style={{ flex: 1, cursor: 'pointer' }} onClick={() => handleChange('limitToSmallest', !settings.limitToSmallest)}>{t('settings.advanced.limitToSmallest')}</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Tooltip text={t('settings.advanced.limitToSmallestTooltip')} position="top">
                                        <CircleHelp size={14} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)' }} onMouseEnter={(e) => e.target.style.opacity = 1} onMouseLeave={(e) => e.target.style.opacity = 0.6} />
                                    </Tooltip>
                                    <input type="checkbox" checked={!!settings.limitToSmallest} onChange={e => handleChange('limitToSmallest', e.target.checked)} style={{ accentColor: 'var(--accent-color)' }} />
                                </div>
                            </div>


                            {settings.format !== 'webp' && settings.format !== 'avif' && (
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px', minHeight: '24px' }}>
                                    <label style={{ flex: 1, cursor: 'pointer' }} onClick={() => handleChange('keepMetadata', !settings.keepMetadata)}>{t('settings.advanced.keepMetadata')}</label>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        <Tooltip text={t('settings.advanced.keepMetadataTooltip')} position="top">
                                            <CircleHelp size={14} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)' }} onMouseEnter={(e) => e.target.style.opacity = 1} onMouseLeave={(e) => e.target.style.opacity = 0.6} />
                                        </Tooltip>
                                        <input type="checkbox" checked={settings.keepMetadata} onChange={e => handleChange('keepMetadata', e.target.checked)} style={{ accentColor: 'var(--accent-color)' }} />
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px', minHeight: '24px' }}>
                                <label style={{ flex: 1, cursor: 'pointer' }} onClick={() => handleChange('keepColorProfile', !settings.keepColorProfile)}>{t('settings.advanced.keepColorProfile')}</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Tooltip text={t('settings.advanced.keepColorProfileTooltip')} position="top">
                                        <CircleHelp size={14} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)' }} onMouseEnter={(e) => e.target.style.opacity = 1} onMouseLeave={(e) => e.target.style.opacity = 0.6} />
                                    </Tooltip>
                                    <input type="checkbox" checked={settings.keepColorProfile} onChange={e => handleChange('keepColorProfile', e.target.checked)} style={{ accentColor: 'var(--accent-color)' }} />
                                </div>
                            </div>
                        </div>




                        {/* Preview */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{t('settings.advanced.preview')}</label>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '13px', minHeight: '24px' }}>
                                <label style={{ flex: 1, cursor: 'pointer' }} onClick={() => handleChange('previewRealWebP', !settings.previewRealWebP)}>{t('settings.advanced.realWebP')}</label>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <Tooltip text={t('settings.advanced.realWebPTooltip')} position="top">
                                        <CircleHelp size={14} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)' }} onMouseEnter={(e) => e.target.style.opacity = 1} onMouseLeave={(e) => e.target.style.opacity = 0.6} />
                                    </Tooltip>
                                    <input type="checkbox" checked={settings.previewRealWebP} onChange={e => handleChange('previewRealWebP', e.target.checked)} style={{ accentColor: 'var(--accent-color)' }} />
                                </div>
                            </div>
                        </div>

                        {/* Filename Templating & Web Optimization (Phase 4) */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid var(--card-border, rgba(255,255,255,0.08))', paddingTop: '12px' }}>
                            <NamingSettings
                                template={settings.filenameTemplate || (language === 'cs' ? '{název}' : '{name}')}
                                onTemplateChange={(val) => handleChange('filenameTemplate', val)}
                                webOptimization={Boolean(settings.webOptimization)}
                                onWebOptimizationChange={(val) => handleChange('webOptimization', val)}
                                format={settings.format}
                                formats={activeFormats}
                                sampleWidth={settings.resize ? settings.maxSize : (activeFile?.width || 1920)}
                                sampleHeight={activeFile?.height || 1080}
                            />
                        </div>



                    </div>
                </Section>


                {/* Output & Actions - Moved to bottom of scroll? Or pinned? 
                {/* Output Destination (Smart Auto-Organization) */}
                <div style={{ marginTop: '20px', borderTop: '1px solid var(--card-border)', paddingTop: '20px' }}>
                    <div style={{ marginBottom: '10px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                            <label style={{ fontSize: '13px', color: 'var(--text-primary)', fontWeight: 500 }}>
                                {t('settings.output.label')}
                            </label>
                            {sourceFolderCount > 1 && (
                                <span style={{
                                    fontSize: '11px',
                                    color: 'var(--accent-color)',
                                    background: 'rgba(76, 201, 240, 0.1)',
                                    padding: '2px 8px',
                                    borderRadius: '12px',
                                    fontWeight: 500
                                }}>
                                    {sourceFolderCount === 1
                                        ? (t('settings.foldersCountSingular') || '1 složka')
                                        : (sourceFolderCount >= 2 && sourceFolderCount <= 4)
                                            ? (t('settings.foldersCountFew', { count: sourceFolderCount }) || `${sourceFolderCount} složky`)
                                            : (t('settings.foldersCountMany', { count: sourceFolderCount }) || `${sourceFolderCount} složek`)}
                                </span>
                            )}
                        </div>

                        {sourceFolderCount > 1 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                                {/* Checkbox: Zvolit vlastní cestu pro vyexportované složky */}
                                <label style={{
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: '10px',
                                    fontSize: '13px',
                                    cursor: 'pointer',
                                    fontWeight: 500,
                                    color: 'var(--text-primary)',
                                    userSelect: 'none'
                                }}>
                                    <input
                                        type="checkbox"
                                        checked={!!settings.useCustomFolderOutput}
                                        onChange={e => onSettingsChange(prev => ({ ...prev, useCustomFolderOutput: e.target.checked }))}
                                        style={{ accentColor: 'var(--accent-color)', width: '16px', height: '16px', cursor: 'pointer', marginTop: '2px', flexShrink: 0 }}
                                    />
                                    <span style={{ flex: 1, lineHeight: '1.35' }}>{t('settings.output.customFolderCheckbox')}</span>
                                    <Tooltip text={t('settings.output.customFolderCheckboxTooltip')} position="top">
                                        <CircleHelp size={14} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)', marginTop: '2px', flexShrink: 0 }} />
                                    </Tooltip>
                                </label>

                                {settings.useCustomFolderOutput ? (
                                    <div>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <input
                                                type="text"
                                                value={settings.outputDir || ''}
                                                placeholder={t('app.actions.selectOutput')}
                                                onChange={(e) => onSettingsChange(prev => ({ ...prev, outputDir: e.target.value }))}
                                                style={{
                                                    flex: 1,
                                                    padding: '10px',
                                                    background: 'rgba(255,255,255,0.05)',
                                                    border: '1px solid var(--card-border)',
                                                    color: 'var(--text-primary)',
                                                    borderRadius: 'var(--radius-sm)',
                                                    fontSize: '13px',
                                                    outline: 'none'
                                                }}
                                            />
                                            {settings.outputDir && (
                                                <button
                                                    onClick={() => onSettingsChange(prev => ({ ...prev, outputDir: null }))}
                                                    style={{
                                                        padding: '10px',
                                                        background: 'rgba(255,255,255,0.05)',
                                                        border: '1px solid var(--card-border)',
                                                        color: 'var(--text-secondary)',
                                                        borderRadius: 'var(--radius-sm)',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center'
                                                    }}
                                                    title={t('settings.output.clearOutput') || 'Obnovit výchozí (vedle původních souborů)'}
                                                >
                                                    <X size={18} />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => onSettingsChange(prev => ({ ...prev, triggerSelectFolder: true }))}
                                                style={{
                                                    padding: '10px',
                                                    background: 'rgba(255,255,255,0.05)',
                                                    border: '1px solid var(--card-border)',
                                                    color: 'var(--text-secondary)',
                                                    borderRadius: 'var(--radius-sm)',
                                                    cursor: 'pointer',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}
                                                title={t('app.actions.selectOutput')}
                                            >
                                                <FolderOutput size={18} />
                                            </button>
                                        </div>
                                        {settings.outputDir && (
                                            <label style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '8px',
                                                fontSize: '12px',
                                                cursor: 'pointer',
                                                marginTop: '6px',
                                                userSelect: 'none'
                                            }}>
                                                <input
                                                    type="checkbox"
                                                    checked={Boolean(settings.createSubfolder)}
                                                    onChange={(e) => onSettingsChange(prev => ({ ...prev, createSubfolder: e.target.checked }))}
                                                    style={{ accentColor: 'var(--accent-color)', width: '15px', height: '15px', cursor: 'pointer' }}
                                                />
                                                <span style={{ color: settings.createSubfolder ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                                                    {t('settings.output.createSubfolder') || 'Vytvořit ve vybrané složce podsložku aplikace'}
                                                </span>
                                                <Tooltip text={t('settings.output.createSubfolderTooltip')} position="top">
                                                    <CircleHelp size={13} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)' }} />
                                                </Tooltip>
                                            </label>
                                        )}
                                        <div style={{
                                            marginTop: '8px',
                                            fontSize: '11px',
                                            color: '#38bdf8',
                                            backgroundColor: 'rgba(56, 189, 248, 0.08)',
                                            border: '1px solid rgba(56, 189, 248, 0.2)',
                                            padding: '8px 10px',
                                            borderRadius: 'var(--radius-sm)',
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: '8px',
                                            lineHeight: 1.4
                                        }}>
                                            <FolderOutput size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                                            <span>
                                                {settings.createSubfolder
                                                    ? t('settings.output.smartFolderDetected', { count: sourceFolderCount })
                                                    : (t('settings.output.smartFolderDetectedDirect', { count: sourceFolderCount }) || `Detekováno ${sourceFolderCount} složek – soubory se vyexportují přímo do: [Cílová složka]`)}
                                            </span>
                                        </div>
                                    </div>
                                ) : (
                                    <div style={{
                                        marginTop: '2px',
                                        fontSize: '11px',
                                        color: '#10b981',
                                        backgroundColor: 'rgba(16, 185, 129, 0.08)',
                                        border: '1px solid rgba(16, 185, 129, 0.2)',
                                        padding: '8px 10px',
                                        borderRadius: 'var(--radius-sm)',
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '8px',
                                        lineHeight: 1.4
                                    }}>
                                        <FolderOutput size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                                        <span>{t('settings.output.smartFolderDefault', { count: sourceFolderCount })}</span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                    <input
                                        type="text"
                                        value={settings.outputDir || ''}
                                        placeholder={t('settings.output.defaultPlaceholder')}
                                        onChange={(e) => onSettingsChange(prev => ({ ...prev, outputDir: e.target.value }))}
                                        style={{
                                            flex: 1,
                                            padding: '10px',
                                            background: 'rgba(255,255,255,0.05)',
                                            border: '1px solid var(--card-border)',
                                            color: 'var(--text-primary)',
                                            borderRadius: 'var(--radius-sm)',
                                            fontSize: '13px',
                                            outline: 'none'
                                        }}
                                    />
                                    {settings.outputDir && (
                                        <button
                                            onClick={() => onSettingsChange(prev => ({ ...prev, outputDir: null }))}
                                            style={{
                                                padding: '10px',
                                                background: 'rgba(255,255,255,0.05)',
                                                border: '1px solid var(--card-border)',
                                                color: 'var(--text-secondary)',
                                                borderRadius: 'var(--radius-sm)',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                            title={t('settings.output.clearOutput') || 'Obnovit výchozí (vedle původních souborů)'}
                                        >
                                            <X size={18} />
                                        </button>
                                    )}
                                    <button
                                        onClick={() => onSettingsChange(prev => ({ ...prev, triggerSelectFolder: true }))}
                                        style={{
                                            padding: '10px',
                                            background: 'rgba(255,255,255,0.05)',
                                            border: '1px solid var(--card-border)',
                                            color: 'var(--text-secondary)',
                                            borderRadius: 'var(--radius-sm)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center'
                                        }}
                                        title={t('app.actions.selectOutput')}
                                    >
                                        <FolderOutput size={18} />
                                    </button>
                                </div>
                                {settings.outputDir && (
                                    <label style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        fontSize: '12px',
                                        cursor: 'pointer',
                                        marginTop: '6px',
                                        userSelect: 'none'
                                    }}>
                                        <input
                                            type="checkbox"
                                            checked={Boolean(settings.createSubfolder)}
                                            onChange={(e) => onSettingsChange(prev => ({ ...prev, createSubfolder: e.target.checked }))}
                                            style={{ accentColor: 'var(--accent-color)', width: '15px', height: '15px', cursor: 'pointer' }}
                                        />
                                        <span style={{ color: settings.createSubfolder ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                                            {t('settings.output.createSubfolder') || 'Vytvořit ve vybrané složce podsložku aplikace'}
                                        </span>
                                        <Tooltip text={t('settings.output.createSubfolderTooltip')} position="top">
                                            <CircleHelp size={13} style={{ opacity: 0.6, cursor: 'help', color: 'var(--text-secondary)' }} />
                                        </Tooltip>
                                    </label>
                                )}
                                {hasFolderBatch ? (
                                    <div style={{
                                        marginTop: '8px',
                                        fontSize: '11px',
                                        color: '#38bdf8',
                                        backgroundColor: 'rgba(56, 189, 248, 0.08)',
                                        border: '1px solid rgba(56, 189, 248, 0.2)',
                                        padding: '8px 10px',
                                        borderRadius: 'var(--radius-sm)',
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '8px',
                                        lineHeight: 1.4
                                    }}>
                                        <FolderOutput size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                                        <span>
                                            {settings.outputDir
                                                ? (settings.createSubfolder
                                                    ? (t('settings.output.singleFolderCustom') || 'Složka se vyexportuje do: [Cílová složka] / [Název] - WebPsize')
                                                    : (t('settings.output.singleFolderCustomDirect') || 'Soubory se vyexportují přímo do vybrané cílové složky'))
                                                : (t('settings.output.singleFolderDefault') || 'Složka se vyexportuje vedle své původní složky jako: [Název] - WebPsize')}
                                        </span>
                                    </div>
                                ) : (
                                    <div style={{
                                        marginTop: '8px',
                                        fontSize: '11px',
                                        color: settings.outputDir && !settings.createSubfolder ? '#10b981' : '#38bdf8',
                                        backgroundColor: settings.outputDir && !settings.createSubfolder ? 'rgba(16, 185, 129, 0.08)' : 'rgba(56, 189, 248, 0.08)',
                                        border: settings.outputDir && !settings.createSubfolder ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(56, 189, 248, 0.2)',
                                        padding: '8px 10px',
                                        borderRadius: 'var(--radius-sm)',
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '8px',
                                        lineHeight: 1.4
                                    }}>
                                        <FolderOutput size={14} style={{ flexShrink: 0, marginTop: '2px' }} />
                                        <span>
                                            {settings.outputDir
                                                ? (settings.createSubfolder
                                                    ? (t('settings.output.looseFilesCustom') || 'Soubory se vyexportují do: [Cílová složka] / Export WebPsize')
                                                    : (t('settings.output.looseFilesCustomDirect') || 'Soubory se vyexportují přímo do vybrané složky (bez podsložky)'))
                                                : (t('settings.output.looseFilesDefault') || 'Soubory se vyexportují vedle původních do složky: Export WebPsize')}
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Checkbox: Otevřít cílovou složku po dokončení */}
                        <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px solid rgba(255, 255, 255, 0.05)' }}>
                            <label style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '12px',
                                cursor: 'pointer',
                                userSelect: 'none'
                            }}>
                                <input
                                    type="checkbox"
                                    checked={settings.openOutputFolder !== false}
                                    onChange={e => onSettingsChange(prev => ({ ...prev, openOutputFolder: e.target.checked }))}
                                    style={{
                                        accentColor: 'var(--accent-color)',
                                        width: '15px',
                                        height: '15px',
                                        cursor: 'pointer'
                                    }}
                                />
                                <span style={{
                                    color: settings.openOutputFolder !== false ? 'var(--text-primary)' : 'var(--text-secondary)',
                                    fontWeight: 500
                                }}>
                                    {t('settings.output.openFolderCheckbox') || 'Otevřít cílovou složku po dokončení'}
                                </span>
                            </label>
                        </div>
                    </div>

                </div>

            </div>

            <SaveProfileModal
                isOpen={isSaveModalOpen}
                onClose={() => setIsSaveModalOpen(false)}
                onSave={(name, s) => onCreateProfile && onCreateProfile(name, s)}
                currentSettings={settings}
                customProfiles={customProfiles}
            />

            <ConfirmDeleteProfileModal
                profile={profilePendingDelete}
                onConfirm={() => {
                    if (onDeleteProfile && profilePendingDelete) {
                        onDeleteProfile(profilePendingDelete.id);
                    }
                    setProfilePendingDelete(null);
                }}
                onCancel={() => setProfilePendingDelete(null)}
            />

            <UnsavedProfileChangesModal
                isOpen={Boolean(pendingSwitchAction)}
                profile={activeCustomProfile}
                differences={profileDifferences}
                onSaveAndContinue={() => {
                    if (onUpdateProfile && activeCustomProfile) {
                        onUpdateProfile(activeCustomProfile.id);
                    }
                    if (pendingSwitchAction) {
                        pendingSwitchAction();
                    }
                    setPendingSwitchAction(null);
                }}
                onDiscardAndContinue={() => {
                    if (pendingSwitchAction) {
                        pendingSwitchAction();
                    }
                    setPendingSwitchAction(null);
                }}
                onCancel={() => setPendingSwitchAction(null)}
            />
        </div>
    );
};

export default SettingsPanel;
