import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import {
    X,
    ChevronRight,
    ChevronLeft,
    Sparkles,
    Zap,
    FolderSearch,
    Sliders,
    Check,
    Columns2,
    Rows2,
    Globe,
    Laptop,
    Sun,
    Moon
} from 'lucide-react';
import BrandMark from './BrandMark';
import packageJson from '../../package.json';

// First-run guide: language first (the rest of the guide is then shown in it), a short tour of the
// two workspaces, and a setup step where the most important preferences are chosen right away.
// Every choice is applied and saved immediately, so closing the guide early never loses anything.
const STEPS = [
    { id: 'language', icon: Globe, badgeKey: 'onboarding.language.badge', badgeDefault: 'Jazyk' },
    { id: 'welcome', icon: Sparkles, badgeKey: 'onboarding.step1.badge', badgeDefault: 'Úvod' },
    { id: 'fast', icon: Zap, badgeKey: 'onboarding.step2.badge', badgeDefault: 'Rychlá konverze' },
    { id: 'browser', icon: FolderSearch, badgeKey: 'onboarding.step3.badge', badgeDefault: 'Prohlížeč fotografií' },
    { id: 'setup', icon: Sliders, badgeKey: 'onboarding.setup.badge', badgeDefault: 'Nastavení' }
];

const INFO_STEP_KEYS = {
    welcome: 'onboarding.step1',
    fast: 'onboarding.step2',
    browser: 'onboarding.step3'
};

const pillStyle = (active) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '5px 10px',
    borderRadius: '6px',
    fontSize: '11.5px',
    fontWeight: active ? 600 : 500,
    cursor: 'pointer',
    border: active ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
    background: active ? 'rgba(var(--accent-rgb, 58, 134, 255), 0.18)' : 'transparent',
    color: active ? 'var(--accent-color)' : 'var(--text-primary)',
    transition: 'all 0.15s ease',
    whiteSpace: 'nowrap'
});

const languageCardStyle = (active) => ({
    flex: 1,
    padding: '16px 14px',
    borderRadius: '12px',
    cursor: 'pointer',
    border: active ? '2px solid var(--accent-color)' : '2px solid var(--card-border)',
    background: active ? 'rgba(var(--accent-rgb, 58, 134, 255), 0.12)' : 'var(--card-bg)',
    color: 'var(--text-primary)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    textAlign: 'left',
    transition: 'all 0.15s ease'
});

const SetupRow = ({ label, children }) => (
    <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        flexWrap: 'wrap'
    }}>
        <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>{children}</div>
    </div>
);

const SetupCheck = ({ checked, onChange, label, hint }) => (
    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer' }}>
        <input
            type="checkbox"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
            style={{ accentColor: 'var(--accent-color)', width: '15px', height: '15px', marginTop: '1px', cursor: 'pointer', flexShrink: 0 }}
        />
        <span style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
            <span style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>
            <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{hint}</span>
        </span>
    </label>
);

