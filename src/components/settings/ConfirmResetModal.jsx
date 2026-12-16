import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../../context/LanguageContext';
import { RotateCcw, X, AlertTriangle, CheckCircle, ShieldCheck } from 'lucide-react';

const ConfirmResetModal = ({ onConfirm, onCancel }) => {
    const { t } = useLanguage();

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                onCancel();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                onConfirm();
            }
        };
        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, [onConfirm, onCancel]);

    const resetList = t('settingsView.confirmReset.willResetList');
    const willResetItems = Array.isArray(resetList) ? resetList : [
        'Jazyk rozhraní (Čeština)',
        'Barevné téma (Systémové)',
        'Výchozí režim při spuštění (Rychlá konverze)',
        'Pravidla exportu (Kolize: Přejmenovat, Otevírání složky: Zapnuto)'
    ];

    const keepList = t('settingsView.confirmReset.willKeepList');
    const willKeepItems = Array.isArray(keepList) ? keepList : [
        'Veškerá hodnocení fotografií (databáze zůstává nedotčena)',
        'Rozpracovaná fronta souborů v Rychlé konverzi',
        'Poslední otevřená složka i výběry v Prohlížeči fotografií',
        'Všechny vaše fotografie a exportované soubory na disku'
    ];

    const modalContent = (
        <div
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                width: '100vw',
                height: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'rgba(0, 0, 0, 0.72)',
                backdropFilter: 'blur(6px)',
                zIndex: 100000,
                animation: 'fadeIn 0.2s ease-out',
                padding: '16px',
                boxSizing: 'border-box'
            }}
            onClick={onCancel}
        >
            <div
                className="wp-modal-scroll"
                style={{
                    width: '100%',
                    maxWidth: '480px',
                    maxHeight: '100%',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '16px',
                    boxShadow: '0 20px 48px rgba(0, 0, 0, 0.45)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflowX: 'hidden',
                    overflowY: 'auto',
                    animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                    position: 'relative'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div style={{
                    padding: '18px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: '1px solid var(--card-border)',
                    background: 'rgba(255, 255, 255, 0.02)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div style={{
                            width: '34px',
                            height: '34px',
                            borderRadius: '8px',
                            background: 'rgba(239, 68, 68, 0.12)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#ef4444'
                        }}>
                            <RotateCcw size={18} />
                        </div>
                        <div>
                            <h3 style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: 'var(--text-primary)' }}>
                                {t('settingsView.confirmReset.title') || 'Obnovit výchozí nastavení?'}
                            </h3>
                        </div>
                    </div>
                    <button
                        onClick={onCancel}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            padding: '6px',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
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
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Content */}
                <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                        {t('settingsView.confirmReset.desc') || 'Tato akce selektivně obnoví globální předvolby aplikace do továrního stavu.'}
                    </p>

                    {/* What Will Reset */}
                    <div style={{
                        background: 'rgba(239, 68, 68, 0.06)',
                        border: '1px solid rgba(239, 68, 68, 0.2)',
                        borderRadius: '10px',
                        padding: '12px 14px'
                    }}>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#f87171', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '8px' }}>
                            {t('settingsView.confirmReset.willResetTitle') || 'Co bude obnoveno do výchozího stavu:'}
                        </div>
                        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            {willResetItems.map((item, idx) => (
                                <li key={idx} style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ color: '#ef4444', fontWeight: 'bold' }}>•</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* What Will Stay Safe */}
                    <div style={{
                        background: 'rgba(16, 185, 129, 0.06)',
                        border: '1px solid rgba(16, 185, 129, 0.2)',
                        borderRadius: '10px',
                        padding: '12px 14px'
                    }}>
                        <div style={{ fontSize: '11px', fontWeight: 700, color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <ShieldCheck size={14} />
                            <span>{t('settingsView.confirmReset.willKeepTitle') || 'Co zůstane 100% zachováno:'}</span>
                        </div>
                        <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '5px' }}>
                            {willKeepItems.map((item, idx) => (
                                <li key={idx} style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <span style={{ color: '#10b981', fontWeight: 'bold' }}>✓</span>
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div style={{
                    padding: '14px 20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    gap: '10px',
                    borderTop: '1px solid var(--card-border)',
                    background: 'rgba(0, 0, 0, 0.15)'
                }}>
                    <button
                        type="button"
                        onClick={onCancel}
                        style={{
                            padding: '8px 16px',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid var(--card-border)',
                            color: 'var(--text-secondary)',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.color = 'var(--text-primary)';
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.color = 'var(--text-secondary)';
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                        }}
                    >
                        {t('settingsView.confirmReset.cancelBtn') || 'Zrušit'}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        style={{
                            padding: '8px 18px',
                            background: '#ef4444',
                            border: 'none',
                            color: '#ffffff',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            boxShadow: '0 2px 10px rgba(239, 68, 68, 0.35)',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.background = '#dc2626';
                            e.currentTarget.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = '#ef4444';
                            e.currentTarget.style.transform = 'translateY(0)';
                        }}
                    >
                        <RotateCcw size={14} />
                        <span>{t('settingsView.confirmReset.confirmBtn') || 'Obnovit nastavení'}</span>
                    </button>
                </div>
            </div>
        </div>
    );

    return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
};

export default ConfirmResetModal;
