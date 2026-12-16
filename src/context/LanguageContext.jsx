import React, { createContext, useContext, useState, useEffect } from 'react';
// import { translations } from '../i18n/translations'; // Removed for dynamic loading

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
    const [language, setLanguage] = useState(() => {
        // Attempt to load from localStorage
        try {
            const saved = localStorage.getItem('webpsize_language');
            if (saved === 'en' || saved === 'cs') return saved;
            // First launch: follow the system language (Czech and Slovak systems get Czech)
            const sys = (navigator.languages && navigator.languages[0]) || navigator.language || '';
            return /^(cs|sk)\b/i.test(sys) ? 'cs' : 'en';
        } catch (e) {
            return 'cs';
        }
    });

    // State to hold valid translation object
    const [translations, setTranslations] = useState({});
    // Language whose translations are currently loaded (lags behind `language` while the import runs)
    const [loadedLanguage, setLoadedLanguage] = useState(null);

    // Load translations dynamically
    useEffect(() => {
        const loadTranslations = async () => {
            try {
                let module;
                if (language === 'cs') {
                    module = await import('../i18n/locales/cs.js');
                } else {
                    module = await import('../i18n/locales/en.js');
                }
                setTranslations(module.default || module);
                setLoadedLanguage(language);
            } catch (error) {
                console.error(`Failed to load translations for ${language}`, error);
            }
        };
        loadTranslations();
    }, [language]);

    // Save preference
    useEffect(() => {
        try {
            localStorage.setItem('webpsize_language', language);
        } catch (e) {
            console.error("Failed to save language preference", e);
        }
        // Keep native menu & file dialogs (Electron main process) in the same language
        window.electron?.setAppLanguage?.(language);
    }, [language]);

    // Translation helper
    // Uses local `translations` state which updates async
    const t = React.useCallback((key, variables = {}) => {
        if (!translations || Object.keys(translations).length === 0) return ''; // Loading state

        const keys = key.split('.');
        let value = translations;

        for (const k of keys) {
            if (value && value[k] !== undefined) {
                value = value[k];
            } else {
                return undefined;
            }
        }

        // Interpolation
        if (typeof value === 'string' && variables) {
            let interpolated = value;
            Object.keys(variables).forEach(vKey => {
                // Support both {{key}} and {key} just in case, though we standardized to {{key}}
                const pattern = new RegExp(`\\{\\{${vKey}\\}\\}|\\{${vKey}\\}`, 'g');
                interpolated = interpolated.replace(pattern, variables[vKey]);
            });
            return interpolated;
        }

        return value;
    }, [translations]);

    const toggleLanguage = () => {
        setLanguage(prev => prev === 'cs' ? 'en' : 'cs');
    };

    const setLanguageDirect = (lang) => {
        if (lang === 'cs' || lang === 'en') {
            setLanguage(lang);
        }
    }

    const value = React.useMemo(() => ({
        language,
        loadedLanguage,
        toggleLanguage,
        setLanguage: setLanguageDirect,
        t
    }), [language, loadedLanguage, t]);

    return (
        <LanguageContext.Provider value={value}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};
