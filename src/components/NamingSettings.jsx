import React, { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { FileText, Globe, Sparkles, HelpCircle, RotateCcw } from 'lucide-react';
import { getFilenamePreview, normalizeTemplateTokens, localizeTemplateTokens } from '../utils/filenameUtils';
import Tooltip from './ui/Tooltip';

const TOKENS = [
    { id: 'name', cz: '{název}', en: '{name}', aliases: ['{name}', '{název}', '{nazev}'], labelKey: 'settings.naming.tokenName', fallback: 'Název' },
    { id: 'width', cz: '{šířka}', en: '{width}', aliases: ['{width}', '{šířka}', '{sirka}'], labelKey: 'settings.naming.tokenWidth', fallback: 'Šířka' },
    { id: 'height', cz: '{výška}', en: '{height}', aliases: ['{height}', '{výška}', '{vyska}'], labelKey: 'settings.naming.tokenHeight', fallback: 'Výška' },
    { id: 'format', cz: '{formát}', en: '{format}', aliases: ['{format}', '{formát}'], labelKey: 'settings.naming.tokenFormat', fallback: 'Formát' },
    { id: 'date', cz: '{datum}', en: '{date}', aliases: ['{date}', '{datum}'], labelKey: 'settings.naming.tokenDate', fallback: 'Datum' },
    { id: 'counter', cz: '{počítadlo}', en: '{counter}', aliases: ['{counter}', '{počítadlo}', '{pocitadlo}', '{číslo}', '{cislo}'], labelKey: 'settings.naming.tokenCounter', fallback: 'Počítadlo' }
];

const NamingSettings = ({
    template = '{name}',
    onTemplateChange,
    webOptimization = false,
    onWebOptimizationChange,
    format = 'webp',
    formats = null,
    sampleWidth = 1920,
    sampleHeight = 1080
}) => {
    const { t, language } = useLanguage();
    const isCs = language === 'cs';
    const defaultTemplate = isCs ? '{název}' : '{name}';

    // Automatically synchronize template tokens with current language
    useEffect(() => {
        if (!template || typeof template !== 'string') return;
        const localized = localizeTemplateTokens(template, language);
        if (localized !== template && onTemplateChange) {
            onTemplateChange(localized);
        }
    }, [language, template, onTemplateChange]);

    const handleToggleToken = (tokenObj) => {
        const current = template || '';
        const tokenToAdd = isCs ? tokenObj.cz : tokenObj.en;
        const matchingAlias = tokenObj.aliases.find(alias => current.toLowerCase().includes(alias.toLowerCase()));

        if (matchingAlias) {
            // Remove token cleanly and clean up any dangling separators
            let next = current;
            const escaped = matchingAlias.replace(/[{}]/g, '\\$&');
            next = next.replace(new RegExp(`_${escaped}`, 'gi'), '');
            next = next.replace(new RegExp(`${escaped}_`, 'gi'), '');
            next = next.replace(new RegExp(`-${escaped}`, 'gi'), '');
            next = next.replace(new RegExp(`${escaped}-`, 'gi'), '');
            next = next.replace(new RegExp(` ${escaped}`, 'gi'), '');
            next = next.replace(new RegExp(`${escaped} `, 'gi'), '');
            next = next.replace(new RegExp(escaped, 'gi'), '');
            onTemplateChange(next);
        } else {
            // Append token
            const next = current ? `${current}_${tokenToAdd}` : tokenToAdd;
            onTemplateChange(next);
        }
    };

    const activeFormats = Array.isArray(formats) && formats.length > 0 ? formats : [format || 'webp'];

    const previewNames = activeFormats.map(fmt => ({
        fmt,
        name: getFilenamePreview({
            template: template || defaultTemplate,
            webOptimization,
            sampleName: t('settings.naming.sampleName') || (isCs ? 'Ukázková Fotka Léto 2026' : 'Sample Photo Summer 2026'),
            sampleWidth,
            sampleHeight,
            format: fmt,
            counter: 1
        })
    }));

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Template Input */}
            <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <FileText size={12} className="text-accent" />
                        {t('settings.naming.templateTitle') || 'Šablona názvu souboru'}
                    </label>
                    <Tooltip text={t('settings.naming.help') || 'Kliknutím na štítky níže vložíte proměnné do šablony. Formát a přípona se doplní automaticky.'}>
                        <HelpCircle size={13} style={{ color: 'var(--text-secondary)', opacity: 0.7, cursor: 'help' }} />
                    </Tooltip>
                </div>

                <div style={{ position: 'relative' }}>
                    <input
                        type="text"
                        value={template}
                        onChange={(e) => onTemplateChange(e.target.value)}
                        placeholder={defaultTemplate}
                        style={{
                            width: '100%',
                            padding: '8px 12px',
                            background: 'var(--card-bg)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '8px',
                            color: 'var(--text-primary)',
                            fontSize: '12px',
                            fontFamily: 'monospace',
                            outline: 'none',
                            boxSizing: 'border-box'
                        }}
                    />
                </div>

                {/* Token Chips */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px', marginTop: '7px' }}>
                    {TOKENS.map((tokenObj) => {
                        const isUsed = tokenObj.aliases.some(alias => template && template.toLowerCase().includes(alias.toLowerCase()));
                        const displayToken = isCs ? tokenObj.cz : tokenObj.en;
                        return (
                            <button
                                key={tokenObj.id}
                                type="button"
                                onClick={() => handleToggleToken(tokenObj)}
                                title={isUsed
                                    ? (t('settings.naming.removeToken', { token: displayToken }) || `Odebrat proměnnou ${displayToken}`)
                                    : (t('settings.naming.insertToken', { token: displayToken }) || `Vložit proměnnou ${displayToken}`)}
                                style={{
                                    padding: '4px 8px',
                                    borderRadius: '5px',
                                    border: isUsed ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                                    background: isUsed ? 'rgba(58, 134, 255, 0.16)' : 'var(--card-bg)',
                                    color: isUsed ? 'var(--accent-color)' : 'var(--text-secondary)',
                                    fontSize: '11px',
                                    fontWeight: isUsed ? 600 : 500,
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    boxShadow: isUsed ? '0 0 6px var(--accent-glow)' : 'none',
                                    transition: 'all 0.15s ease'
                                }}
                                onMouseEnter={(e) => {
                                    if (!isUsed) {
                                        e.currentTarget.style.borderColor = 'var(--accent-color)';
                                        e.currentTarget.style.color = 'var(--text-primary)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!isUsed) {
                                        e.currentTarget.style.borderColor = 'var(--card-border)';
                                        e.currentTarget.style.color = 'var(--text-secondary)';
                                    }
                                }}
                            >
                                <span style={{ fontWeight: 700, fontSize: '11px' }}>{isUsed ? '✕' : '+'}</span>
                                <code>{displayToken}</code>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Live Preview Box with Natural Word Wrapping & Inline Quick Reset Button */}
            <div
                style={{
                    padding: '8px 12px',
                    background: 'var(--btn-subtle-bg, rgba(0, 0, 0, 0.04))',
                    border: '1px dashed var(--card-border)',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '5px',
                    fontSize: '11px',
                    color: 'var(--text-secondary)'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
                    <Sparkles size={13} className="text-accent" style={{ flexShrink: 0 }} />
                    <span style={{ fontWeight: 600, fontSize: '11px' }}>{t('settings.naming.preview') || 'Náhled'}:</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', width: '100%' }}>
                    {previewNames.map(({ fmt, name }, index) => (
                        <div key={fmt} style={{ display: 'flex', alignItems: 'stretch', gap: '6px', width: '100%' }}>
                            {previewNames.length > 1 && (
                                <span style={{ fontSize: '9px', fontWeight: 600, color: 'var(--accent-color)', minWidth: '32px', display: 'flex', alignItems: 'center' }}>
                                    {fmt === 'jpeg' ? 'JPG' : fmt.toUpperCase()}:
                                </span>
                            )}
                            <code
                                style={{
                                    flex: 1,
                                    color: 'var(--text-primary)',
                                    fontWeight: 600,
                                    background: 'var(--card-bg)',
                                    border: '1px solid var(--card-border)',
                                    padding: '4px 8px',
                                    borderRadius: '5px',
                                    whiteSpace: 'normal',
                                    wordBreak: 'break-all',
                                    overflowWrap: 'anywhere',
                                    lineHeight: '1.45',
                                    fontSize: '11px',
                                    fontFamily: 'monospace',
                                    boxSizing: 'border-box',
                                    minWidth: 0
                                }}
                            >
                                {name}
                            </code>

                            {/* Quick Reset Button adjacent to preview row */}
                            {index === 0 && (
                                <Tooltip text={t('settings.naming.resetTemplate')} position="left">
                                    <button
                                        type="button"
                                        onClick={() => onTemplateChange(defaultTemplate)}
                                        disabled={normalizeTemplateTokens(template) === '{name}'}
                                        aria-label={t('settings.naming.resetTemplate')}
                                        style={{
                                            width: '28px',
                                            minHeight: '26px',
                                            padding: 0,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            background: 'var(--card-bg)',
                                            border: '1px solid var(--card-border)',
                                            borderRadius: '5px',
                                            color: normalizeTemplateTokens(template) === '{name}' ? 'var(--text-secondary)' : 'var(--text-primary)',
                                            opacity: normalizeTemplateTokens(template) === '{name}' ? 0.35 : 0.85,
                                            cursor: normalizeTemplateTokens(template) === '{name}' ? 'not-allowed' : 'pointer',
                                            transition: 'all 0.15s ease',
                                            flexShrink: 0
                                        }}
                                        onMouseEnter={(e) => {
                                            if (normalizeTemplateTokens(template) !== '{name}') {
                                                e.currentTarget.style.opacity = '1';
                                                e.currentTarget.style.borderColor = 'var(--accent-color)';
                                                e.currentTarget.style.color = 'var(--accent-color)';
                                                e.currentTarget.style.background = 'var(--card-hover)';
                                            }
                                        }}
                                        onMouseLeave={(e) => {
                                            if (normalizeTemplateTokens(template) !== '{name}') {
                                                e.currentTarget.style.opacity = '0.85';
                                                e.currentTarget.style.borderColor = 'var(--card-border)';
                                                e.currentTarget.style.color = 'var(--text-primary)';
                                                e.currentTarget.style.background = 'var(--card-bg)';
                                            }
                                        }}
                                    >
                                        <RotateCcw size={13} />
                                    </button>
                                </Tooltip>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Web Optimization Toggle */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    background: 'var(--btn-subtle-bg, rgba(0, 0, 0, 0.03))',
                    border: '1px solid var(--card-border)',
                    borderRadius: '8px'
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Globe size={14} className="text-accent" />
                    <div>
                        <div style={{ fontSize: '11.5px', fontWeight: 600, color: 'var(--text-primary)' }}>
                            {t('settings.naming.webOptTitle') || 'Optimalizace názvů pro web'}
                        </div>
                        <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)' }}>
                            {t('settings.naming.webOptDesc') || 'Malá písmena, bez diakritiky, pomlčky místo mezer (SEO friendly)'}
                        </div>
                    </div>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <input
                        type="checkbox"
                        checked={webOptimization}
                        onChange={(e) => onWebOptimizationChange(e.target.checked)}
                        style={{
                            width: '16px',
                            height: '16px',
                            accentColor: 'var(--accent-color)',
                            cursor: 'pointer'
                        }}
                    />
                </label>
            </div>
        </div>
    );
};

export default NamingSettings;
