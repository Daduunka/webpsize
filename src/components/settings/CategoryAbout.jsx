import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Globe, Coffee, Keyboard, HelpCircle, Info, Check, ShieldCheck, Zap, FolderSearch, Star, Sliders } from 'lucide-react';
import BrandMark from '../BrandMark';
import packageJson from '../../../package.json';

const CategoryAbout = () => {
    const { t } = useLanguage();
    const [subTab, setSubTab] = useState('about'); // 'about', 'shortcuts', 'help'
    const [activeChapter, setActiveChapter] = useState('start'); // 'start', 'fast', 'browser', 'ratings', 'exportSafety'

    const renderAbout = () => {
        const whatsNew = Array.isArray(t('modal.about.whatsNewList'))
            ? t('modal.about.whatsNewList')
            : [
                'Centrální sekce Nastavení sjednocující předvolby, pravidla exportu i nápovědu',
                'Tři rovnocenné sekce: Rychlá konverze, Prohlížeč fotografií a Nastavení',
                'Bezeztrátové přepínání režimů se zachováním fronty i načtených složek',
                'Upscaling Guard – bezpečnostní upozornění před exportem menších fotografií',
                'Prohlížeč fotografií s bleskovým hodnocením hvězdičkami a příznaky pro export',
                'Plovoucí tlačítko „Spustit konverzi“ ukotvené ve spodní části panelu',
                'Bezpečný selektivní reset s garantovaným zachováním veškerých hodnocení a souborů na disku'
            ];

        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {/* Branding Header Card */}
                <div style={{
                    background: 'var(--card-bg)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '12px',
                    padding: '24px',
                    textAlign: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    <BrandMark height={48} title="WebPsize" style={{ marginBottom: '14px' }} />
                    <h2 style={{ fontSize: '22px', fontWeight: 700, margin: 0, letterSpacing: '-0.5px' }}>
                        <span style={{ color: 'var(--text-primary)' }}>WebP</span>
                        <span style={{ color: 'var(--accent-color)', fontWeight: 300 }}>size</span>
                    </h2>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px', opacity: 0.9, fontWeight: 500 }}>
                        v{packageJson.version || '1.3.0'}
                    </span>
                    <p style={{ fontSize: '13px', lineHeight: '1.6', color: 'var(--text-secondary)', maxWidth: '520px', margin: '14px auto 0 auto' }}>
                        {t('modal.about.desc')}
                    </p>

                    {/* Author & Web Link */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginTop: '16px', flexWrap: 'wrap' }}>
                        <a
                            href="https://dakop.cz"
                            onClick={(e) => {
                                if (window.electron && window.electron.openExternal) {
                                    e.preventDefault();
                                    window.electron.openExternal("https://dakop.cz");
                                }
                            }}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                                color: 'var(--accent-color)',
                                textDecoration: 'none',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '12px',
                                fontWeight: 500,
                                background: 'rgba(255, 255, 255, 0.05)',
                                padding: '6px 14px',
                                borderRadius: '6px',
                                border: '1px solid var(--card-border)',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            <Globe size={13} /> dakop.cz
                        </a>

                        <button
                            type="button"
                            onClick={() => {
                                const url = "https://ko-fi.com/dakop";
                                if (window.electron && window.electron.openExternal) {
                                    window.electron.openExternal(url);
                                } else {
                                    window.open(url, '_blank');
                                }
                            }}
                            style={{
                                background: '#29abe0',
                                color: '#ffffff',
                                border: 'none',
                                borderRadius: '6px',
                                padding: '6px 14px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                boxShadow: '0 2px 8px rgba(41, 171, 224, 0.3)',
                                transition: 'all 0.15s ease'
                            }}
                        >
                            <Coffee size={14} />
                            <span>{t('modal.about.coffee') || 'Pozvi mě na kafe'}</span>
                        </button>
                    </div>
                </div>

                {/* Features Card */}
                <div style={{
                    background: 'var(--card-bg)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '12px',
                    padding: '16px 20px'
                }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '10px' }}>
                        {t('modal.about.featuresTitle') || 'Klíčové vlastnosti'}
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {[0, 1, 2, 3].map((idx) => (
                            <li key={idx} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                                <Check size={14} className="text-accent" />
                                <span>{t(`modal.about.features.${idx}`)}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Whats New Box */}
                <div style={{
                    background: 'rgba(var(--accent-rgb, 58, 134, 255), 0.06)',
                    border: '1px solid rgba(var(--accent-rgb, 58, 134, 255), 0.2)',
                    borderRadius: '12px',
                    padding: '16px 20px'
                }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--accent-color)', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: '10px' }}>
                        {t('modal.about.whatsNewTitle') || 'Novinky ve verzi 1.3.0'}
                    </div>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '7px' }}>
                        {whatsNew.map((item, i) => (
                            <li key={i} style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'flex-start', gap: '8px', lineHeight: '1.4' }}>
                                <span style={{ color: 'var(--accent-color)', fontWeight: 'bold' }}>•</span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        );
    };

    const renderShortcuts = () => {
        const isMac = typeof navigator !== 'undefined' && navigator.platform?.includes('Mac');
        const cmdKey = isMac ? 'Cmd ⌘' : 'Ctrl';

        const shortcutCategories = [
            {
                title: t('modal.shortcuts.generalTitle') || 'Obecné klávesové zkratky',
                items: [
                    { keys: [cmdKey, 'O'], desc: t('modal.shortcuts.addFiles') || 'Přidat soubory / složky' },
                    { keys: [cmdKey, 'Shift', 'O'], desc: t('modal.shortcuts.openFolder') || 'Otevřít složku' },
                    { keys: ['Esc'], desc: t('modal.shortcuts.closeModal') || 'Zavřít otevřené okno / dialog' }
                ]
            },
            {
                title: t('modal.shortcuts.fastTitle') || 'Rychlá konverze',
                items: [
                    { keys: [cmdKey, 'Enter'], desc: t('modal.shortcuts.start') || 'Spustit konverzi (souhrnný dialog)' },
                    { keys: [cmdKey, 'V'], desc: t('modal.shortcuts.paste') || 'Vložit obrázek ze schránky' },
                    { keys: [cmdKey, 'A'], desc: t('modal.shortcuts.selectAll') || 'Označit všechny položky ve frontě' },
                    { keys: ['Delete / Backspace'], desc: t('modal.shortcuts.remove') || 'Odebrat vybrané z fronty' },
                    { keys: [cmdKey, t('modal.shortcuts.keyClick') || 'Klik'], desc: t('modal.shortcuts.multiSelect') || 'Vícenásobný výběr jednotlivých fotek' },
                    { keys: ['Shift', t('modal.shortcuts.keyClick') || 'Klik'], desc: t('modal.shortcuts.rangeSelect') || 'Výběr souvislého rozsahu fotek' },
                    { keys: ['C'], desc: t('modal.shortcuts.cropToggle') || 'Otevřít / zavřít editor ořezu' },
                    { keys: ['Enter'], desc: t('modal.shortcuts.cropConfirm') || 'Potvrdit ořez (v editoru ořezu)' }
                ]
            },
            {
                title: t('modal.shortcuts.browserTitle') || 'Prohlížeč fotografií – ovládání a hodnocení',
                items: [
                    { keys: ['1', '2', '3', '4', '5'], desc: t('modal.shortcuts.rate1to5') || 'Hodnocení hvězdičkami (★ 1 až 5)' },
                    { keys: ['0'], desc: t('modal.shortcuts.rate0') || 'Smazat hodnocení snímku (0 ★)' },
                    { keys: [t('modal.shortcuts.keySpace') || 'Mezerník'], desc: t('modal.shortcuts.toggleSelect') || 'Vybrat / zrušit výběr pro export' },
                    { keys: ['Shift', t('modal.shortcuts.keyClick') || 'Klik'], desc: t('modal.shortcuts.browserRange') || 'Výběr rozsahu fotek' },
                    { keys: [cmdKey, 'A / D'], desc: t('modal.shortcuts.browserSelectAll') || 'Vybrat vše / zrušit výběr' },
                    { keys: ['P'], desc: t('modal.shortcuts.pick') || 'Označit fotografii příznakem Vybrat (Pick)' },
                    { keys: ['X'], desc: t('modal.shortcuts.reject') || 'Označit fotografii příznakem Odmítnout (Reject)' },
                    { keys: ['U'], desc: t('modal.shortcuts.unpick') || 'Zrušit příznak fotografie (Unflag)' },
                    { keys: ['6', '7', '8', '9'], desc: t('modal.shortcuts.colorLabels') || 'Barevný štítek: červená, žlutá, zelená, modrá' },
                    { keys: ['←', '→'], desc: t('modal.shortcuts.navArrows') || 'Předchozí / následující fotografie' },
                    { keys: ['↑', '↓'], desc: t('modal.shortcuts.gridArrows') || 'Pohyb po řádcích v mřížce' },
                    { keys: ['F'], desc: t('modal.shortcuts.lightbox') || 'Zvětšený náhled fotografie (Lightbox)' },
                    { keys: [cmdKey, 'F'], desc: t('modal.shortcuts.fullscreen') || 'Celá obrazovka / velký náhled' },
                    { keys: ['Enter'], desc: t('modal.shortcuts.openFilmstrip') || 'Otevřít fotku ve Filmovém pásu (z mřížky)' },
                    { keys: ['G'], desc: t('modal.shortcuts.viewGrid') || 'Přepnout do zobrazení Mřížka' },
                    { keys: ['E'], desc: t('modal.shortcuts.viewFilmstrip') || 'Přepnout do zobrazení Filmový pás' },
                    { keys: ['C'], desc: t('modal.shortcuts.cropToggle') || 'Otevřít / zavřít editor ořezu' },
                    { keys: ['I'], desc: t('modal.shortcuts.toggleExif') || 'Zobrazit / skrýt panel EXIF informací' },
                    { keys: ['T'], desc: t('modal.shortcuts.toggleTree') || 'Zobrazit / skrýt strom složek' },
                    { keys: [cmdKey, '+ / − / 0'], desc: t('modal.shortcuts.gridSize') || 'Větší / menší / výchozí náhledy v mřížce' }
                ]
            }
        ];

        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {shortcutCategories.map((cat, idx) => (
                    <div key={idx} style={{
                        background: 'var(--card-bg)',
                        border: '1px solid var(--card-border)',
                        borderRadius: '12px',
                        padding: '16px 20px'
                    }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>
                            {cat.title}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '8px' }}>
                            {cat.items.map((item, i) => (
                                <div key={i} style={{
                                    background: 'rgba(255, 255, 255, 0.02)',
                                    border: '1px solid var(--card-border)',
                                    padding: '8px 12px',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '10px'
                                }}>
                                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{item.desc}</span>
                                    <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                                        {item.keys.map((k) => (
                                            <span key={k} style={{
                                                background: 'rgba(0,0,0,0.35)',
                                                border: '1px solid rgba(255,255,255,0.12)',
                                                borderRadius: '4px',
                                                padding: '2px 7px',
                                                fontSize: '11px',
                                                fontWeight: 600,
                                                fontFamily: 'monospace',
                                                color: 'var(--text-primary)'
                                            }}>
                                                {k}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        );
    };

    const renderHelp = () => {
        const chapters = [
            { id: 'start', num: '1', title: t('modal.help.chapters.start.title') || '1. Začínáme', icon: Info },
            { id: 'fast', num: '2', title: t('modal.help.chapters.fast.title') || '2. Rychlá konverze', icon: Zap },
            { id: 'browser', num: '3', title: t('modal.help.chapters.browser.title') || '3. Prohlížeč fotografií', icon: FolderSearch },
            { id: 'ratings', num: '4', title: t('modal.help.chapters.ratings.title') || '4. Hodnocení a metadata', icon: Star },
            { id: 'exportSafety', num: '5', title: t('modal.help.chapters.exportSafety.title') || '5. Export a ochrana souborů', icon: ShieldCheck },
            { id: 'faq', num: '6', title: t('modal.help.chapters.faq.title') || '6. Časté dotazy (FAQ)', icon: HelpCircle }
        ];

        const activeChapterData = t(`modal.help.chapters.${activeChapter}`) || {};
        const items = Array.isArray(activeChapterData.items) ? activeChapterData.items : [];

        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {/* Chapter Navigation Buttons */}
                <div style={{
                    display: 'flex',
                    gap: '6px',
                    flexWrap: 'wrap',
                    background: 'var(--card-bg)',
                    padding: '8px',
                    borderRadius: '12px',
                    border: '1px solid var(--card-border)'
                }}>
                    {chapters.map((ch) => {
                        const Icon = ch.icon;
                        const isSelected = activeChapter === ch.id;
                        return (
                            <button
                                key={ch.id}
                                type="button"
                                onClick={() => setActiveChapter(ch.id)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '7px 12px',
                                    borderRadius: '8px',
                                    border: isSelected ? '1px solid var(--accent-color)' : '1px solid transparent',
                                    background: isSelected ? 'rgba(var(--accent-rgb, 58, 134, 255), 0.12)' : 'transparent',
                                    color: isSelected ? 'var(--accent-color)' : 'var(--text-secondary)',
                                    fontSize: '12px',
                                    fontWeight: isSelected ? 600 : 500,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease'
                                }}
                            >
                                <Icon size={14} style={{ color: isSelected ? 'var(--accent-color)' : 'var(--text-secondary)' }} />
                                <span>{ch.title}</span>
                            </button>
                        );
                    })}
                </div>

                {/* Chapter Content Card */}
                <div style={{
                    background: 'var(--card-bg)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '12px',
                    padding: '20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                }}>
                    {/* Chapter Header */}
                    <div style={{ borderBottom: '1px solid var(--card-border)', paddingBottom: '12px' }}>
                        <h3 style={{ fontSize: '16px', fontWeight: 700, margin: '0 0 4px 0', color: 'var(--text-primary)' }}>
                            {activeChapterData.title || ''}
                        </h3>
                        {activeChapterData.subtitle && (
                            <p style={{ fontSize: '12px', color: 'var(--accent-color)', margin: 0, fontWeight: 500 }}>
                                {activeChapterData.subtitle}
                            </p>
                        )}
                    </div>

                    {/* Chapter Items */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                        {items.map((item, idx) => (
                            <div key={idx} style={{
                                background: 'rgba(255, 255, 255, 0.02)',
                                border: '1px solid var(--card-border)',
                                borderRadius: '8px',
                                padding: '12px 16px'
                            }}>
                                <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', margin: '0 0 6px 0' }}>
                                    {item.title}
                                </h4>
                                <p style={{ fontSize: '12.5px', color: 'var(--text-secondary)', lineHeight: '1.55', margin: 0 }}>
                                    {item.text}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Sub-tab Navigation */}
            <div style={{
                display: 'flex',
                gap: '6px',
                background: 'rgba(0,0,0,0.2)',
                padding: '4px',
                borderRadius: '8px',
                width: 'fit-content',
                border: '1px solid var(--card-border)'
            }}>
                <button
                    type="button"
                    onClick={() => setSubTab('about')}
                    style={{
                        padding: '6px 14px',
                        borderRadius: '6px',
                        border: 'none',
                        background: subTab === 'about' ? 'var(--card-bg)' : 'transparent',
                        color: subTab === 'about' ? 'var(--text-primary)' : 'var(--text-secondary)',
                        fontSize: '12px',
                        fontWeight: subTab === 'about' ? 600 : 500,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: subTab === 'about' ? '0 1px 4px rgba(0,0,0,0.2)' : 'none',
                        transition: 'all 0.15s ease'
                    }}
                >
                    <Info size={13} />
                    <span>{t('modal.about.title') || 'O aplikaci'}</span>
                </button>
                <button
                    type="button"
                    onClick={() => setSubTab('shortcuts')}
                    style={{
                        padding: '6px 14px',
                        borderRadius: '6px',
                        border: 'none',
                        background: subTab === 'shortcuts' ? 'var(--card-bg)' : 'transparent',
                        color: subTab === 'shortcuts' ? 'var(--text-primary)' : 'var(--text-secondary)',
                        fontSize: '12px',
                        fontWeight: subTab === 'shortcuts' ? 600 : 500,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: subTab === 'shortcuts' ? '0 1px 4px rgba(0,0,0,0.2)' : 'none',
                        transition: 'all 0.15s ease'
                    }}
                >
                    <Keyboard size={13} />
                    <span>{t('modal.shortcuts.title') || 'Klávesové zkratky'}</span>
                </button>
                <button
                    type="button"
                    onClick={() => setSubTab('help')}
                    style={{
                        padding: '6px 14px',
                        borderRadius: '6px',
                        border: 'none',
                        background: subTab === 'help' ? 'var(--card-bg)' : 'transparent',
                        color: subTab === 'help' ? 'var(--text-primary)' : 'var(--text-secondary)',
                        fontSize: '12px',
                        fontWeight: subTab === 'help' ? 600 : 500,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: subTab === 'help' ? '0 1px 4px rgba(0,0,0,0.2)' : 'none',
                        transition: 'all 0.15s ease'
                    }}
                >
                    <HelpCircle size={13} />
                    <span>{t('modal.help.title') || 'Nápověda'}</span>
                </button>
            </div>

            {/* Sub-tab Content */}
            {subTab === 'about' && renderAbout()}
            {subTab === 'shortcuts' && renderShortcuts()}
            {subTab === 'help' && renderHelp()}
        </div>
    );
};

export default CategoryAbout;