const OnboardingModal = ({
    isOpen,
    onClose,
    onNavigateToMode,
    initialMode = 'fast',
    initialLayout = 'horizontal',
    onSelectLayout,
    appPreferences = {},
    onUpdateAppPreference
}) => {
    const { t, language, setLanguage } = useLanguage();
    const { theme, setTheme } = useTheme();
    const [currentStep, setCurrentStep] = useState(0);
    const [dontShowAgain, setDontShowAgain] = useState(true);
    const [selectedMode, setSelectedMode] = useState(initialMode || 'fast');
    const [selectedLayout, setSelectedLayout] = useState(initialLayout || 'horizontal');

    const totalSteps = STEPS.length;
    const isLastStep = currentStep === totalSteps - 1;
    const setupStepIndex = STEPS.findIndex(s => s.id === 'setup');

    const updatePref = (key, value) => {
        if (onUpdateAppPreference) onUpdateAppPreference(key, value);
    };

    const chooseMode = (mode) => {
        setSelectedMode(mode);
        updatePref('defaultStartupMode', mode);
    };

    const chooseLayout = (layout) => {
        setSelectedLayout(layout);
        if (onSelectLayout) onSelectLayout(layout);
    };

    const handleClose = () => {
        if (onSelectLayout) onSelectLayout(selectedLayout);
        onClose(dontShowAgain);
    };

    const handleFinishToMode = (mode) => {
        if (onSelectLayout) onSelectLayout(selectedLayout);
        if (onNavigateToMode) {
            onNavigateToMode(mode, dontShowAgain);
        } else {
            onClose(dontShowAgain);
        }
    };

    // Keyboard navigation: Escape closes, arrows move between steps, Enter continues / finishes
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                handleClose();
            } else if (e.key === 'ArrowRight') {
                if (currentStep < totalSteps - 1) setCurrentStep(prev => prev + 1);
            } else if (e.key === 'ArrowLeft') {
                if (currentStep > 0) setCurrentStep(prev => prev - 1);
            } else if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                if (currentStep < totalSteps - 1) {
                    setCurrentStep(prev => prev + 1);
                } else {
                    handleFinishToMode(selectedMode);
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown, true);
        return () => window.removeEventListener('keydown', handleKeyDown, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, currentStep, totalSteps, dontShowAgain, selectedMode, selectedLayout]);

    if (!isOpen) return null;

    const step = STEPS[currentStep];
    const StepIcon = step.icon;
    const infoKey = INFO_STEP_KEYS[step.id];
    const infoPoints = infoKey && Array.isArray(t(`${infoKey}.points`)) ? t(`${infoKey}.points`) : [];

    let title;
    let desc;
    if (step.id === 'language') {
        title = t('onboarding.language.title') || 'Vyberte jazyk · Choose your language';
        desc = t('onboarding.language.desc') || 'Jazyk můžete kdykoliv změnit v Nastavení.';
    } else if (step.id === 'setup') {
        title = t('onboarding.setup.title') || 'Nastavte si WebPsize podle sebe';
        desc = t('onboarding.setup.desc') || 'Vyberte, jak má aplikace fungovat.';
    } else {
        title = t(`${infoKey}.title`);
        desc = t(`${infoKey}.desc`);
    }

    const cardStyle = {
        background: 'var(--card-bg)',
        border: '1px solid var(--card-border)',
        borderRadius: '12px',
        padding: '16px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
    };

    return (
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
                backdropFilter: 'blur(8px)',
                zIndex: 2000,
                animation: 'fadeIn 0.2s ease-out',
                userSelect: 'none'
            }}
            onClick={handleClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                style={{
                    width: '580px',
                    maxWidth: '92vw',
                    maxHeight: '92vh',
                    background: 'var(--bg-main)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '16px',
                    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    position: 'relative',
                    animation: 'scaleUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header Bar */}
                <div style={{
                    padding: '16px 20px',
                    borderBottom: '1px solid var(--card-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: 'var(--card-bg)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <BrandMark height={18} />
                        <span style={{ fontSize: '13px', fontWeight: 700, letterSpacing: '-0.2px' }}>
                            <span style={{ color: 'var(--text-primary)' }}>WebP</span>
                            <span style={{ color: 'var(--accent-color)' }}>size</span>
                        </span>
                        <span style={{
                            fontSize: '11px',
                            color: 'var(--text-secondary)',
                            background: 'rgba(255, 255, 255, 0.05)',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontWeight: 500
                        }}>
                            v{packageJson.version}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        title={t('onboarding.actions.close') || 'Zavřít (Esc)'}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            padding: '4px',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        <X size={18} />
                    </button>
                </div>

                {/* Body Content */}
                <div style={{ padding: '24px 28px', display: 'flex', flexDirection: 'column', gap: '18px', overflowY: 'auto' }}>
                    {/* Badge & step counter */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <div style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '4px 10px',
                            borderRadius: '12px',
                            background: 'rgba(var(--accent-rgb, 58, 134, 255), 0.12)',
                            border: '1px solid rgba(var(--accent-rgb, 58, 134, 255), 0.3)',
                            color: 'var(--accent-color)',
                            fontSize: '11.5px',
                            fontWeight: 600,
                            letterSpacing: '0.3px',
                            textTransform: 'uppercase'
                        }}>
                            <StepIcon size={13} />
                            <span>{t(step.badgeKey) || step.badgeDefault}</span>
                        </div>

                        <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                            {currentStep + 1} / {totalSteps}
                        </span>
                    </div>

                    {/* Title & description */}
                    <div>
                        <h2 style={{
                            fontSize: '20px',
                            fontWeight: 700,
                            color: 'var(--text-primary)',
                            margin: '0 0 8px 0',
                            letterSpacing: '-0.3px'
                        }}>
                            {title}
                        </h2>
                        <p style={{ fontSize: '13px', lineHeight: 1.55, color: 'var(--text-secondary)', margin: 0 }}>
                            {desc}
                        </p>
                    </div>

                    {/* Step 1: language (labels are intentionally not translated) */}
                    {step.id === 'language' && (
                        <div style={{ display: 'flex', gap: '12px' }}>
                            {[
                                { code: 'cs', name: 'Čeština', sub: 'Czech' },
                                { code: 'en', name: 'English', sub: 'Angličtina' }
                            ].map(lang => (
                                <button
                                    key={lang.code}
                                    type="button"
                                    data-lang={lang.code}
                                    onClick={() => setLanguage(lang.code)}
                                    onDoubleClick={() => { setLanguage(lang.code); setCurrentStep(1); }}
                                    style={languageCardStyle(language === lang.code)}
                                >
                                    <span style={{
                                        width: '36px',
                                        height: '36px',
                                        borderRadius: '8px',
                                        background: language === lang.code ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.06)',
                                        color: language === lang.code ? '#ffffff' : 'var(--text-secondary)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        fontSize: '12px',
                                        fontWeight: 700,
                                        letterSpacing: '0.5px',
                                        flexShrink: 0
                                    }}>
                                        {lang.code.toUpperCase()}
                                    </span>
                                    <span style={{ display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 }}>
                                        <span style={{ fontSize: '14px', fontWeight: 700 }}>{lang.name}</span>
                                        <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>{lang.sub}</span>
                                    </span>
                                    {language === lang.code && <Check size={16} strokeWidth={2.5} color="var(--accent-color)" />}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Steps 2–4: short info */}
                    {infoKey && (
                        <div style={{ ...cardStyle, gap: '10px' }}>
                            {infoPoints.map((point, idx) => (
                                <div key={idx} style={{
                                    display: 'flex',
                                    alignItems: 'flex-start',
                                    gap: '10px',
                                    fontSize: '12.5px',
                                    color: 'var(--text-primary)',
                                    lineHeight: 1.45
                                }}>
                                    <div style={{
                                        width: '18px',
                                        height: '18px',
                                        borderRadius: '50%',
                                        background: 'rgba(var(--accent-rgb, 58, 134, 255), 0.15)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0,
                                        marginTop: '1px'
                                    }}>
                                        <Check size={11} className="text-accent" strokeWidth={3} />
                                    </div>
                                    <span>{point}</span>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Step 5: quick setup – every change is saved immediately */}
                    {step.id === 'setup' && (
                        <>
                            <div style={cardStyle}>
                                <SetupRow label={t('onboarding.setup.theme') || 'Vzhled'}>
                                    <button type="button" onClick={() => setTheme('system')} style={pillStyle(theme === 'system')}>
                                        <Laptop size={12} /><span>{t('settingsView.general.themeSystem') || 'Systémové'}</span>
                                    </button>
                                    <button type="button" onClick={() => setTheme('light')} style={pillStyle(theme === 'light')}>
                                        <Sun size={12} /><span>{t('settingsView.general.themeLight') || 'Světlé'}</span>
                                    </button>
                                    <button type="button" onClick={() => setTheme('dark')} style={pillStyle(theme === 'dark')}>
                                        <Moon size={12} /><span>{t('settingsView.general.themeDark') || 'Tmavé'}</span>
                                    </button>
                                </SetupRow>
                                <SetupRow label={t('onboarding.setup.startMode') || 'Po spuštění otevřít'}>
                                    <button type="button" onClick={() => chooseMode('fast')} style={pillStyle(selectedMode === 'fast')}>
                                        <Zap size={12} /><span>{t('onboarding.actions.startFast') || 'Rychlá konverze'}</span>
                                    </button>
                                    <button type="button" onClick={() => chooseMode('browser')} style={pillStyle(selectedMode === 'browser')}>
                                        <FolderSearch size={12} /><span>{t('onboarding.actions.startBrowser') || 'Prohlížeč fotografií'}</span>
                                    </button>
                                </SetupRow>
                                <SetupRow label={t('onboarding.setup.layout') || 'Rozložení Rychlé konverze'}>
                                    <button type="button" onClick={() => chooseLayout('vertical')} style={pillStyle(selectedLayout === 'vertical')}>
                                        <Columns2 size={12} /><span>{t('app.layout.sideBySide') || 'Vedle sebe'}</span>
                                    </button>
                                    <button type="button" onClick={() => chooseLayout('horizontal')} style={pillStyle(selectedLayout === 'horizontal')}>
                                        <Rows2 size={12} /><span>{t('app.layout.stacked') || 'Pod sebou'}</span>
                                    </button>
                                </SetupRow>
                            </div>

                            <div style={cardStyle}>
                                <SetupCheck
                                    checked={appPreferences.showRawFiles !== false}
                                    onChange={(v) => updatePref('showRawFiles', v)}
                                    label={t('onboarding.setup.showRaw') || 'Zobrazovat RAW fotografie v prohlížeči'}
                                    hint={t('onboarding.setup.showRawHint') || 'NEF, CR2, CR3, ARW, DNG a další'}
                                />
                                <SetupCheck
                                    checked={appPreferences.restoreLastSession !== false}
                                    onChange={(v) => updatePref('restoreLastSession', v)}
                                    label={t('onboarding.setup.restore') || 'Pokračovat tam, kde jste skončili'}
                                    hint={t('onboarding.setup.restoreHint') || 'Prohlížeč po spuštění znovu otevře poslední složku'}
                                />
                                <SetupCheck
                                    checked={Boolean(appPreferences.writeXmpRating)}
                                    onChange={(v) => updatePref('writeXmpRating', v)}
                                    label={t('onboarding.setup.writeXmp') || 'Ukládat hodnocení do souborů .xmp'}
                                    hint={t('onboarding.setup.writeXmpHint') || 'Pro Lightroom a další programy'}
                                />
                            </div>
                        </>
                    )}
                </div>

                {/* Footer Controls */}
                <div style={{
                    padding: '14px 24px',
                    borderTop: '1px solid var(--card-border)',
                    background: 'var(--card-bg)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '14px',
                    flexWrap: 'wrap'
                }}>
                    {/* Left: don't show again & skip to setup */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                        <label style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            cursor: 'pointer',
                            fontSize: '11.5px',
                            color: 'var(--text-secondary)'
                        }}>
                            <input
                                type="checkbox"
                                checked={dontShowAgain}
                                onChange={(e) => setDontShowAgain(e.target.checked)}
                                style={{ accentColor: 'var(--accent-color)', width: '14px', height: '14px', cursor: 'pointer' }}
                            />
                            <span>{t('onboarding.actions.dontShowAgain') || 'Příště nezobrazovat'}</span>
                        </label>

                        {currentStep > 0 && currentStep < setupStepIndex && (
                            <button
                                type="button"
                                onClick={() => setCurrentStep(setupStepIndex)}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--text-secondary)',
                                    fontSize: '11.5px',
                                    cursor: 'pointer',
                                    padding: '2px 4px',
                                    textDecoration: 'underline',
                                    textUnderlineOffset: '2px'
                                }}
                            >
                                {t('onboarding.actions.skipToSetup') || 'Přeskočit k nastavení'}
                            </button>
                        )}
                    </div>

                    {/* Middle: stepper dots */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        {STEPS.map((s, idx) => {
                            const isActive = idx === currentStep;
                            return (
                                <button
                                    key={s.id}
                                    type="button"
                                    onClick={() => setCurrentStep(idx)}
                                    title={`${idx + 1}. ${t(s.badgeKey) || s.badgeDefault}`}
                                    style={{
                                        width: isActive ? '20px' : '7px',
                                        height: '7px',
                                        borderRadius: '4px',
                                        background: isActive ? 'var(--accent-color)' : 'var(--card-border)',
                                        border: 'none',
                                        cursor: 'pointer',
                                        padding: 0,
                                        transition: 'all 0.2s ease'
                                    }}
                                />
                            );
                        })}
                    </div>

                    {/* Right: back & next / start */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {currentStep > 0 && (
                            <button
                                type="button"
                                onClick={() => setCurrentStep(prev => Math.max(0, prev - 1))}
                                style={{
                                    padding: '7px 12px',
                                    borderRadius: '7px',
                                    border: '1px solid var(--card-border)',
                                    background: 'rgba(255, 255, 255, 0.04)',
                                    color: 'var(--text-primary)',
                                    fontSize: '12px',
                                    fontWeight: 500,
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px'
                                }}
                            >
                                <ChevronLeft size={14} />
                                <span>{t('onboarding.actions.back') || 'Zpět'}</span>
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => (isLastStep ? handleFinishToMode(selectedMode) : setCurrentStep(prev => Math.min(totalSteps - 1, prev + 1)))}
                            style={{
                                padding: '7px 14px',
                                borderRadius: '7px',
                                border: 'none',
                                background: 'var(--accent-color)',
                                color: '#ffffff',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                boxShadow: '0 2px 8px var(--accent-glow)'
                            }}
                        >
                            <span>{isLastStep ? (t('onboarding.actions.start') || 'Začít') : (t('onboarding.actions.next') || 'Další')}</span>
                            {!isLastStep && <ChevronRight size={14} />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OnboardingModal;
