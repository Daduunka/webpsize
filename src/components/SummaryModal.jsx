import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { X, FileImage, Settings, Image as ImageIcon, ArrowRight, Zap, FolderOutput, Crosshair } from 'lucide-react';

const SummaryModal = ({ settings, fileCount, onConfirm, onCancel, previewData, sourceFolderCount = 1, hasFolderBatch = false }) => {
    const { t } = useLanguage();

    // Multi-format detection
    const rawFormats = Array.isArray(settings?.formats) && settings.formats.length > 0
        ? settings.formats
        : [settings?.format || 'webp'];
    const activeFormats = [];
    for (const f of rawFormats) {
        const norm = (f === 'jpg') ? 'jpeg' : f;
        if (['webp', 'jpeg', 'png', 'avif'].includes(norm) && !activeFormats.includes(norm)) {
            activeFormats.push(norm);
        }
    }
    if (activeFormats.length === 0) activeFormats.push('webp');

    const isMulti = Boolean(settings?.isMultiFormat && activeFormats.length > 1);
    const formatsCount = isMulti ? activeFormats.length : 1;
    const totalOutputFiles = fileCount * formatsCount;

    const getFormatBadgeLabel = (fmt) => {
        if (fmt === 'jpeg' || fmt === 'jpg') return 'JPG';
        if (fmt === 'webp') return 'WebP';
        if (fmt === 'avif') return 'AVIF';
        if (fmt === 'png') return 'PNG';
        return fmt.toUpperCase();
    };

    const previewFormat = (settings?.format === 'jpeg' || settings?.format === 'jpg')
        ? 'JPG'
        : (settings?.format ? settings.format.toUpperCase() : 'WebP');

    // Pluralization helpers
    const getImagesLabel = (count) => {
        if (count === 1) return t('modal.summary.image1') || 'obrázek';
        if (count >= 2 && count <= 4) return t('modal.summary.imagesFew') || 'obrázky';
        return t('modal.summary.images') || 'obrázků';
    };

    const getOutputFilesLabel = (count) => {
        if (count === 1) return t('modal.summary.outputFiles1') || 'výstupní soubor';
        if (count >= 2 && count <= 4) return t('modal.summary.outputFiles24') || 'výstupní soubory';
        return t('modal.summary.outputFiles') || 'výstupních souborů';
    };

    // Estimated output size – use real preview size if available
    const getEstSizePerFile = () => {
        if (previewData && previewData.size) {
            const kb = Math.round(previewData.size / 1024);
            return kb > 1000 ? `~${(kb / 1024).toFixed(1)} MB` : `~${kb} KB`;
        }
        return null;
    };

    const getEstSizeTotal = () => {
        if (previewData && previewData.size && fileCount > 0) {
            const totalBytes = previewData.size * fileCount * formatsCount;
            const totalKb = Math.round(totalBytes / 1024);
            return totalKb > 1000 ? `~${(totalKb / 1024).toFixed(1)} MB` : `~${totalKb} KB`;
        }
        return null;
    };

    const estSizePerFile = getEstSizePerFile();
    const estSizeTotal = getEstSizeTotal();

    const formatLabel = settings?.format ? settings.format.toUpperCase() : 'WebP';
    const filesLabel = `${fileCount} ${getImagesLabel(fileCount)}`;
    const row1Value = isMulti && formatsCount > 1
        ? `${filesLabel} (${totalOutputFiles} ${getOutputFilesLabel(totalOutputFiles)})`
        : filesLabel;

    const items = [
        {
            icon: <FileImage size={18} className="text-accent" />,
            label: t('modal.summary.fileCount'),
            value: row1Value
        },
        {
            icon: <Settings size={18} className="text-accent" />,
            alignTop: isMulti,
            label: isMulti
                ? `${t('modal.summary.outputSettings')} · ${t('modal.summary.multiFormatTag', { count: activeFormats.length }) || `Multi-výběr (${activeFormats.length} formáty)`}`
                : t('modal.summary.outputSettings'),
            value: isMulti ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '4px' }}>
                    {activeFormats.map(fmt => {
                        const name = getFormatBadgeLabel(fmt);
                        const q = settings?.sizeMode === 'targetSize'
                            ? (t('modal.summary.targetSize', { size: settings?.targetFileSizeKB || 150 }) || `cíl ${settings?.targetFileSizeKB || 150} KB`)
                            : (fmt === 'png'
                                ? (t('common.lossless') || 'Lossless')
                                : `${(settings?.formatQualities && settings.formatQualities[fmt] !== undefined) ? settings.formatQualities[fmt] : (settings?.quality || 80)}%`);
                        return (
                            <span
                                key={fmt}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '2px 8px',
                                    borderRadius: '6px',
                                    background: 'rgba(56, 189, 248, 0.12)',
                                    border: '1px solid rgba(56, 189, 248, 0.28)',
                                    fontSize: '11.5px',
                                    fontWeight: 600
                                }}
                            >
                                <span style={{ color: 'var(--accent-color)', fontWeight: 700 }}>{name}</span>
                                <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{q}</span>
                            </span>
                        );
                    })}
                </div>
            ) : (
                settings?.sizeMode === 'targetSize'
                    ? `${formatLabel}, ${t('modal.summary.targetSize', { size: settings?.targetFileSizeKB || 150 }) || `cíl ${settings?.targetFileSizeKB || 150} KB`}`
                    : `${formatLabel}, ${settings?.quality}%`
            )
        },
        ...(estSizePerFile ? [{
            icon: <Zap size={18} className="text-accent" />,
            alignTop: isMulti,
            label: isMulti
                ? (t('modal.summary.estSizePerFileMulti', { format: previewFormat }) || `Odhad na soubor · náhled (${previewFormat})`)
                : (t('modal.summary.estSizePerFile') || 'Odhad na soubor · podle aktivní fotky'),
            value: estSizePerFile,
            note: isMulti
                ? (t('modal.summary.estSizeNoteMulti', { format: previewFormat, count: totalOutputFiles }) || `Odhad vychází z náhledu (${previewFormat}) pro všech ${totalOutputFiles} výstupních souborů.`)
                : (t('modal.summary.estSizeNote') || null)
        }] : []),
        ...(estSizeTotal && (totalOutputFiles > 1) ? [{
            icon: <Zap size={18} style={{ opacity: 0.5 }} className="text-accent" />,
            label: isMulti
                ? (t('modal.summary.estSizeTotalMulti', { count: totalOutputFiles }) || `Odhadovaná celková velikost (${totalOutputFiles} souborů)`)
                : (t('modal.summary.estSizeTotal') || 'Odhadovaná celková velikost'),
            value: estSizeTotal,
            isSecondary: true
        }] : []),
        {
            icon: <ImageIcon size={18} className="text-accent" />,
            label: t('modal.summary.resolution'),
            value: settings?.socialPreset
                ? `${settings.socialPreset.name || 'Sociální sítě'} (${settings.socialPreset.width} × ${settings.socialPreset.height} px)`
                : (settings?.resize ? `Max ${settings.maxSize}px` : t('modal.summary.originalSize'))
        },
        {
            icon: <Crosshair size={18} className="text-accent" />,
            label: t('modal.summary.sharpening') || 'Ostření po zmenšení',
            value: settings?.sharpeningEnabled
                ? (t('modal.summary.sharpeningOn', { strength: settings.sharpeningStrength || 15 }) || `Zapnuto  ·  síla ${settings.sharpeningStrength || 15}`)
                : (t('modal.summary.off') || 'Vypnuto')
        },
        {
            icon: <ArrowRight size={18} className="text-accent" />,
            label: t('modal.summary.watermark'),
            value: settings?.watermark?.enabled
                ? (settings.watermark.type === 'text' ? t('modal.summary.textSign') : t('modal.summary.logo'))
                : t('modal.summary.off'),
            // Logo mode without a chosen file exports no watermark at all – say so before the batch starts
            ...(settings?.watermark?.enabled && settings.watermark.type !== 'text' && !settings.watermark.imagePath ? {
                note: t('modal.summary.logoMissing') || 'Logo není vybrané – vodoznak se do fotek nevloží.',
                noteColor: 'var(--warning-color, #e67e22)'
            } : {})
        },
        {
            icon: <FolderOutput size={18} className="text-accent" />,
            label: t('modal.summary.outputMode') || 'Výstupní složka',
            value: sourceFolderCount > 1
                ? (settings?.useCustomFolderOutput && settings?.outputDir
                    ? (settings?.createSubfolder
                        ? `${t('modal.summary.outputSmartMultiCustom', { count: sourceFolderCount }) || `Do cíle (${sourceFolderCount} složek)`} → ${settings.outputDir.split(/[/\\]/).slice(-2).join('/')} / ${t('modal.summary.folderNamePlaceholder') || '[Název]'} - WebPsize`
                        : `${t('modal.summary.outputSmartMultiCustomDirect', { count: sourceFolderCount }) || `Přímo do cíle (${sourceFolderCount} složek)`} → ${settings.outputDir.split(/[/\\]/).slice(-2).join('/')}`)
                    : (t('modal.summary.outputSmartMultiBeside', { count: sourceFolderCount }) || `Vedle původních složek (${sourceFolderCount} složek)`))
                : (hasFolderBatch
                    ? (settings?.outputDir
                        ? (settings?.createSubfolder
                            ? `${settings.outputDir.split(/[/\\]/).slice(-2).join('/')} / ${t('modal.summary.folderNamePlaceholder') || '[Název]'} - WebPsize`
                            : `${settings.outputDir.split(/[/\\]/).slice(-2).join('/')} (${t('modal.summary.outputDirect') || 'přímo do složky'})`)
                        : (t('modal.summary.outputBesideOriginalFolder') || 'Vedle původní složky jako [Název] - WebPsize'))
                    : (settings?.outputDir
                        ? (settings?.createSubfolder
                            ? `${settings.outputDir.split(/[/\\]/).slice(-2).join('/')} / Export WebPsize`
                            : `${settings.outputDir.split(/[/\\]/).slice(-2).join('/')} (${t('modal.summary.outputDirect') || 'přímo do složky'})`)
                        : (t('modal.summary.outputBesideOriginal') || 'Vedle původních souborů / Export WebPsize'))),
            note: settings?.openOutputFolder !== false
                ? (t('modal.summary.openFolderYes') || 'Po dokončení: složka se automaticky otevře')
                : (t('modal.summary.openFolderNo') || 'Po dokončení: složka se neotevře'),
            noteColor: settings?.openOutputFolder !== false ? '#38bdf8' : 'var(--text-secondary)'
        },
    ];

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(0, 0, 0, 0.7)',
            backdropFilter: 'blur(5px)',
            zIndex: 1000,
            padding: '16px',
            boxSizing: 'border-box',
            animation: 'fadeIn 0.2s ease-out'
        }} onClick={onCancel}>
            <div style={{
                width: '420px',
                maxWidth: '92vw',
                // Small windows (e.g. 1366×768 at 125 %): keep title and buttons visible, scroll the list instead.
                maxHeight: '100%',
                display: 'flex',
                flexDirection: 'column',
                boxSizing: 'border-box',
                background: 'var(--bg-main)',
                border: '1px solid var(--card-border)',
                borderRadius: '16px',
                padding: '24px',
                position: 'relative',
                boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                animation: 'scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }} onClick={e => e.stopPropagation()}>

                <button
                    onClick={onCancel}
                    style={{
                        position: 'absolute',
                        top: '16px',
                        right: '16px',
                        background: 'none',
                        border: 'none',
                        color: 'var(--text-secondary)',
                        cursor: 'pointer',
                        padding: '4px'
                    }}>
                    <X size={20} />
                </button>

                <h2 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '20px', color: 'var(--text-primary)', flexShrink: 0, paddingRight: '28px' }}>
                    {t('modal.summary.title')}
                </h2>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px', flex: '1 1 auto', minHeight: 0, overflowY: 'auto' }}>
                    {items.map((item, index) => (
                        <div key={index} style={{
                            display: 'flex',
                            alignItems: item.alignTop ? 'flex-start' : 'center',
                            gap: '12px',
                            background: item.isSecondary ? 'rgba(255,255,255,0.02)' : 'var(--card-bg)',
                            padding: '10px 12px',
                            borderRadius: '8px',
                            opacity: item.isSecondary ? 0.75 : 1,
                            border: item.isSecondary ? '1px dashed var(--card-border)' : 'none'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: item.alignTop ? '2px' : 0 }}>
                                {item.icon}
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
                                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{item.label}</span>
                                <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-primary)' }}>{item.value}</div>
                                {item.note && (
                                    <span style={{
                                        fontSize: '10.5px',
                                        color: item.noteColor || 'var(--text-secondary)',
                                        marginTop: '2px',
                                        opacity: item.noteColor ? 0.95 : 0.7
                                    }}>
                                        {item.note}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                <div style={{ display: 'flex', gap: '12px', flexShrink: 0 }}>
                    <button
                        onClick={onCancel}
                        style={{
                            flex: 1,
                            padding: '12px',
                            borderRadius: '8px',
                            border: '1px solid var(--card-border)',
                            background: 'transparent',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: 500,
                            transition: 'all 0.2s'
                        }}
                        onMouseEnter={e => e.target.style.background = 'rgba(255,255,255,0.05)'}
                        onMouseLeave={e => e.target.style.background = 'transparent'}
                    >
                        {t('app.actions.cancel')}
                    </button>
                    <button
                        onClick={onConfirm}
                        style={{
                            flex: 1,
                            padding: '12px',
                            borderRadius: '8px',
                            border: 'none',
                            background: 'var(--accent-color)',
                            color: 'black',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: 600,
                            boxShadow: '0 4px 12px var(--accent-glow)'
                        }}
                    >
                        {t('app.actions.confirm')}
                    </button>
                </div>

            </div>
            <style>{`
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes scaleUp { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
            `}</style>
        </div>
    );
};

export default SummaryModal;
