import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLanguage } from '../../context/LanguageContext';
import { AlertTriangle, X, Check, RotateCcw } from 'lucide-react';

const UnsavedProfileChangesModal = ({
    isOpen,
    profile,
    differences = [],
    onSaveAndContinue,
    onDiscardAndContinue,
    onCancel
}) => {
    const { t } = useLanguage();

    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                onCancel();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                onSaveAndContinue();
            }
        };
        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
    }, [isOpen, onSaveAndContinue, onCancel]);

    if (!isOpen || !profile || typeof document === 'undefined') return null;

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
            onClick={onCancel}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '460px',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '16px',
                    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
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
                        <div>
                            <h3 style={{ fontSize: '15px', fontWeight: 600, margin: 0, color: 'var(--text-primary)' }}>
                                {t('profiles.unsavedModalTitle') || 'Neuložené změny v profilu'}
                            </h3>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onCancel}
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
                        title={t('common.close') || 'Zavřít'}
                    >
                        <X size={16} />
                    </button>
                </div>

                {/* Content */}
                <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-primary)', lineHeight: 1.5 }}>
                        {t('profiles.unsavedModalDesc', { name: profile.name }) || (
                            <>
                                V profilu <strong style={{ color: 'var(--accent-color)' }}>„{profile.name}“</strong> máte neuložené změny nastavení.
                            </>
                        )}
                    </p>

                    {/* List of exact changes */}
                    {Array.isArray(differences) && differences.length > 0 && (
                        <div style={{
                            background: 'rgba(255, 255, 255, 0.03)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '8px',
                            padding: '10px 14px',
                            maxHeight: '140px',
                            overflowY: 'auto',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '6px'
                        }}>
                            <div style={{ fontSize: '10.5px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                                {t('profiles.changedSettings') || 'Provedené změny'}:
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                                {differences.map((diff, idx) => (
                                    <div key={idx} style={{ fontSize: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                                        <span style={{ color: 'var(--text-secondary)' }}>{diff.label}:</span>
                                        <span style={{ color: 'var(--text-primary)', fontFamily: 'monospace', fontSize: '11.5px' }}>
                                            <span style={{ opacity: 0.6 }}>{diff.from}</span>
                                            <span style={{ margin: '0 5px', color: 'var(--text-secondary)' }}>→</span>
                                            <strong style={{ color: 'var(--accent-color)' }}>{diff.to}</strong>
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                        {t('profiles.unsavedModalHelp') || 'Přejete si provést uložení aktuálních změn do tohoto profilu před přepnutím, nebo změny zahodit?'}
                    </span>
                </div>

                {/* Footer */}
                <div
                    style={{
                        padding: '14px 20px',
                        borderTop: '1px solid var(--card-border)',
                        background: 'rgba(0, 0, 0, 0.18)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        flexWrap: 'wrap'
                    }}
                >
                    <button
                        type="button"
                        onClick={onCancel}
                        style={{
                            padding: '8px 14px',
                            background: 'rgba(255, 255, 255, 0.05)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '8px',
                            color: 'var(--text-secondary)',
                            fontSize: '12px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'background 0.15s'
                        }}
                    >
                        {t('common.cancel') || 'Zrušit'}
                    </button>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <button
                            type="button"
                            onClick={onDiscardAndContinue}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '8px 13px',
                                background: 'rgba(239, 68, 68, 0.12)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                borderRadius: '8px',
                                color: '#f87171',
                                fontSize: '12px',
                                fontWeight: 500,
                                cursor: 'pointer',
                                transition: 'opacity 0.15s'
                            }}
                        >
                            <RotateCcw size={12} />
                            <span>{t('profiles.discardChanges') || 'Zahodit změny'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={onSaveAndContinue}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '5px',
                                padding: '8px 16px',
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
                            <Check size={13} strokeWidth={2.5} />
                            <span>{t('profiles.saveAndContinue') || 'Uložit a pokračovat'}</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    return createPortal(modalContent, document.body);
};

export default UnsavedProfileChangesModal;

