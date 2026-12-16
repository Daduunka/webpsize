import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../../context/LanguageContext';
import { BookmarkPlus, Check, X, Sliders, Image as ImageIcon, Sparkles, FileText, Globe, HardDrive, AlertTriangle, ChevronDown, ChevronUp, Share2 } from 'lucide-react';
import { normalizeTemplateTokens, localizeTemplateTokens } from '../../utils/filenameUtils';

export const SOCIAL_PRESETS = {
    instagram: [
        { id: 'ig-portrait-4-5', nameKey: 'settings.presets.socialMedia.igPortrait45', defaultName: 'Instagram Post (4:5)', width: 1080, height: 1350, ratio: '4:5' },
        { id: 'ig-square', nameKey: 'settings.presets.socialMedia.igSquare', defaultName: 'Instagram Post (1:1)', width: 1080, height: 1080, ratio: '1:1' },
        { id: 'ig-portrait-3-4', nameKey: 'settings.presets.socialMedia.igPortrait34', defaultName: 'Instagram Post (3:4)', width: 1080, height: 1440, ratio: '3:4' },
        { id: 'ig-reel', nameKey: 'settings.presets.socialMedia.igReel', defaultName: 'Instagram Reel / Stories', width: 1080, height: 1920, ratio: '9:16' }
    ],
    facebook: [
        { id: 'fb-post', nameKey: 'settings.presets.socialMedia.fbPost', defaultName: 'Facebook Post', width: 940, height: 788, ratio: '940:788' },
        { id: 'fb-landscape', nameKey: 'settings.presets.socialMedia.fbLandscape', defaultName: 'Facebook Post (Landscape)', width: 1200, height: 630, ratio: '1.91:1' },
        { id: 'fb-square', nameKey: 'settings.presets.socialMedia.fbSquare', defaultName: 'Facebook Post (1:1)', width: 1080, height: 1080, ratio: '1:1' },
        { id: 'fb-story', nameKey: 'settings.presets.socialMedia.fbStory', defaultName: 'Facebook Story', width: 1080, height: 1920, ratio: '9:16' }
    ]
};

