import React, { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { Trash2, X, AlertTriangle, FileImage } from 'lucide-react';
import { toFileUrl } from '../utils/fileUrl';

const isRawOrHeic = (p) => {
    if (!p || typeof p !== 'string') return false;
    return /\.(nef|nrw|cr2|cr3|crw|arw|dng|raf|rw2|orf|pef|srw|erf|mrw|heic|heif)$/i.test(p);
};

const ConfirmDeleteModal = ({ pendingDelete, onConfirm, onCancel }) => {
    const { t } = useLanguage();
    const [thumbSrc, setThumbSrc] = React.useState(null);
    const [imgError, setImgError] = React.useState(false);

    // Close on Escape, confirm on Enter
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

    const isMultiple = pendingDelete?.type === 'multiple' || (Array.isArray(pendingDelete?.files) && pendingDelete?.files.length > 1);
    const count = isMultiple ? (pendingDelete?.indices?.length || pendingDelete?.files?.length || 0) : 1;
    const singleFile = !isMultiple ? (pendingDelete?.file || (pendingDelete?.files && pendingDelete?.files[0])) : null;

    const formatBytes = (bytes) => {
        if (!bytes || bytes === 0) return '0 B';
        const k = 1024;
        const dm = 1;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
    };

    useEffect(() => {
        setImgError(false);
        if (!singleFile) {
            setThumbSrc(null);
            return;
        }

        const isSpecial = singleFile.path && isRawOrHeic(singleFile.path);

        if (isSpecial && window.electron?.browserGetThumbnail) {
            window.electron.browserGetThumbnail(singleFile.path, singleFile.mtime, singleFile.size, false)
                .then(res => {
                    if (res?.dataUrl) {
                        setThumbSrc(res.dataUrl);
                    } else {
                        setImgError(true);
                    }
                })
                .catch(() => setImgError(true));
        } else {
            const src = singleFile.path
                ? toFileUrl(singleFile.path)
                : (singleFile.preview || null);
            setThumbSrc(src);
        }
    }, [singleFile?.path, singleFile?.preview]);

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
                background: 'rgba(0, 0, 0, 0.75)',
                backdropFilter: 'blur(6px)',
                zIndex: 1000,
                animation: 'fadeIn 0.2s ease-out',
                padding: '16px'
            }}
            onClick={onCancel}
        >
            <div
                style={{
                    width: '440px',
                    maxWidth: '92vw',
                    background: 'var(--bg-main)',
                    border: '1px solid rgba(255, 255, 255, 0.12)',
                    borderRadius: '16px',
                    padding: '24px',
                    position: 'relative',
                    boxShadow: '0 25px 60px rgba(0, 0, 0, 0.65)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '18px'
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
                    <X size={18} />
                </button>

                {/* Header with Danger Icon */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{
                        width: '42px',
                        height: '42px',
                        borderRadius: '12px',
                        background: 'rgba(239, 68, 68, 0.15)',
                        border: '1px solid rgba(239, 68, 68, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#ef4444',
                        flexShrink: 0
                    }}>
                        <Trash2 size={22} />
                    </div>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {isMultiple
                                ? (t('modal.deleteConfirm.titleMultiple') || 'Odebrat vybrané z fronty')
                                : (t('modal.deleteConfirm.title') || 'Odebrat fotografii z fronty')}
                        </h3>
                        <p style={{ margin: '3px 0 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>
                            {isMultiple
                                ? (t('modal.deleteConfirm.questionMultiple', { count }) || `Opravdu chcete odebrat ${count} vybraných fotografií z fronty?`)
                                : (t('modal.deleteConfirm.questionSingle') || 'Opravdu chcete odebrat tuto fotografii z fronty?')}
                        </p>
                    </div>
                </div>

                {/* Single File Card Info */}
                {!isMultiple && singleFile && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid var(--card-border)',
                        borderRadius: '10px',
                        padding: '10px 14px'
                    }}>
                        <div style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '8px',
                            background: '#18181b',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            overflow: 'hidden',
                            flexShrink: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            {thumbSrc && !imgError ? (
                                <img
                                    src={thumbSrc}
                                    alt={singleFile.name}
                                    onError={() => {
                                        if (window.electron?.browserGetThumbnail && singleFile?.path) {
                                            window.electron.browserGetThumbnail(singleFile.path, singleFile.mtime, singleFile.size, false)
                                                .then(res => {
                                                    if (res?.dataUrl) {
                                                        setThumbSrc(res.dataUrl);
                                                    } else {
                                                        setImgError(true);
                                                    }
                                                })
                                                .catch(() => setImgError(true));
                                        } else {
                                            setImgError(true);
                                        }
                                    }}
                                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                />
                            ) : (
                                <FileImage size={22} color="var(--text-secondary)" />
                            )}
                        </div>
                        <div style={{ minWidth: 0, flex: 1 }}>
                            <div style={{
                                fontSize: '13px',
                                fontWeight: 500,
                                color: 'var(--text-primary)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis'
                            }} title={singleFile.name}>
                                {singleFile.name}
                            </div>
                            <div style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                                {singleFile.width && singleFile.height ? `${singleFile.width} × ${singleFile.height} px • ` : ''}
                                {formatBytes(singleFile.size)}
                            </div>
                        </div>
                    </div>
                )}

                {/* Multiple files preview indicator */}
                {isMultiple && (
                    <div style={{
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid var(--card-border)',
                        borderRadius: '10px',
                        padding: '12px 14px',
                        fontSize: '13px',
                        color: 'var(--text-primary)'
                    }}>
                        <span>{t('modal.deleteConfirm.countBadge', { count }) || `Celkem vybráno k odebrání: ${count} fotografií`}</span>
                    </div>
                )}

                {/* Safe notice: disk is untouched */}
                <div style={{
                    fontSize: '11.5px',
                    color: 'var(--text-secondary)',
                    opacity: 0.85,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                }}>
                    <span>💡</span>
                    <span>{t('modal.deleteConfirm.safeNote') || 'Původní soubor na vašem disku zůstane nedotčen, bude pouze odebrán z fronty.'}</span>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                    <button
                        type="button"
                        onClick={onCancel}
                        style={{
                            padding: '8px 16px',
                            borderRadius: '8px',
                            background: 'rgba(255, 255, 255, 0.08)',
                            border: '1px solid var(--card-border)',
                            color: 'var(--text-primary)',
                            fontSize: '13px',
                            fontWeight: 500,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.14)')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)')}
                    >
                        {t('modal.deleteConfirm.cancelBtn') || 'Zrušit'}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        style={{
                            padding: '8px 18px',
                            borderRadius: '8px',
                            background: '#ef4444',
                            border: 'none',
                            color: '#ffffff',
                            fontSize: '13px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            boxShadow: '0 4px 12px rgba(239, 68, 68, 0.35)',
                            transition: 'all 0.15s ease'
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#dc2626')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = '#ef4444')}
                    >
                        <Trash2 size={15} />
                        <span>{t('modal.deleteConfirm.confirmBtn') || 'Odebrat z fronty'}</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDeleteModal;
