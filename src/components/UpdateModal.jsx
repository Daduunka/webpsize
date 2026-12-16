import React, { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { X, Download, RefreshCw, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';

// "What's new" text from webpsize.eu admin: one line = one bullet (leading -, •, * are dropped)
const noteLines = (text) =>
    String(text || '')
        .split(/\r?\n/)
        .map((l) => l.replace(/^\s*[-•*–]\s*/, '').trim())
        .filter(Boolean);

const mb = (bytes) => (bytes / (1024 * 1024)).toFixed(bytes >= 100 * 1024 * 1024 ? 0 : 1);

/**
 * mode 'available': new version found → what's new, download progress, restart to install
 * mode 'updated':   shown once after the app started in the new version
 */
const UpdateModal = ({ mode, info, status, onClose, onSkip, onDownload, onInstall, onOpenWeb }) => {
    const { t, language } = useLanguage();
    const phase = status?.phase;
    const busy = phase === 'installing';

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape' && !busy) onClose(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose, busy]);

    if (!info) return null;
    const notes = noteLines(language === 'en' ? info.notes?.en : info.notes?.cs);
    const version = info.latest || info.version;

    const btn = (primary) => ({
        minHeight: '36px',
        padding: '0 16px',
        borderRadius: '9px',
        border: primary ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
        background: primary ? 'var(--accent-color)' : 'transparent',
        color: primary ? '#ffffff' : 'var(--text-secondary)',
        fontSize: '13px',
        fontWeight: primary ? 600 : 500,
        fontFamily: 'inherit',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '7px'
    });

    let title, subtitle, Icon = Sparkles;
    if (mode === 'updated') {
        Icon = CheckCircle2;
        title = t('updateModal.updatedTitle', { version });
        subtitle = t('updateModal.updatedDesc');
    } else if (phase === 'error') {
        Icon = AlertCircle;
        title = t('updateModal.failedTitle');
        subtitle = t('updateModal.failedDesc');
    } else if (phase === 'ready' || phase === 'installing') {
        Icon = CheckCircle2;
        title = t('updateModal.readyTitle', { version });
        subtitle = busy ? t('updateModal.installingDesc') : t('updateModal.readyDesc');
    } else {
        title = t('updateModal.availableTitle', { version });
        subtitle = t('updateModal.availableDesc', { current: info.current });
    }

    const showProgress = mode !== 'updated' && phase === 'downloading';
    const percent = Math.max(0, Math.min(100, status?.percent || 0));

    return (
        <div
            style={{
                position: 'fixed', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(0, 0, 0, 0.7)', backdropFilter: 'blur(5px)', zIndex: 1100, animation: 'fadeIn 0.2s ease-out'
            }}
            onClick={() => { if (!busy) onClose(); }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="update-modal-title"
                style={{
                    width: '480px', maxWidth: '92vw', maxHeight: '86vh', display: 'flex', flexDirection: 'column',
                    background: 'var(--bg-main)', border: '1px solid var(--card-border)', borderRadius: '16px',
                    padding: '24px', position: 'relative', boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
                    animation: 'scaleUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {!busy && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label={t('updateModal.close')}
                        style={{ position: 'absolute', top: '14px', right: '14px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '6px', display: 'flex' }}
                    >
                        <X size={16} />
                    </button>
                )}

                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', paddingRight: '24px' }}>
                    <div style={{
                        width: '40px', height: '40px', flex: '0 0 40px', borderRadius: '11px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: phase === 'error' && mode !== 'updated' ? 'rgba(239, 68, 68, 0.12)' : 'rgba(56, 189, 248, 0.12)',
                        color: phase === 'error' && mode !== 'updated' ? '#f87171' : 'var(--accent-color)'
                    }}>
                        <Icon size={20} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <h2 id="update-modal-title" style={{ margin: 0, fontSize: '17px', fontWeight: 600, color: 'var(--text-primary)' }}>{title}</h2>
                        <p style={{ margin: '4px 0 0', fontSize: '13px', lineHeight: 1.45, color: 'var(--text-secondary)' }}>{subtitle}</p>
                    </div>
                </div>

                {notes.length > 0 && phase !== 'error' && (
                    <div style={{ marginTop: '18px', overflowY: 'auto', minHeight: 0 }}>
                        <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                            {t('updateModal.whatsNew')}
                        </div>
                        <ul style={{ margin: 0, paddingLeft: '18px', fontSize: '13px', lineHeight: 1.5, color: 'var(--text-primary)' }}>
                            {notes.map((line, i) => <li key={i} style={{ marginBottom: '4px' }}>{line}</li>)}
                        </ul>
                    </div>
                )}

                {showProgress && (
                    <div style={{ marginTop: '20px' }} aria-live="polite">
                        <div
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={percent}
                            style={{ height: '8px', borderRadius: '999px', background: 'var(--card-border)', overflow: 'hidden' }}
                        >
                            <div style={{ width: `${percent}%`, height: '100%', background: 'var(--accent-color)', borderRadius: '999px', transition: 'width 0.25s ease' }} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '8px', fontSize: '12px', color: 'var(--text-secondary)', fontVariantNumeric: 'tabular-nums' }}>
                            <span>{status?.preparing ? t('updateModal.preparing') : t('updateModal.downloading')}</span>
                            <span>
                                {status?.total ? `${mb(status.received || 0)} / ${mb(status.total)} MB · ` : ''}{percent} %
                            </span>
                        </div>
                    </div>
                )}

                {mode !== 'updated' && phase === 'error' && status?.error && (
                    <p style={{ margin: '14px 0 0', fontSize: '12px', color: 'var(--text-secondary)', fontFamily: 'ui-monospace, monospace' }}>{status.error}</p>
                )}

                {mode !== 'updated' && (phase === 'ready') && (
                    <p style={{ margin: '16px 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>{t('updateModal.readyHint')}</p>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '22px', flexWrap: 'wrap' }}>
                    {mode === 'updated' && (
                        <button type="button" style={btn(true)} onClick={onClose} autoFocus>{t('updateModal.ok')}</button>
                    )}

                    {mode !== 'updated' && phase === 'error' && (
                        <>
                            <button type="button" style={btn(false)} onClick={onClose}>{t('updateModal.later')}</button>
                            <button type="button" style={btn(false)} onClick={onDownload}><RefreshCw size={14} />{t('updateModal.retry')}</button>
                            <button type="button" style={btn(true)} onClick={onOpenWeb}><Download size={14} />{t('updateModal.openWeb')}</button>
                        </>
                    )}

                    {mode !== 'updated' && phase === 'downloading' && (
                        <button type="button" style={btn(false)} onClick={onClose}>{t('updateModal.hide')}</button>
                    )}

                    {mode !== 'updated' && phase === 'ready' && (
                        <>
                            <button type="button" style={btn(false)} onClick={onClose}>{t('updateModal.installLater')}</button>
                            <button type="button" style={btn(true)} onClick={onInstall} autoFocus><RefreshCw size={14} />{t('updateModal.restart')}</button>
                        </>
                    )}

                    {mode !== 'updated' && phase === 'installing' && (
                        <button type="button" style={{ ...btn(true), opacity: 0.7, cursor: 'default' }} disabled><RefreshCw size={14} />{t('updateModal.installing')}</button>
                    )}

                    {mode !== 'updated' && !['error', 'downloading', 'ready', 'installing'].includes(phase) && (
                        <>
                            <button type="button" style={btn(false)} onClick={onClose}>{t('updateModal.decline')}</button>
                            {info.canAutoInstall ? (
                                <button type="button" style={btn(true)} onClick={onDownload} autoFocus><Download size={14} />{t('updateModal.updateNow')}</button>
                            ) : (
                                <button type="button" style={btn(true)} onClick={onOpenWeb} autoFocus><Download size={14} />{t('updateModal.openWeb')}</button>
                            )}
                        </>
                    )}
                </div>

                {mode !== 'updated' && !info.canAutoInstall && !['downloading', 'ready', 'installing'].includes(phase) && phase !== 'error' && (
                    <p style={{ margin: '14px 0 0', fontSize: '12px', color: 'var(--text-secondary)' }}>
                        {t(`updateModal.manual.${info.manualReason || 'other'}`) || t('updateModal.manual.other')}
                    </p>
                )}
            </div>
        </div>
    );
};

export default UpdateModal;