export function getProfileDifferences(s1, s2, t = (k) => k) {
    if (!s1 || !s2) return [];
    const diffs = [];
    // Human readable values (never raw ids such as 'bottom-right' or 'overwrite')
    const posLabel = (pos) => {
        const key = String(pos || 'bottom-right').replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        return t(`settings.watermark.positions.${key}`) || pos;
    };
    const emptyText = t('common.empty') || '(prázdný)';

    // 1. Format
    const f1 = (s1.format || 'webp').toLowerCase();
    const f2 = (s2.format || 'webp').toLowerCase();
    if (f1 !== f2) {
        diffs.push({
            label: t('settings.format.label') || 'Formát',
            from: f1.toUpperCase(),
            to: f2.toUpperCase()
        });
    }

    // 2. Multi-format & Formats list
    const isMulti1 = Boolean(s1.isMultiFormat);
    const isMulti2 = Boolean(s2.isMultiFormat);
    if (isMulti1 !== isMulti2) {
        diffs.push({
            label: t('settings.format.multiFormatToggle') || 'Vícenásobný export',
            from: isMulti1 ? (t('common.enabled') || 'Zapnuto') : (t('common.disabled') || 'Vypnuto'),
            to: isMulti2 ? (t('common.enabled') || 'Zapnuto') : (t('common.disabled') || 'Vypnuto')
        });
    } else if (isMulti1 && isMulti2) {
        const fmts1 = (Array.isArray(s1.formats) && s1.formats.length > 0 ? s1.formats : [f1]).map(f => f.toUpperCase()).sort().join(' + ');
        const fmts2 = (Array.isArray(s2.formats) && s2.formats.length > 0 ? s2.formats : [f2]).map(f => f.toUpperCase()).sort().join(' + ');
        if (fmts1 !== fmts2) {
            diffs.push({
                label: t('settings.format.label') || 'Formáty',
                from: fmts1,
                to: fmts2
            });
        }
    }

    // 3. SizeMode & Quality
    const sm1 = s1.sizeMode || 'quality';
    const sm2 = s2.sizeMode || 'quality';
    if (sm1 !== sm2) {
        diffs.push({
            label: t('settings.sizeMode.title') || 'Režim velikosti',
            from: sm1 === 'targetSize' ? (t('settings.sizeMode.targetSizeLabel') || 'Cílová velikost') : (t('settings.sizeMode.qualityMode') || 'Kvalita'),
            to: sm2 === 'targetSize' ? (t('settings.sizeMode.targetSizeLabel') || 'Cílová velikost') : (t('settings.sizeMode.qualityMode') || 'Kvalita')
        });
    }

    if (sm1 === 'targetSize' && sm2 === 'targetSize') {
        const target1 = s1.targetFileSizeKB || 150;
        const target2 = s2.targetFileSizeKB || 150;
        if (target1 !== target2) {
            diffs.push({
                label: t('settings.sizeMode.targetSizeLabel') || 'Cílová velikost',
                from: `${target1} KB`,
                to: `${target2} KB`
            });
        }
    } else if (sm1 !== 'targetSize' && sm2 !== 'targetSize') {
        const q1 = s1.quality ?? 80;
        const q2 = s2.quality ?? 80;
        if (q1 !== q2) {
            diffs.push({
                label: t('settings.sizeMode.qualityMode') || 'Kvalita',
                from: `${q1} %`,
                to: `${q2} %`
            });
        }
        // Specific format qualities if multi
        if (isMulti1 && isMulti2) {
            const fq1 = s1.formatQualities || {};
            const fq2 = s2.formatQualities || {};
            const defaultQualities = { webp: 80, jpeg: 82, avif: 75 };
            for (const fmt of ['webp', 'jpeg', 'avif']) {
                const val1 = fq1[fmt] ?? defaultQualities[fmt] ?? 80;
                const val2 = fq2[fmt] ?? defaultQualities[fmt] ?? 80;
                if (val1 !== val2) {
                    diffs.push({
                        label: `${t('settings.sizeMode.qualityMode') || 'Kvalita'} (${fmt.toUpperCase()})`,
                        from: `${val1} %`,
                        to: `${val2} %`
                    });
                }
            }
        }
    }

    // 4. Resize & Scaling
    const res1 = Boolean(s1.resize);
    const res2 = Boolean(s2.resize);
    if (res1 !== res2) {
        diffs.push({
            label: t('settings.resize.title') || 'Změna rozlišení',
            from: res1 ? (t('common.enabled') || 'Zapnuto') : (t('common.disabled') || 'Vypnuto'),
            to: res2 ? (t('common.enabled') || 'Zapnuto') : (t('common.disabled') || 'Vypnuto')
        });
    } else if (res1 && res2) {
        const max1 = s1.maxSize || 2000;
        const max2 = s2.maxSize || 2000;
        if (max1 !== max2) {
            diffs.push({
                label: t('settings.resize.maxSize') || 'Max. delší strana',
                from: `${max1} px`,
                to: `${max2} px`
            });
        }
        const noUpscale1 = s1.dontUpscale !== false;
        const noUpscale2 = s2.dontUpscale !== false;
        if (noUpscale1 !== noUpscale2) {
            diffs.push({
                label: t('settings.advanced.dontUpscale') || 'Nezvětšovat menší',
                from: noUpscale1 ? (t('common.yes') || 'Ano') : (t('common.no') || 'Ne'),
                to: noUpscale2 ? (t('common.yes') || 'Ano') : (t('common.no') || 'Ne')
            });
        }
        const limitSmallest1 = Boolean(s1.limitToSmallest);
        const limitSmallest2 = Boolean(s2.limitToSmallest);
        if (limitSmallest1 !== limitSmallest2) {
            diffs.push({
                label: t('settings.advanced.limitToSmallest') || 'Limitovat na nejmenší',
                from: limitSmallest1 ? (t('common.yes') || 'Ano') : (t('common.no') || 'Ne'),
                to: limitSmallest2 ? (t('common.yes') || 'Ano') : (t('common.no') || 'Ne')
            });
        }
    }

    // 4b. Social Media Preset
    const sp1 = s1.socialPreset?.id || null;
    const sp2 = s2.socialPreset?.id || null;
    if (sp1 !== sp2) {
        diffs.push({
            label: t('settings.presets.socialMedia.title') || 'Formát pro sociální sítě',
            from: s1.socialPreset ? `${s1.socialPreset.name || s1.socialPreset.id} (${s1.socialPreset.width}×${s1.socialPreset.height})` : (t('common.disabled') || 'Vypnuto'),
            to: s2.socialPreset ? `${s2.socialPreset.name || s2.socialPreset.id} (${s2.socialPreset.width}×${s2.socialPreset.height})` : (t('common.disabled') || 'Vypnuto')
        });
    }

    // 5. Sharpening
    const sharp1 = Boolean(s1.sharpeningEnabled);
    const sharp2 = Boolean(s2.sharpeningEnabled);
    if (sharp1 !== sharp2) {
        diffs.push({
            label: t('settings.sharpening.title') || 'Doostření',
            from: sharp1 ? (t('common.enabled') || 'Zapnuto') : (t('common.disabled') || 'Vypnuto'),
            to: sharp2 ? (t('common.enabled') || 'Zapnuto') : (t('common.disabled') || 'Vypnuto')
        });
    } else if (sharp1 && sharp2) {
        const str1 = s1.sharpeningStrength ?? 15;
        const str2 = s2.sharpeningStrength ?? 15;
        if (str1 !== str2) {
            diffs.push({
                label: t('settings.sharpening.strength') || 'Síla doostření',
                from: `${str1} %`,
                to: `${str2} %`
            });
        }
    }

    // 6. Metadata & Color
    const meta1 = Boolean(s1.keepMetadata);
    const meta2 = Boolean(s2.keepMetadata);
    if (meta1 !== meta2) {
        diffs.push({
            label: t('settings.advanced.keepMetadata') || 'Metadata (EXIF)',
            from: meta1 ? (t('common.yes') || 'Ano') : (t('common.no') || 'Ne'),
            to: meta2 ? (t('common.yes') || 'Ano') : (t('common.no') || 'Ne')
        });
    }

    const icc1 = Boolean(s1.keepColorProfile);
    const icc2 = Boolean(s2.keepColorProfile);
    if (icc1 !== icc2) {
        diffs.push({
            label: t('settings.advanced.keepColorProfile') || 'Barevný profil ICC',
            from: icc1 ? (t('common.yes') || 'Ano') : (t('common.no') || 'Ne'),
            to: icc2 ? (t('common.yes') || 'Ano') : (t('common.no') || 'Ne')
        });
    }

    // 7. Watermark
    const wm1 = s1.watermark || {};
    const wm2 = s2.watermark || {};
    const wmEnabled1 = Boolean(wm1.enabled);
    const wmEnabled2 = Boolean(wm2.enabled);
    if (wmEnabled1 !== wmEnabled2) {
        diffs.push({
            label: t('settings.watermark.title') || 'Vodoznak',
            from: wmEnabled1 ? (t('common.enabled') || 'Zapnuto') : (t('common.disabled') || 'Vypnuto'),
            to: wmEnabled2 ? (t('common.enabled') || 'Zapnuto') : (t('common.disabled') || 'Vypnuto')
        });
    } else if (wmEnabled1 && wmEnabled2) {
        const type1 = wm1.type || 'text';
        const type2 = wm2.type || 'text';
        if (type1 !== type2) {
            diffs.push({
                label: t('settings.watermark.title') || 'Typ vodoznaku',
                from: type1 === 'image' ? (t('settings.watermark.typeImage') || 'Logo') : (t('settings.watermark.typeText') || 'Text'),
                to: type2 === 'image' ? (t('settings.watermark.typeImage') || 'Logo') : (t('settings.watermark.typeText') || 'Text')
            });
        } else if (type1 === 'text') {
            if ((wm1.text || '') !== (wm2.text || '')) {
                diffs.push({
                    label: t('settings.watermark.defaultText') || 'Text vodoznaku',
                    from: wm1.text ? `„${wm1.text}“` : emptyText,
                    to: wm2.text ? `„${wm2.text}“` : emptyText
                });
            }
        }
        if ((wm1.opacity ?? 12) !== (wm2.opacity ?? 12)) {
            diffs.push({
                label: t('settings.watermark.opacity') || 'Průhlednost vodoznaku',
                from: `${wm1.opacity ?? 12} %`,
                to: `${wm2.opacity ?? 12} %`
            });
        }
        if ((wm1.position || 'bottom-right') !== (wm2.position || 'bottom-right')) {
            diffs.push({
                label: t('settings.watermark.position') || 'Pozice vodoznaku',
                from: posLabel(wm1.position),
                to: posLabel(wm2.position)
            });
        }
    }

    // 8. Filename template
    const tmpl1 = s1.filenameTemplate || '{name}';
    const tmpl2 = s2.filenameTemplate || '{name}';
    if (normalizeTemplateTokens(tmpl1) !== normalizeTemplateTokens(tmpl2)) {
        diffs.push({
            label: t('settings.naming.template') || 'Šablona názvu',
            from: tmpl1,
            to: tmpl2
        });
    }

    // Name-collision handling is a global rule (Settings → Export & Rules), not part of a profile

    const web1 = Boolean(s1.webOptimization);
    const web2 = Boolean(s2.webOptimization);
    if (web1 !== web2) {
        diffs.push({
            label: t('settings.naming.webOptTitle') || 'Optimalizace pro web',
            from: web1 ? (t('common.yes') || 'Ano') : (t('common.no') || 'Ne'),
            to: web2 ? (t('common.yes') || 'Ano') : (t('common.no') || 'Ne')
        });
    }

    return diffs;
}

