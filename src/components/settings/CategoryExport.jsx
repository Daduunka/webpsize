import React, { useState, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { ShieldAlert, FolderOutput, Trash2, Copy, BookmarkPlus, Plus, Sparkles, FileText, Sliders, Upload, Download } from 'lucide-react';
import NamingSettings from '../NamingSettings';
import SaveProfileModal from '../profile/SaveProfileModal';
import ConfirmDeleteProfileModal from '../profile/ConfirmDeleteProfileModal';
import { normalizeTemplateTokens, localizeTemplateTokens } from '../../utils/filenameUtils';

const CategoryExport = ({
    settings,
    onUpdateSetting,
    appPreferences,
    onUpdateAppPreference,
    customProfiles = [],
    onApplyProfile,
    onCreateProfile,
    onDeleteProfile,
    onDuplicateProfile,
    onExportProfiles,
    onImportProfiles
}) => {
    const { t, language } = useLanguage();
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [profileToDelete, setProfileToDelete] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileInputChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const parsed = JSON.parse(evt.target.result);
                const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.profiles) ? parsed.profiles : null);
                if (list && onImportProfiles) {
                    onImportProfiles(list);
                }
            } catch (err) {
                console.error("JSON parse error:", err);
            }
        };
        reader.readAsText(file);
        e.target.value = '';
    };

    const cardStyle = {
        background: 'var(--card-bg)',
        border: '1px solid var(--card-border)',
        borderRadius: '12px',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '24px',
        flexWrap: 'wrap'
    };

    const labelContainerStyle = {
        flex: '1 1 240px',
        minWidth: 0
    };

    const titleStyle = {
        fontSize: '13px',
        fontWeight: 600,
        color: 'var(--text-primary)',
        marginBottom: '3px'
    };

    const descStyle = {
        fontSize: '12px',
        color: 'var(--text-secondary)',
        lineHeight: 1.4,
        margin: 0
    };

    const handleDeleteClick = (profile) => {
        setProfileToDelete(profile);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* 1. Filename Collision */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Copy size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.export.collisionTitle') || 'Při kolizi názvů souborů'}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.export.collisionDesc') || 'Určuje postup, pokud v cílové složce již existuje soubor se stejným názvem.'}</p>
                </div>
                <div>
                    <select
                        value={settings?.filenameCollision || 'rename'}
                        onChange={(e) => onUpdateSetting('filenameCollision', e.target.value)}
                        style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid var(--card-border)',
                            color: 'var(--text-primary)',
                            borderRadius: '8px',
                            padding: '7px 12px',
                            fontSize: '12px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            outline: 'none'
                        }}
                    >
                        <option value="rename" style={{ background: 'var(--bg-main)', color: 'var(--text-primary)' }}>
                            {t('settingsView.export.collisionRename') || 'Přejmenovat (_1)'}
                        </option>
                        <option value="skip" style={{ background: 'var(--bg-main)', color: 'var(--text-primary)' }}>
                            {t('settingsView.export.collisionSkip') || 'Přeskočit'}
                        </option>
                        <option value="overwrite" style={{ background: 'var(--bg-main)', color: 'var(--text-primary)' }}>
                            {t('settingsView.export.collisionOverwrite') || 'Přepsat'}
                        </option>
                    </select>
                </div>
            </div>

            {/* Size Mode (Quality vs Target Size) */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Sliders size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settings.sizeMode.title') || 'Režim velikosti'}</span>
                    </div>
                    <p style={descStyle}>{t('settings.sizeMode.settingsDesc') || 'Volba mezi kompresí procentuální kvalitou nebo hledáním cílové velikosti souboru.'}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <select
                        value={settings?.sizeMode || 'quality'}
                        onChange={(e) => onUpdateSetting('sizeMode', e.target.value)}
                        style={{
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid var(--card-border)',
                            color: 'var(--text-primary)',
                            borderRadius: '8px',
                            padding: '7px 12px',
                            fontSize: '12px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            outline: 'none'
                        }}
                    >
                        <option value="quality" style={{ background: 'var(--bg-main)', color: 'var(--text-primary)' }}>
                            {t('settings.sizeMode.qualityMode') || 'Kvalita v procentech'}
                        </option>
                        <option value="targetSize" style={{ background: 'var(--bg-main)', color: 'var(--text-primary)' }}>
                            {t('settings.sizeMode.targetSizeMode') || 'Cílová velikost souboru'}
                        </option>
                    </select>
                    {settings?.sizeMode === 'targetSize' && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <input
                                type="number"
                                min={1}
                                max={50000}
                                step={1}
                                value={settings?.targetFileSizeKB || 150}
                                onChange={(e) => {
                                    const raw = e.target.value;
                                    const val = raw === '' ? 1 : Math.max(1, Math.min(50000, Number(raw) || 1));
                                    onUpdateSetting('targetFileSizeKB', val);
                                }}
                                style={{
                                    width: '75px',
                                    background: 'rgba(255, 255, 255, 0.05)',
                                    border: '1px solid var(--card-border)',
                                    borderRadius: '8px',
                                    padding: '7px 8px',
                                    color: 'var(--text-primary)',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    outline: 'none',
                                    textAlign: 'center'
                                }}
                            />
                            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>KB</span>
                        </div>
                    )}
                </div>
            </div>

            {/* 2. Filename Template & Web Optimization (Phase 4) */}
            <div style={{
                background: 'var(--card-bg)',
                border: '1px solid var(--card-border)',
                borderRadius: '12px',
                padding: '16px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <FileText size={15} className="text-accent" />
                    <div>
                        <span style={titleStyle}>{t('settings.naming.title') || 'Pojmenování výstupních souborů'}</span>
                        <p style={descStyle}>{t('settings.naming.help') || 'Pravidla pro tvorbu názvů souborů při exportu.'}</p>
                    </div>
                </div>

                <NamingSettings
                    template={settings?.filenameTemplate || (language === 'cs' ? '{název}' : '{name}')}
                    onTemplateChange={(val) => onUpdateSetting('filenameTemplate', val)}
                    webOptimization={Boolean(settings?.webOptimization)}
                    onWebOptimizationChange={(val) => onUpdateSetting('webOptimization', val)}
                    format={settings?.format || 'webp'}
                    sampleWidth={settings?.resize ? settings?.maxSize : 1920}
                    sampleHeight={1080}
                />
            </div>

            {/* 3. Open Output Folder */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FolderOutput size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.export.openFolderTitle') || 'Otevřít cílovou složku po exportu'}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.export.openFolderDesc') || 'Po dokončení otevře výstupní složku ve Finderu / Průzkumníku (platí pro 1 exportní složku).'}</p>
                </div>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
                        <input
                            type="checkbox"
                            checked={settings?.openOutputFolder !== false}
                            onChange={(e) => onUpdateSetting('openOutputFolder', e.target.checked)}
                            style={{
                                width: '18px',
                                height: '18px',
                                accentColor: 'var(--accent-color)',
                                cursor: 'pointer'
                            }}
                        />
                    </label>
                </div>
            </div>

            {/* 4. Clear Queue */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Trash2 size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.export.clearQueueTitle') || 'Vyčistit frontu po dokončení'}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.export.clearQueueDesc') || 'Automaticky vyprázdnit seznam souborů v Rychlé konverzi po úspěšném dokončení dávky.'}</p>
                </div>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
                        <input
                            type="checkbox"
                            checked={!!settings?.clearQueue}
                            onChange={(e) => onUpdateSetting('clearQueue', e.target.checked)}
                            style={{
                                width: '18px',
                                height: '18px',
                                accentColor: 'var(--accent-color)',
                                cursor: 'pointer'
                            }}
                        />
                    </label>
                </div>
            </div>

            {/* 5. Upscaling Guard Warning */}
            <div style={cardStyle}>
                <div style={labelContainerStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <ShieldAlert size={14} className="text-accent" />
                        <span style={titleStyle}>{t('settingsView.export.upscaleTitle') || 'Upscaling Guard – Upozornění před zvětšováním'}</span>
                    </div>
                    <p style={descStyle}>{t('settingsView.export.upscaleDesc') || 'Zobrazit bezpečnostní dialog před exportem, pokud jsou ve frontě fotky s menším rozlišením než cílový limit.'}</p>
                </div>
                <div>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', gap: '10px' }}>
                        <input
                            type="checkbox"
                            checked={appPreferences?.upscaleWarningEnabled !== false}
                            onChange={(e) => onUpdateAppPreference('upscaleWarningEnabled', e.target.checked)}
                            style={{
                                width: '18px',
                                height: '18px',
                                accentColor: 'var(--accent-color)',
                                cursor: 'pointer'
                            }}
                        />
                    </label>
                </div>
            </div>

            {/* 6. Custom Export Profiles Management */}
            <div style={{
                background: 'var(--card-bg)',
                border: '1px solid var(--card-border)',
                borderRadius: '12px',
                padding: '16px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <BookmarkPlus size={16} className="text-accent" />
                        <div>
                            <span style={titleStyle}>{t('profiles.title') || 'Vlastní exportní profily'}</span>
                            <p style={descStyle}>{t('profiles.subtitle') || 'Uložené konfigurace pro rychlé přepínání mezi zakázkami.'}</p>
                        </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".json,application/json"
                            style={{ display: 'none' }}
                            onChange={handleFileInputChange}
                        />

                        <button
                            type="button"
                            onClick={() => {
                                if (window.electron?.importProfilesDialog && onImportProfiles) {
                                    onImportProfiles();
                                } else {
                                    fileInputRef.current?.click();
                                }
                            }}
                            title={t('profiles.importTooltip') || 'Importovat profily ze záložního JSON souboru'}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '6px 11px',
                                background: 'rgba(255, 255, 255, 0.04)',
                                border: '1px solid var(--card-border)',
                                borderRadius: '7px',
                                color: 'var(--text-primary)',
                                fontSize: '11.5px',
                                fontWeight: 500,
                                cursor: 'pointer',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            <Upload size={13} className="text-accent" />
                            <span>{t('profiles.import') || 'Importovat'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => onExportProfiles && onExportProfiles()}
                            disabled={customProfiles.length === 0}
                            title={t('profiles.exportTooltip') || 'Exportovat všechny profily do záložního JSON souboru'}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '6px 11px',
                                background: 'rgba(255, 255, 255, 0.04)',
                                border: '1px solid var(--card-border)',
                                borderRadius: '7px',
                                color: customProfiles.length === 0 ? 'var(--text-secondary)' : 'var(--text-primary)',
                                fontSize: '11.5px',
                                fontWeight: 500,
                                cursor: customProfiles.length === 0 ? 'not-allowed' : 'pointer',
                                opacity: customProfiles.length === 0 ? 0.45 : 1,
                                transition: 'all 0.15s ease'
                            }}
                        >
                            <Download size={13} className="text-accent" />
                            <span>{t('profiles.export') || 'Exportovat'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setIsCreateModalOpen(true)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '6px 12px',
                                background: 'var(--accent-color)',
                                border: 'none',
                                borderRadius: '7px',
                                color: '#fff',
                                fontSize: '11.5px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                boxShadow: '0 2px 6px var(--accent-glow)'
                            }}
                        >
                            <Plus size={13} />
                            <span>{t('profiles.saveAsNew') || 'Uložit jako profil…'}</span>
                        </button>
                    </div>
                </div>

                {customProfiles.length === 0 ? (
                    <div style={{
                        padding: '24px 16px',
                        textAlign: 'center',
                        color: 'var(--text-secondary)',
                        background: 'rgba(255, 255, 255, 0.02)',
                        borderRadius: '8px',
                        border: '1px dashed var(--card-border)',
                        fontSize: '12px'
                    }}>
                        <BookmarkPlus size={24} style={{ opacity: 0.3, margin: '0 auto 8px auto', display: 'block' }} />
                        {t('profiles.empty') || 'Zatím nemáte vytvořen žádný vlastní profil.'}
                    </div>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {customProfiles.map(p => {
                            const isCurrent = settings?.presetId === p.id;
                            const ps = p.settings || {};
                            return (
                                <div
                                    key={p.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '10px 14px',
                                        background: isCurrent ? 'rgba(58, 134, 255, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                                        border: isCurrent ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                                        borderRadius: '8px',
                                        gap: '12px',
                                        flexWrap: 'wrap'
                                    }}
                                >
                                    <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                                                {p.name}
                                            </span>
                                            {isCurrent && (
                                                <span style={{
                                                    fontSize: '9.5px',
                                                    padding: '1px 6px',
                                                    borderRadius: '10px',
                                                    background: 'var(--accent-color)',
                                                    color: '#fff',
                                                    fontWeight: 600
                                                }}>
                                                    {t('settingsView.export.active') || 'Aktivní'}
                                                </span>
                                            )}
                                        </div>
                                        <div style={{ display: 'flex', gap: '6px', marginTop: '4px', flexWrap: 'wrap' }}>
                                            <span style={{ fontSize: '10.5px', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.05)', padding: '1px 6px', borderRadius: '4px' }}>
                                                {(Array.isArray(ps.formats) && ps.formats.length > 0 ? ps.formats : [ps.format || 'webp'])
                                                    .map(f => (f === 'jpeg' ? 'JPG' : String(f).toUpperCase())).join(' + ')}{' '}
                                                {ps.sizeMode === 'targetSize'
                                                    ? `≤ ${ps.targetFileSizeKB || 150} KB`
                                                    : `${ps.quality || 80}%`}
                                            </span>
                                            {ps.resize && (
                                                <span style={{ fontSize: '10.5px', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.05)', padding: '1px 6px', borderRadius: '4px' }}>
                                                    {ps.maxSize || 2000} px
                                                </span>
                                            )}
                                            {ps.watermark?.enabled && (
                                                <span style={{ fontSize: '10.5px', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.05)', padding: '1px 6px', borderRadius: '4px' }}>
                                                    {t('modal.summary.watermark') || 'Vodoznak'} {ps.watermark.type === 'image' ? '(Logo)' : `(${ps.watermark.text || 'Text'})`}
                                                </span>
                                            )}
                                            {ps.sharpeningEnabled && (
                                                <span style={{ fontSize: '10.5px', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.05)', padding: '1px 6px', borderRadius: '4px' }}>
                                                    {t('settingsView.export.sharpeningStrength', { strength: ps.sharpeningStrength || 15 }) || `Doostření ${ps.sharpeningStrength || 15}%`}
                                                </span>
                                            )}
                                            {ps.filenameTemplate && normalizeTemplateTokens(ps.filenameTemplate) !== '{name}' && (
                                                <span style={{ fontSize: '10.5px', color: 'var(--text-secondary)', background: 'rgba(255,255,255,0.05)', padding: '1px 6px', borderRadius: '4px', fontFamily: 'monospace' }}>
                                                    {localizeTemplateTokens(ps.filenameTemplate, language)}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <button
                                            type="button"
                                            onClick={() => onApplyProfile && onApplyProfile(p)}
                                            disabled={isCurrent}
                                            style={{
                                                padding: '5px 10px',
                                                background: isCurrent ? 'rgba(255, 255, 255, 0.05)' : 'var(--btn-subtle-bg)',
                                                border: '1px solid var(--card-border)',
                                                borderRadius: '6px',
                                                color: isCurrent ? 'var(--text-secondary)' : 'var(--text-primary)',
                                                fontSize: '11px',
                                                fontWeight: 500,
                                                cursor: isCurrent ? 'default' : 'pointer'
                                            }}
                                        >
                                            {isCurrent ? (t('profiles.applied') || 'Vybráno') : (t('profiles.apply') || 'Použít')}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onDuplicateProfile && onDuplicateProfile(p.id)}
                                            title={t('profiles.duplicate') || 'Duplikovat profil'}
                                            style={{
                                                padding: '5px 8px',
                                                background: 'var(--btn-subtle-bg)',
                                                border: '1px solid var(--card-border)',
                                                borderRadius: '6px',
                                                color: 'var(--text-secondary)',
                                                fontSize: '11px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <Copy size={13} />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteClick(p)}
                                            title={t('profiles.delete') || 'Smazat profil'}
                                            style={{
                                                padding: '5px 8px',
                                                background: 'var(--btn-subtle-bg)',
                                                border: '1px solid var(--card-border)',
                                                borderRadius: '6px',
                                                color: '#ef4444',
                                                fontSize: '11px',
                                                cursor: 'pointer'
                                            }}
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Modal for saving current settings as a profile */}
            <SaveProfileModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onSave={(name, s) => onCreateProfile && onCreateProfile(name, s)}
                currentSettings={settings}
                customProfiles={customProfiles}
            />

            {/* In-app custom styled modal for confirming profile deletion */}
            <ConfirmDeleteProfileModal
                profile={profileToDelete}
                onConfirm={() => {
                    if (onDeleteProfile && profileToDelete) {
                        onDeleteProfile(profileToDelete.id);
                    }
                    setProfileToDelete(null);
                }}
                onCancel={() => setProfileToDelete(null)}
            />
        </div>
    );
};

export default CategoryExport;
