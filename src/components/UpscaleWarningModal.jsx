import React, { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { X, AlertTriangle, ShieldCheck, ArrowRight, MinusCircle } from 'lucide-react';

const UpscaleWarningModal = ({ files, targetSize, onConfirm, onExclude, onCancel }) => {
    const { t, language } = useLanguage();

    // Close on Escape key
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                onCancel();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onCancel]);

    if (!files || files.length === 0) return null;

    const count = files.length;
    const isCzech = language === 'cs';

    const subtitleText = isCzech
        ? (count === 1
            ? '1 soubor má menší rozlišení než cílová hodnota'
            : count >= 2 && count <= 4
                ? `${count} soubory mají menší rozlišení než cílová hodnota`
                : `${count} souborů má menší rozlišení než cílová hodnota`)
        : (t('modal.upscale.subtitle', { count }) || `${count} files have lower resolution than target`);

    const excludeText = isCzech
        ? (count === 1
            ? 'Vyjmout 1 soubor z exportu'
            : count >= 2 && count <= 4
                ? `Vyjmout ${count} soubory z exportu`
                : `Vyjmout ${count} souborů z exportu`)
        : (t('modal.upscale.exclude', { count }) || `Exclude (${count}) from export`);

    return (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(0, 0, 0, 0.72)',
                backdropFilter: 'blur(6px)',
                zIndex: 1000,
                animation: 'fadeIn 0.2s ease-out',
                padding: '16px'
            }}
            onClick={onCancel}
        >
            <div
                style={{
                    width: '500px',
                    maxWidth: '94vw',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '16px',
                    padding: '24px',
                    position: 'relative',
                    boxShadow: '0 25px 60px rgba(0,0,0,0.55)',
                    animation: 'scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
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
                        padding: '4px',
                        borderRadius: '6px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transition: 'color 0.2s'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--text-primary)')}
                    onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-secondary)')}
                    title={t('common.close') || 'Zavřít'}
                >
                    <X size={20} />
                </button>

                {/* Header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingRight: '28px' }}>
                    <div
                        style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '10px',
                            background: 'rgba(245, 158, 11, 0.12)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#f59e0b',
                            flexShrink: 0
                        }}
                    >
                        <AlertTriangle size={22} />
                    </div>
                    <div>
                        <h2 style={{ fontSize: '18px', fontWeight: 600, margin: 0, color: 'var(--text-primary)' }}>
                            {t('modal.upscale.title') || 'Upozornění na menší rozlišení'}
                        </h2>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            {subtitleText}
                        </div>
                    </div>
                </div>

                {/* Explanation Card */}
                <div style={{
                    background: 'var(--card-bg)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '10px',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    fontSize: '12.5px',
                    lineHeight: 1.5,
                    color: 'var(--text-secondary)'
                }}>
                    <ShieldCheck size={18} style={{ color: 'var(--accent-color)', flexShrink: 0, marginTop: '2px' }} />
                    <span>
                        {t('modal.upscale.desc') || 'Aplikace zabraňuje umělému zvětšování (upscalingu), aby nedošlo k rozostření a degradaci kvality. Tyto soubory budou zkonvertovány v původním maximálním rozlišení bez zvětšení.'}
                    </span>
                </div>

                {/* Affected Files List */}
                <div>
                    <div style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        color: 'var(--text-secondary)',
                        marginBottom: '8px'
                    }}>
                        {t('modal.upscale.affectedFiles') || 'Dotčené soubory:'}
                    </div>

                    <div style={{
                        maxHeight: '140px',
                        overflowY: 'auto',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                        paddingRight: '4px'
                    }}>
                        {files.map((file, idx) => {
                            const origDim = `${file.width || '?'}×${file.height || '?'}`;
                            return (
                                <div key={idx} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '8px 12px',
                                    borderRadius: '8px',
                                    background: 'rgba(255, 255, 255, 0.03)',
                                    border: '1px solid var(--card-border)',
                                    fontSize: '12px'
                                }}>
                                    <span style={{
                                        color: 'var(--text-primary)',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        whiteSpace: 'nowrap',
                                        maxWidth: '60%'
                                    }} title={file.name}>
                                        {file.name}
                                    </span>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f59e0b', fontSize: '11.5px', flexShrink: 0 }}>
                                        <span>{origDim} px</span>
                                        <ArrowRight size={12} style={{ opacity: 0.6 }} />
                                        <span style={{ color: 'var(--accent-color)', fontWeight: 500 }}>{origDim} px</span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Footer Action Buttons */}
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    marginTop: '4px',
                    paddingTop: '6px'
                }}>
                    {/* Zrušit */}
                    <button
                        onClick={onCancel}
                        style={{
                            flex: 0.8,
                            padding: '11px 14px',
                            background: 'transparent',
                            border: '1px solid var(--card-border)',
                            color: 'var(--text-secondary)',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'all 0.2s',
                            textAlign: 'center'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                            e.currentTarget.style.color = 'var(--text-primary)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'transparent';
                            e.currentTarget.style.color = 'var(--text-secondary)';
                        }}
                    >
                        {t('common.cancel') || 'Zrušit'}
                    </button>

                    {/* Vyjmout z exportu (X) */}
                    {onExclude && (
                        <button
                            onClick={() => onExclude(files)}
                            style={{
                                flex: 1.3,
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '6px',
                                padding: '11px 12px',
                                borderRadius: '8px',
                                border: '1px solid var(--card-border)',
                                background: 'rgba(255, 255, 255, 0.04)',
                                color: 'var(--text-primary)',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: 500,
                                transition: 'all 0.2s',
                                whiteSpace: 'nowrap'
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                                e.currentTarget.style.borderColor = 'var(--accent-color)';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                                e.currentTarget.style.borderColor = 'var(--card-border)';
                            }}
                        >
                            <MinusCircle size={15} className="text-accent" />
                            <span>{excludeText}</span>
                        </button>
                    )}

                    {/* Pokračovat v exportu */}
                    <button
                        onClick={onConfirm}
                        style={{
                            flex: 1.3,
                            padding: '11px 16px',
                            background: 'var(--accent-color)',
                            border: 'none',
                            color: 'black',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            boxShadow: '0 4px 12px var(--accent-glow)',
                            transition: 'all 0.2s',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            whiteSpace: 'nowrap'
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.filter = 'brightness(1.08)')}
                        onMouseLeave={(e) => (e.currentTarget.style.filter = 'none')}
                    >
                        {t('modal.upscale.continue') || 'Pokračovat v exportu'}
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

export default UpscaleWarningModal;