export function areProfileSettingsIdentical(s1, s2) {
    if (!s1 || !s2) return false;
    return getProfileDifferences(s1, s2).length === 0;
}

const SaveProfileModal = ({
    isOpen,
    onClose,
    onSave,
    currentSettings,
    initialName = '',
    isEditing = false,
    editingProfileId = null,
    customProfiles = []
}) => {
    const { t, language } = useLanguage();
    const [name, setName] = useState(initialName);
    const [error, setError] = useState('');
    const [duplicateWarningProfile, setDuplicateWarningProfile] = useState(null);
    const [useSocialPreset, setUseSocialPreset] = useState(Boolean(currentSettings?.socialPreset));
    const [selectedPlatform, setSelectedPlatform] = useState(currentSettings?.socialPreset?.platform || 'instagram');
    const [selectedSocial, setSelectedSocial] = useState(currentSettings?.socialPreset || null);
    const inputRef = useRef(null);

    // Focus input and reset state on open
    useEffect(() => {
        if (isOpen) {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setName(initialName || '');
            setError('');
            setDuplicateWarningProfile(null);
            setUseSocialPreset(Boolean(currentSettings?.socialPreset));
            setSelectedPlatform(currentSettings?.socialPreset?.platform || 'instagram');
            setSelectedSocial(currentSettings?.socialPreset || null);
            const timer = setTimeout(() => {
                inputRef.current?.focus();
                inputRef.current?.select();
            }, 50);
            return () => clearTimeout(timer);
        }
    }, [isOpen, initialName, currentSettings]);

    // Close on Escape key
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                if (duplicateWarningProfile) {
                    setDuplicateWarningProfile(null);
                } else {
                    onClose();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, [isOpen, onClose, duplicateWarningProfile]);

    if (!isOpen || typeof document === 'undefined') return null;

    const effectiveSettings = {
        ...currentSettings,
        ...(useSocialPreset && selectedSocial ? {
            socialPreset: selectedSocial,
            cropMode: 'canvas',
            resize: true,
            maxSize: Math.max(selectedSocial.width, selectedSocial.height)
        } : {
            socialPreset: null,
            cropMode: 'none'
        })
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = name.trim();
        if (!trimmed) {
            setError(t('profiles.errors.nameRequired') || 'Zadejte prosím název profilu.');
            return;
        }

        // 1. Check if name already exists in other custom profiles
        const nameDuplicate = customProfiles.find(p =>
            p.id !== editingProfileId && p.name.trim().toLowerCase() === trimmed.toLowerCase()
        );
        if (nameDuplicate) {
            setError(t('profiles.errors.nameExists', { name: nameDuplicate.name }) || `Profil s názvem „${nameDuplicate.name}“ již existuje. Zvolte prosím jiný název.`);
            return;
        }

        // 2. Check if a profile with 100% identical settings already exists
        const settingsDuplicate = customProfiles.find(p =>
            p.id !== editingProfileId && areProfileSettingsIdentical(p.settings, effectiveSettings)
        );
        if (settingsDuplicate) {
            setDuplicateWarningProfile(settingsDuplicate);
            return;
        }

        onSave(trimmed, effectiveSettings);
        onClose();
    };

    const isMulti = Boolean(effectiveSettings?.isMultiFormat && Array.isArray(effectiveSettings?.formats) && effectiveSettings.formats.length > 0);
    const formatBadge = isMulti
        ? effectiveSettings.formats.map(f => f.toUpperCase()).join(' + ')
        : (effectiveSettings?.format?.toUpperCase() || (effectiveSettings?.formats?.[0]?.toUpperCase()) || 'WEBP');

    const qualityBadge = effectiveSettings?.sizeMode === 'targetSize'
        ? (t('profiles.targetBadge', { size: effectiveSettings?.targetFileSizeKB || 150 }) || `cíl ${effectiveSettings?.targetFileSizeKB || 150} KB`)
        : isMulti
            ? effectiveSettings.formats.map(f => f === 'png' ? 'PNG (lossless)' : `${f.toUpperCase()} ${effectiveSettings?.formatQualities?.[f] ?? effectiveSettings?.quality ?? 80}%`).join(', ')
            : `${effectiveSettings?.quality || 80}%`;
    const resizeBadge = effectiveSettings?.socialPreset
        ? `${effectiveSettings.socialPreset.name || 'Sociální sítě'} (${effectiveSettings.socialPreset.width} × ${effectiveSettings.socialPreset.height} px)`
        : (effectiveSettings?.resize ? `${effectiveSettings?.maxSize || 2000}px` : (t('common.disabled') || 'Vypnuto'));
    const sharpenBadge = effectiveSettings?.sharpeningEnabled ? `${effectiveSettings?.sharpeningStrength || 15}%` : (t('common.disabled') || 'Vypnuto');
    const watermarkBadge = effectiveSettings?.watermark?.enabled
        ? (effectiveSettings.watermark.type === 'image'
            ? (t('modal.summary.logo') || 'Logo')
            : (t('modal.summary.textSign') || 'Text'))
        : (t('common.disabled') || 'Vypnuto');
    // Show the template tokens in the UI language ({name} / {název}), as the naming chips do
    const templateBadge = localizeTemplateTokens(effectiveSettings?.filenameTemplate || '{name}', language);
    const webOptBadge = effectiveSettings?.webOptimization ? (t('common.yes') || 'Ano') : (t('common.no') || 'Ne');

    const modalContent = (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                zIndex: 100000,
                background: 'rgba(0, 0, 0, 0.75)',
                backdropFilter: 'blur(8px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
                animation: 'fadeIn 0.2s ease-out',
                boxSizing: 'border-box'
            }}
            onClick={onClose}
        >
            <div
                className="wp-modal-scroll"
                style={{
                    width: '100%',
                    maxWidth: '520px',
                    maxHeight: '100%',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '16px',
                    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
                    overflowX: 'hidden',
                    overflowY: 'auto',
                    display: 'flex',
                    flexDirection: 'column',
                    animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                    position: 'relative'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div
                    style={{
                        padding: '18px 20px',
                        borderBottom: '1px solid var(--card-border)',
                        background: 'rgba(255, 255, 255, 0.02)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div
                            style={{
                                width: '36px',
                                height: '36px',
                                borderRadius: '10px',
                                background: 'rgba(56, 189, 248, 0.12)',
                                border: '1px solid rgba(56, 189, 248, 0.25)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'var(--accent-color, #38bdf8)'
                            }}
                        >
                            <BookmarkPlus size={18} />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0, color: 'var(--text-primary)' }}>
                                {isEditing
                                    ? (t('profiles.editTitle') || 'Upravit exportní profil')
                                    : (t('profiles.createTitle') || 'Uložit jako exportní profil')}
                            </h3>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            padding: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '6px',
                            transition: 'color 0.15s, background 0.15s'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.color = 'var(--text-primary)';
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.color = 'var(--text-secondary)';
                            e.currentTarget.style.background = 'transparent';
                        }}
                        title={t('common.close') || 'Zavřít'}
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', margin: 0 }}>
                    <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        <div>
                            <label
                                style={{
                                    display: 'block',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    color: 'var(--text-secondary)',
                                    marginBottom: '6px',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px'
                                }}
                            >
                                {t('profiles.nameLabel') || 'Název profilu'}
                            </label>
                            <input
                                ref={inputRef}
                                type="text"
                                value={name}
                                onChange={(e) => {
                                    setName(e.target.value);
                                    if (error) setError('');
                                }}
                                placeholder={t('profiles.namePlaceholder') || 'např. E-shop produktovky 1200px'}
                                maxLength={50}
                                style={{
                                    width: '100%',
                                    padding: '10px 14px',
                                    background: 'rgba(255, 255, 255, 0.04)',
                                    border: error ? '1px solid #ef4444' : '1px solid var(--card-border)',
                                    borderRadius: '8px',
                                    color: 'var(--text-primary)',
                                    fontSize: '13px',
                                    outline: 'none',
                                    boxSizing: 'border-box',
                                    transition: 'border-color 0.15s'
                                }}
                                onFocus={(e) => {
                                    if (!error) e.currentTarget.style.borderColor = 'var(--accent-color, #38bdf8)';
                                }}
                                onBlur={(e) => {
                                    if (!error) e.currentTarget.style.borderColor = 'var(--card-border)';
                                }}
                            />
                            {error && (
                                <span style={{ fontSize: '11px', color: '#ef4444', marginTop: '5px', display: 'block' }}>
                                    {error}
                                </span>
                            )}
                        </div>

                        {/* Social Media Template (Vyjíždějící volba šablony) */}
                        <div style={{
                            background: useSocialPreset ? 'rgba(56, 189, 248, 0.06)' : 'rgba(255, 255, 255, 0.02)',
                            border: useSocialPreset ? '1px solid rgba(56, 189, 248, 0.35)' : '1px solid var(--card-border)',
                            borderRadius: '10px',
                            overflow: 'hidden',
                            transition: 'all 0.2s ease'
                        }}>
                            {/* Checkbox / Header Row */}
                            <label style={{
                                padding: '10px 14px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                cursor: 'pointer',
                                userSelect: 'none'
                            }}>
                                <input
                                    type="checkbox"
                                    checked={useSocialPreset}
                                    onChange={(e) => {
                                        const checked = e.target.checked;
                                        setUseSocialPreset(checked);
                                        if (checked && !selectedSocial) {
                                            const def = SOCIAL_PRESETS[selectedPlatform][0];
                                            setSelectedSocial({
                                                id: def.id,
                                                platform: selectedPlatform,
                                                name: t(def.nameKey) || def.defaultName,
                                                width: def.width,
                                                height: def.height,
                                                ratio: def.ratio
                                            });
                                        } else if (!checked) {
                                            setSelectedSocial(null);
                                        }
                                    }}
                                    style={{
                                        accentColor: 'var(--accent-color)',
                                        width: '16px',
                                        height: '16px',
                                        cursor: 'pointer',
                                        flexShrink: 0
                                    }}
                                />
                                <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)' }}>
                                        {t('profiles.enableSocialTemplate') || 'Přizpůsobit pro sociální sítě (ořez na plátno)'}
                                    </span>
                                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                                        {selectedSocial
                                            ? `${selectedSocial.name} • ${selectedSocial.width} × ${selectedSocial.height} px (${selectedSocial.platform === 'facebook' ? 'Facebook' : 'Instagram'})`
                                            : (t('profiles.enableSocialTemplateDesc') || 'Volitelné: nastaví pevný poměr plátna a rozlišení pro Instagram či Facebook')}
                                    </span>
                                </div>
                                <Share2 size={15} style={{ color: useSocialPreset ? 'var(--accent-color)' : 'var(--text-secondary)', flexShrink: 0, opacity: useSocialPreset ? 1 : 0.6 }} />
                            </label>

                            {/* Vyjíždějící selector (Drawer) */}
                            {useSocialPreset && (
                                <div style={{
                                    padding: '10px 14px 14px 14px',
                                    borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '10px',
                                    animation: 'fadeIn 0.2s ease-out'
                                }}>
                                    {/* Platform Switch */}
                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                        <span style={{ fontSize: '11px', fontWeight: 500, color: 'var(--text-secondary)' }}>
                                            Platforma:
                                        </span>
                                        <div style={{ display: 'flex', background: 'rgba(0,0,0,0.3)', padding: '2px', borderRadius: '6px', border: '1px solid var(--card-border)' }}>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedPlatform('instagram');
                                                    const def = SOCIAL_PRESETS.instagram[0];
                                                    setSelectedSocial({
                                                        id: def.id,
                                                        platform: 'instagram',
                                                        name: t(def.nameKey) || def.defaultName,
                                                        width: def.width,
                                                        height: def.height,
                                                        ratio: def.ratio
                                                    });
                                                }}
                                                style={{
                                                    background: selectedPlatform === 'instagram' ? 'var(--accent-color)' : 'transparent',
                                                    color: selectedPlatform === 'instagram' ? '#fff' : 'var(--text-secondary)',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    padding: '3px 10px',
                                                    fontSize: '11px',
                                                    fontWeight: 600,
                                                    cursor: 'pointer',
                                                    transition: 'all 0.15s ease'
                                                }}
                                            >
                                                Instagram
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedPlatform('facebook');
                                                    const def = SOCIAL_PRESETS.facebook[0];
                                                    setSelectedSocial({
                                                        id: def.id,
                                                        platform: 'facebook',
                                                        name: t(def.nameKey) || def.defaultName,
                                                        width: def.width,
                                                        height: def.height,
                                                        ratio: def.ratio
                                                    });
                                                }}
                                                style={{
                                                    background: selectedPlatform === 'facebook' ? 'var(--accent-color)' : 'transparent',
                                                    color: selectedPlatform === 'facebook' ? '#fff' : 'var(--text-secondary)',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    padding: '3px 10px',
                                                    fontSize: '11px',
                                                    fontWeight: 600,
                                                    cursor: 'pointer',
                                                    transition: 'all 0.15s ease'
                                                }}
                                            >
                                                Facebook
                                            </button>
                                        </div>
                                    </div>

                                    {/* Grid of templates */}
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                                        {SOCIAL_PRESETS[selectedPlatform].map(sp => {
                                            const isSelected = selectedSocial?.id === sp.id;
                                            return (
                                                <button
                                                    key={sp.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedSocial({
                                                            id: sp.id,
                                                            platform: selectedPlatform,
                                                            name: t(sp.nameKey) || sp.defaultName,
                                                            width: sp.width,
                                                            height: sp.height,
                                                            ratio: sp.ratio
                                                        });
                                                    }}
                                                    style={{
                                                        background: isSelected ? 'rgba(56, 189, 248, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                                                        border: isSelected ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                                                        color: isSelected ? 'var(--accent-color)' : 'var(--text-primary)',
                                                        borderRadius: '8px',
                                                        padding: '7px 9px',
                                                        textAlign: 'left',
                                                        cursor: 'pointer',
                                                        display: 'flex',
                                                        flexDirection: 'column',
                                                        gap: '2px',
                                                        transition: 'all 0.15s ease'
                                                    }}
                                                >
                                                    <div style={{ fontSize: '11px', fontWeight: isSelected ? 600 : 500, lineHeight: 1.2 }}>
                                                        {t(sp.nameKey) || sp.defaultName}
                                                    </div>
                                                    <div style={{ fontSize: '9.5px', color: isSelected ? 'var(--accent-color)' : 'var(--text-secondary)', opacity: 0.85 }}>
                                                        {sp.width} × {sp.height} px
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Snapshot of settings */}
                        <div>
                            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                {t('profiles.settingsSummary') || 'Nastavení, která budou uložena:'}
                            </span>
                            <div
                                style={{
                                    marginTop: '8px',
                                    padding: '12px 14px',
                                    background: 'rgba(0, 0, 0, 0.25)',
                                    borderRadius: '10px',
                                    border: '1px solid var(--card-border)',
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                                    gap: '10px 14px',
                                    fontSize: '11.5px'
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                                    <ImageIcon size={13} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
                                    <span style={{ color: 'var(--text-secondary)', flexShrink: 0 }}>{t('settings.format.label') || 'Formát'}:</span>
                                    <strong style={{ color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{formatBadge} ({qualityBadge})</strong>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                                    <Sliders size={13} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
                                    <span style={{ color: 'var(--text-secondary)', flexShrink: 0 }}>{t('settings.resize.title') || 'Rozměr'}:</span>
                                    <strong style={{ color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{resizeBadge}</strong>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                                    <Sparkles size={13} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
                                    <span style={{ color: 'var(--text-secondary)', flexShrink: 0 }}>{t('settings.sharpening.title') || 'Doostření'}:</span>
                                    <strong style={{ color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{sharpenBadge}</strong>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                                    <BookmarkPlus size={13} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
                                    <span style={{ color: 'var(--text-secondary)', flexShrink: 0 }}>{t('modal.summary.watermark') || 'Vodoznak'}:</span>
                                    <strong style={{ color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{watermarkBadge}</strong>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                                    <Globe size={13} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
                                    <span style={{ color: 'var(--text-secondary)', flexShrink: 0 }}>{t('settings.naming.webOpt') || 'Web opt.'}:</span>
                                    <strong style={{ color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{webOptBadge}</strong>
                                </div>

                                {/* Šablona spanning 2 columns so long tokens never wrap or crush other items */}
                                <div style={{ gridColumn: 'span 2', display: 'flex', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                                    <FileText size={13} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
                                    <span style={{ color: 'var(--text-secondary)', flexShrink: 0 }}>{t('settings.naming.template') || 'Šablona'}:</span>
                                    <strong style={{ color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }} title={templateBadge}>{templateBadge}</strong>
                                </div>

                                {/* Persistent Storage location info */}
                                <div style={{
                                    gridColumn: 'span 2',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    paddingTop: '8px',
                                    marginTop: '2px',
                                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                                    color: 'var(--text-secondary)',
                                    fontSize: '10.5px'
                                }}>
                                    <HardDrive size={12} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
                                    <span style={{ flexShrink: 0 }}>{t('profiles.storageLabel') || 'Úložiště profilů'}:</span>
                                    <strong style={{ color: 'var(--text-primary)', flexShrink: 0 }}>webpsize_profiles.json</strong>
                                    <span style={{ opacity: 0.65, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>({t('profiles.storageHint') || 'uživatelská data aplikace'})</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Actions Footer */}
                    <div
                        style={{
                            padding: '14px 20px',
                            borderTop: '1px solid var(--card-border)',
                            background: 'rgba(0, 0, 0, 0.18)',
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: '10px'
                        }}
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                padding: '8px 16px',
                                background: 'rgba(255, 255, 255, 0.05)',
                                border: '1px solid var(--card-border)',
                                borderRadius: '8px',
                                color: 'var(--text-primary)',
                                fontSize: '12px',
                                fontWeight: 500,
                                cursor: 'pointer',
                                transition: 'background 0.15s'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.09)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                            }}
                        >
                            {t('common.cancel') || 'Zrušit'}
                        </button>
                        <button
                            type="submit"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '8px 18px',
                                background: 'var(--accent-color)',
                                border: 'none',
                                borderRadius: '8px',
                                color: '#ffffff',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                boxShadow: '0 2px 8px var(--accent-glow)',
                                transition: 'opacity 0.15s'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.opacity = '0.9';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.opacity = '1';
                            }}
                        >
                            <Check size={14} />
                            <span>{t('common.save') || 'Uložit'}</span>
                        </button>
                    </div>
                </form>
            </div>

            {/* Duplicate Profile Warning Dialog (Application Styled Modal) */}
            {duplicateWarningProfile && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100vw',
                        height: '100vh',
                        zIndex: 100005,
                        background: 'rgba(0, 0, 0, 0.8)',
                        backdropFilter: 'blur(8px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '16px',
                        animation: 'fadeIn 0.15s ease-out',
                        boxSizing: 'border-box'
                    }}
                    onClick={() => setDuplicateWarningProfile(null)}
                >
                    <div
                        style={{
                            width: '100%',
                            maxWidth: '440px',
                            background: 'var(--bg-main)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '16px',
                            boxShadow: '0 24px 60px rgba(0, 0, 0, 0.7)',
                            overflow: 'hidden',
                            display: 'flex',
                            flexDirection: 'column',
                            animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                            position: 'relative'
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div
                            style={{
                                padding: '18px 20px',
                                borderBottom: '1px solid var(--card-border)',
                                background: 'rgba(255, 255, 255, 0.02)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between'
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div
                                    style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '10px',
                                        background: 'rgba(245, 158, 11, 0.12)',
                                        border: '1px solid rgba(245, 158, 11, 0.25)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: '#f59e0b'
                                    }}
                                >
                                    <AlertTriangle size={18} />
                                </div>
                                <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0, color: 'var(--text-primary)' }}>
                                    {t('profiles.duplicateTitle') || 'Duplikát profilu nelze vytvořit'}
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setDuplicateWarningProfile(null)}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--text-secondary)',
                                    cursor: 'pointer',
                                    padding: '6px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRadius: '6px'
                                }}
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Content */}
                        <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                                {t('profiles.duplicateDesc', { name: duplicateWarningProfile.name }) || (
                                    <>
                                        Nastavení, které se pokoušíte uložit, je na <strong>100 % totožné</strong> s již existujícím profilem <strong style={{ color: 'var(--accent-color)' }}>„{duplicateWarningProfile.name}“</strong>.
                                    </>
                                )}
                            </p>
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                                {t('profiles.duplicateHelp') || 'Vytváření duplicitních profilů se shodnými parametry není povoleno. Můžete použít stávající profil nebo upravit některé z nastavení (formát, rozměry, kvalitu, doostření či vodoznak).'}
                            </span>
                        </div>

                        {/* Footer */}
                        <div
                            style={{
                                padding: '14px 20px',
                                borderTop: '1px solid var(--card-border)',
                                background: 'rgba(0, 0, 0, 0.18)',
                                display: 'flex',
                                justifyContent: 'flex-end'
                            }}
                        >
                            <button
                                type="button"
                                onClick={() => setDuplicateWarningProfile(null)}
                                style={{
                                    padding: '8px 20px',
                                    background: 'var(--accent-color)',
                                    border: 'none',
                                    borderRadius: '8px',
                                    color: '#ffffff',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    boxShadow: '0 2px 8px var(--accent-glow)'
                                }}
                            >
                                {t('common.understood') || 'Rozumím'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    return createPortal(modalContent, document.body);
};

export default SaveProfileModal;
