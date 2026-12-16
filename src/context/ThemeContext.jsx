import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
    // 'system', 'light', 'dark'
    const [theme, setTheme] = useState(() => {
        try {
            const saved = localStorage.getItem('webpsize_theme');
            return saved || 'system';
        } catch (e) {
            return 'system';
        }
    });

    const [resolvedTheme, setResolvedTheme] = useState('dark'); // 'light' or 'dark'

    useEffect(() => {
        // Persist
        localStorage.setItem('webpsize_theme', theme);

        // Resolve
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

        const handleChange = () => {
            if (theme === 'system') {
                setResolvedTheme(mediaQuery.matches ? 'dark' : 'light');
            }
        };

        if (theme === 'system') {
            handleChange(); // Initial check
            mediaQuery.addEventListener('change', handleChange);
        } else {
            setResolvedTheme(theme);
        }

        return () => mediaQuery.removeEventListener('change', handleChange);
    }, [theme]);

    // Apply to document
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', resolvedTheme);
    }, [resolvedTheme]);

    return (
        <ThemeContext.Provider value={{ theme, setTheme, resolvedTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
