import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useLanguage } from './context/LanguageContext';
import { useTheme } from './context/ThemeContext';
import { Upload, Loader2, Square } from 'lucide-react';
import './index.css';

// Components (Layout)
import Header from './components/Header';
import DropZone from './components/DropZone';
import SettingsPanel from './components/SettingsPanel';
import FileList from './components/FileList';
import Footer, { openDownloadPage } from './components/Footer';
import UpdateModal from './components/UpdateModal';
import packageJson from '../package.json';
import PreviewPanel from './components/PreviewPanel';
import SummaryModal from './components/SummaryModal';
import ExportStatsModal from './components/ExportStatsModal';
import UpscaleWarningModal from './components/UpscaleWarningModal';
import ConfirmDeleteModal from './components/ConfirmDeleteModal';
import Toast from './components/ui/Toast';
import BrowserMode from './components/browser/BrowserMode';
import SettingsView from './components/settings/SettingsView';
import OnboardingModal from './components/OnboardingModal';
import FolderImportModal from './components/FolderImportModal';
import { isRealCrop, adaptCropToTarget } from './utils/cropUtils';
import { areProfileSettingsIdentical } from './components/profile/SaveProfileModal';
import { localizeTemplateTokens } from './utils/filenameUtils';

const DEFAULT_APP_PREFERENCES = {
  defaultStartupMode: 'fast', // 'fast' | 'browser'
  upscaleWarningEnabled: true,
  readXmpRating: true,
  writeXmpRating: false,
  showRawFiles: true,
  restoreLastSession: true, // browser reopens the last folder (and rating filter) on startup
  hasSeenOnboarding: false,
  showOnboardingOnNextStartup: false,
  checkForUpdates: true, // one small request to webpsize.eu/verze.json a few seconds after startup
  autoDownloadUpdates: false, // off: the update window asks (Download / Decline); on: downloads without asking
  dismissedUpdateVersion: ''
};

// Behaviour rules from Settings → Export & Rules. They are global: a profile describes what the output
// looks like and where it goes, so applying one never changes these (older profiles may still contain them).
const PROFILE_EXCLUDED_KEYS = ['filenameCollision', 'openOutputFolder', 'clearQueue', 'showNotification'];
const stripProfileRules = (profileSettings) => {
  const copy = { ...(profileSettings || {}) };
  for (const key of PROFILE_EXCLUDED_KEYS) delete copy[key];
  return copy;
};

const DEFAULT_SETTINGS = {
  // Quality & Size Mode
  sizeMode: 'quality', // 'quality' or 'targetSize'
  targetFileSizeKB: 150,
  presetId: 'web',
  quality: 80,
  format: 'webp', // webp, jpeg, png, avif
  formats: ['webp'], // selected output formats
  isMultiFormat: false,
  formatQualities: {
    webp: 80,
    jpeg: 82,
    avif: 75,
    png: 100
  },
  cropMode: 'none',
  socialPreset: null,

  // Resize ('Změna rozlišení')
  resize: true,
  maxSize: 2000,

  // Advanced ('Pokročilé nastavení')
  dontUpscale: true,
  limitToSmallest: false, // Default OFF per user request
  keepMetadata: false, // OFF = Remove EXIF
  keepColorProfile: false, // OFF = Convert to sRGB
  filenameCollision: 'rename', // 'rename', 'skip', 'overwrite'
  filenameTemplate: '{název}',
  webOptimization: false,

  // Sharpening (applied after resize)
  sharpeningEnabled: false,
  sharpeningStrength: 15, // 0-30%

  // Post-Actions
  openOutputFolder: true,
  clearQueue: false,
  showNotification: true,

  // Preview
  previewZoom: 'fit', // 'fit', '100%'
  previewRealWebP: true, // vs Fast preview

  outputDir: null,
  useCustomFolderOutput: false,
  createSubfolder: false,
  converting: false,
  triggerSelectFolder: false,

  watermark: {
    enabled: false,
    type: 'image', // Default to Logo
    text: 'Můj Podpis',
    color: '#ffffff',
    fontSize: 5,
    landscapeScale: 6, // 6%
    portraitScale: 8, // 8%
    opacity: 12, // 12%
    imagePath: null,
    imageScale: 20,
    landscapeImageScale: 6, // 6% (Logo)
    portraitImageScale: 8, // 8% (Logo)
    position: 'bottom-right',
    paddingX: 20,
    paddingY: 20
  }
};

function App() {
  const { t, setLanguage, language, loadedLanguage } = useLanguage();
  // Set by "Restore defaults" when the language changes; the success toast waits for the new translations
  const pendingResetToastRef = useRef(false);
  const { setTheme } = useTheme();

  // Toast State (declared early to avoid TDZ in any useCallback hooks)
  const [toast, setToast] = useState({ visible: false, message: '', type: 'info' });

  const showToast = useCallback((message, type = 'info') => {
    setToast({ visible: true, message, type });
  }, []);

  const closeToast = useCallback(() => {
    setToast(prev => ({ ...prev, visible: false }));
  }, []);

  // Global application preferences
  const [appPreferences, setAppPreferences] = useState(() => {
    try {
      const saved = localStorage.getItem('webpsize_app_preferences');
      if (saved) {
        return {
          ...DEFAULT_APP_PREFERENCES,
          ...JSON.parse(saved)
        };
      }
    } catch (e) {
      console.error("Failed to load app preferences", e);
    }
    return DEFAULT_APP_PREFERENCES;
  });

  // The main process keeps "clear thumbnails on quit" only in memory: send it on startup and on every change
  // (previously only sent when Settings → Browser was opened, so the option was lost after a restart)
  useEffect(() => {
    window.electron?.setClearThumbnailsOnQuit?.(Boolean(appPreferences.clearThumbnailsOnQuit));
  }, [appPreferences.clearThumbnailsOnQuit]);

  // Current primary mode: 'fast' | 'browser' | 'settings'
  const [currentMode, setCurrentMode] = useState(() => {
    try {
      const saved = localStorage.getItem('webpsize_app_preferences');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.defaultStartupMode === 'browser') return 'browser';
      }
    } catch (e) {
      // Ignore
    }
    return 'fast';
  });

  const [settingsActiveCategory, setSettingsActiveCategory] = useState('general');
  const [browserDroppedFolder, setBrowserDroppedFolder] = useState(null);
  const currentModeRef = useRef(currentMode);
  useEffect(() => {
    currentModeRef.current = currentMode;
  }, [currentMode]);

  // Persist app preferences
  useEffect(() => {
    try {
      localStorage.setItem('webpsize_app_preferences', JSON.stringify(appPreferences));
    } catch (e) {
      console.error("Failed to save app preferences", e);
    }
  }, [appPreferences]);

  const [files, setFiles] = useState([]);
  const [filter, setFilter] = useState('all'); // 'all', 'landscape', 'portrait', 'square'
  const [activeFileIndex, setActiveFileIndex] = useState(0); // Default to first
  const [showSummary, setShowSummary] = useState(false);
  const [folderImportData, setFolderImportData] = useState(null);
  const [showExportStats, setShowExportStats] = useState(false);
  const [exportStats, setExportStats] = useState(null);
  const [progressCount, setProgressCount] = useState(0);
  const [isConverting, setIsConverting] = useState(false);
  const [isStoppingConversion, setIsStoppingConversion] = useState(false);
  // Synchronous guard: keyboard shortcuts capture stale closures, so state alone cannot block a second run
  const isConvertingRef = useRef(false);
  // Paths of the files submitted in the running batch (index = fileIndex reported by main) and
  // per-photo finished variants. Progress is matched by path, so editing the queue mid-run is safe.
  const batchPathsRef = useRef([]);
  const batchDoneVariantsRef = useRef(new Map());
  const completedPhotosSetRef = useRef(new Set());
  const [showUpscaleWarning, setShowUpscaleWarning] = useState(false);
  const [upscaleWarningFiles, setUpscaleWarningFiles] = useState([]);

  // Onboarding guide display state
  const [showOnboarding, setShowOnboarding] = useState(() => {
    try {
      const saved = localStorage.getItem('webpsize_app_preferences');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.showOnboardingOnNextStartup) return true;
        if (parsed.hasSeenOnboarding) return false;
      }
      return true; // First launch (no saved preferences or hasSeenOnboarding is false)
    } catch {
      return false;
    }
  });

  // Consume one-time showOnboardingOnNextStartup flag upon launch
  useEffect(() => {
    if (appPreferences.showOnboardingOnNextStartup) {
      setAppPreferences(prev => ({
        ...prev,
        showOnboardingOnNextStartup: false
      }));
    }
  }, []);

  const handleCloseOnboarding = (dontShowAgain = true) => {
    setShowOnboarding(false);
    if (dontShowAgain) {
      setAppPreferences(prev => ({
        ...prev,
        hasSeenOnboarding: true,
        showOnboardingOnNextStartup: false
      }));
    }
  };

  const handleNavigateFromOnboarding = (mode, dontShowAgain = true) => {
    setShowOnboarding(false);
    const validMode = (mode === 'fast' || mode === 'browser' || mode === 'settings') ? mode : 'fast';
    setCurrentMode(validMode);
    if (dontShowAgain) {
      setAppPreferences(prev => ({
        ...prev,
        hasSeenOnboarding: true,
        showOnboardingOnNextStartup: false,
        defaultStartupMode: (validMode === 'browser' || validMode === 'fast') ? validMode : prev.defaultStartupMode
      }));
    }
  };

  // Vertical Resizer (Táhlo) between PreviewPanel and FileList
  const [previewHeight, setPreviewHeight] = useState(() => {
    try {
      const winH = typeof window !== 'undefined' ? window.innerHeight : 800;
      // Guarantee at least 220px for FileList + app margins
      const maxSensible = Math.max(180, winH - 350);
      const saved = localStorage.getItem('webpsize_preview_height');
      if (saved) {
        const parsed = parseInt(saved, 10);
        return Math.max(180, Math.min(maxSensible, parsed));
      }
      return Math.min(300, maxSensible);
    } catch {
      return 300;
    }
  });
  const [isDraggingSplitter, setIsDraggingSplitter] = useState(false);
  const splitterDragRef = useRef({ startY: 0, startHeight: 300 });

  // Confirmation modal for deleting photo(s) from queue
  const [pendingDelete, setPendingDelete] = useState(null);

  const previewHeightRef = useRef(previewHeight);
  previewHeightRef.current = previewHeight;

  const handleClearFiles = useCallback(() => {
    setFiles([]);
    setActiveFileIndex(null);
  }, []);

  // Ensure preview height adapts if window is resized smaller
  useEffect(() => {
    const handleResize = () => {
      const maxSensible = Math.max(180, window.innerHeight - 350);
      setPreviewHeight(prev => {
        const next = prev > maxSensible ? maxSensible : prev;
        previewHeightRef.current = next;
        return next;
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Horizontal Preview Resizer
  const previewContainerRef = useRef(null);

  const handleSplitterMouseDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setIsDraggingSplitter(true);
    const startY = e.clientY;
    const startHeight = previewHeightRef.current;
    let currentHeight = startHeight;
    let rafId = null;

    document.body.classList.add('is-resizing');
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (moveEvent) => {
      const delta = moveEvent.clientY - startY;
      const minHeight = 160;
      const maxHeight = Math.max(minHeight, window.innerHeight - 350);
      currentHeight = Math.min(maxHeight, Math.max(minHeight, Math.round(startHeight + delta)));

      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          if (previewContainerRef.current) {
            previewContainerRef.current.style.height = `${currentHeight}px`;
          }
        });
      }
    };

    const onMouseUp = () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      document.body.classList.remove('is-resizing');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      setIsDraggingSplitter(false);
      previewHeightRef.current = currentHeight;
      setPreviewHeight(currentHeight);
      try {
        localStorage.setItem('webpsize_preview_height', String(currentHeight));
      } catch (_) {}
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseup', onMouseUp);
  };

  // Fast Mode Layout (horizontal: queue under preview; vertical: 3 columns, full-height preview with queue on right)
  const [fastLayoutMode, setFastLayoutMode] = useState(() => {
    try {
      return localStorage.getItem('webpsize_fast_layout_mode') || 'horizontal';
    } catch {
      return 'horizontal';
    }
  });

  const handleToggleFastLayout = useCallback(() => {
    setFastLayoutMode(prev => {
      const next = prev === 'vertical' ? 'horizontal' : 'vertical';
      try {
        localStorage.setItem('webpsize_fast_layout_mode', next);
      } catch (_) {}
      return next;
    });
  }, []);

  // Vertical Resizer (Queue width in vertical 3-column layout)
  const queuePanelRef = useRef(null);
  const [queueWidth, setQueueWidth] = useState(() => {
    try {
      const saved = localStorage.getItem('webpsize_fast_queue_width');
      return saved ? Math.max(220, Math.min(520, parseInt(saved, 10))) : 320;
    } catch {
      return 320;
    }
  });
  const queueWidthRef = useRef(queueWidth);
  queueWidthRef.current = queueWidth;

  const [isDraggingVerticalSplitter, setIsDraggingVerticalSplitter] = useState(false);

  const handleVerticalSplitterMouseDown = (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setIsDraggingVerticalSplitter(true);
    const startX = e.clientX;
    const startWidth = queueWidthRef.current;
    let currentWidth = startWidth;
    let rafId = null;

    document.body.classList.add('is-resizing');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    const onMouseMove = (moveEvent) => {
      const delta = moveEvent.clientX - startX;
      const minWidth = 240;
      const maxWidth = Math.max(minWidth, Math.min(520, window.innerWidth - 650));
      currentWidth = Math.min(maxWidth, Math.max(minWidth, Math.round(startWidth - delta)));

      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          if (queuePanelRef.current) {
            queuePanelRef.current.style.width = `${currentWidth}px`;
          }
        });
      }
    };

    const onMouseUp = () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      document.body.classList.remove('is-resizing');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      setIsDraggingVerticalSplitter(false);
      queueWidthRef.current = currentWidth;
      setQueueWidth(currentWidth);
      try {
        localStorage.setItem('webpsize_fast_queue_width', String(currentWidth));
      } catch (_) {}
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseup', onMouseUp);
  };

  // Watch for language changes to update default watermark text
  useEffect(() => {
    if (settings.watermark && settings.watermark.type === 'text') {
      const currentText = settings.watermark.text;
      // Defines known defaults to check against
      const defaults = ['Můj Podpis', 'Signature', 'Muj Podpis'];

      if (defaults.includes(currentText)) {
        const newDefault = t('settings.watermark.defaultText');
        if (currentText !== newDefault) {
          setSettings(prev => ({
            ...prev,
            watermark: {
              ...prev.watermark,
              text: newDefault
            }
          }));
        }
      }
    }
  }, [t('settings.watermark.defaultText')]); // triggers when language changes


  const [settings, setSettings] = useState(() => {
    // Load from local storage on init
    try {
      const saved = localStorage.getItem('webpsize_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        const legacyFormat = ['webp', 'jpeg', 'jpg', 'png', 'avif'].includes(parsed.format)
          ? (parsed.format === 'jpg' ? 'jpeg' : parsed.format)
          : 'webp';
        const parsedFormats = Array.isArray(parsed.formats) && parsed.formats.length > 0
          ? parsed.formats.map(f => f === 'jpg' ? 'jpeg' : f).filter(f => ['webp', 'jpeg', 'png', 'avif'].includes(f))
          : [legacyFormat];
        const formats = parsedFormats.length > 0 ? parsedFormats : [legacyFormat];
        const isMultiFormat = Boolean(parsed.isMultiFormat && formats.length > 1);

        // Deep merge to ensure new keys (advanced settings) are present
        return {
          ...DEFAULT_SETTINGS,
          ...parsed,
          converting: false,
          triggerSelectFolder: false,
          filenameTemplate: parsed.filenameTemplate ? localizeTemplateTokens(parsed.filenameTemplate, 'cs') : '{název}',
          format: formats[0] || legacyFormat,
          formats,
          isMultiFormat,
          formatQualities: {
            ...DEFAULT_SETTINGS.formatQualities,
            ...(parsed.formatQualities || {}),
            [legacyFormat]: parsed.quality || (parsed.formatQualities?.[legacyFormat] || DEFAULT_SETTINGS.formatQualities[legacyFormat] || 80)
          },
          watermark: {
            ...DEFAULT_SETTINGS.watermark,
            ...(parsed.watermark || {})
          }
        };
      }
    } catch (e) {
      console.error("Failed to load settings", e);
    }
    return DEFAULT_SETTINGS;
  });

  // Persist settings (strip runtime transient flags so app never starts up in "converting" state)
  useEffect(() => {
    const { converting, triggerSelectFolder, ...persistable } = settings;
    localStorage.setItem('webpsize_settings', JSON.stringify({ ...persistable, converting: false }));
  }, [settings]);

  // Custom export profiles state (Phase 4)
  const [customProfiles, setCustomProfiles] = useState(() => {
    try {
      const saved = localStorage.getItem('webpsize_custom_profiles');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Sync custom profiles from Electron persistent storage
  useEffect(() => {
    if (window.electron?.getAllProfiles) {
      window.electron.getAllProfiles().then(profiles => {
        if (Array.isArray(profiles) && profiles.length > 0) {
          setCustomProfiles(profiles);
        }
      }).catch(err => console.warn("Failed to load profiles via IPC:", err));
    }
  }, []);

  const handleSaveProfiles = useCallback(async (newProfiles) => {
    setCustomProfiles(newProfiles);
    try {
      localStorage.setItem('webpsize_custom_profiles', JSON.stringify(newProfiles));
    } catch {}
    if (window.electron?.saveAllProfiles) {
      try {
        await window.electron.saveAllProfiles(newProfiles);
      } catch (err) {
        console.error("Failed to save profiles via IPC:", err);
      }
    }
  }, []);

  const handleApplyProfile = useCallback((profile) => {
    if (!profile || !profile.settings) return;
    const rawFmts = Array.isArray(profile.settings.formats) && profile.settings.formats.length > 0
      ? profile.settings.formats
      : [profile.settings.format || 'webp'];
    const profileFormats = rawFmts.map(f => f === 'jpg' ? 'jpeg' : f).filter(f => ['webp', 'jpeg', 'png', 'avif'].includes(f));
    const formats = profileFormats.length > 0 ? profileFormats : ['webp'];
    const isMultiFormat = Boolean(profile.settings.isMultiFormat || formats.length > 1);

    setSettings(prev => ({
      ...prev,
      ...stripProfileRules(profile.settings),
      watermark: {
        ...DEFAULT_SETTINGS.watermark,
        ...(prev.watermark || {}),
        ...(profile.settings.watermark || {})
      },
      formats,
      format: formats[0],
      isMultiFormat,
      formatQualities: {
        ...DEFAULT_SETTINGS.formatQualities,
        ...(profile.settings.formatQualities || {}),
        [formats[0]]: profile.settings.quality || 80
      },
      presetId: profile.id,
      socialPreset: profile.settings?.socialPreset ? { ...profile.settings.socialPreset } : null,
      cropMode: profile.settings?.cropMode || (profile.settings?.socialPreset ? 'canvas' : 'none')
    }));

    showToast(t('profiles.appliedToast', { name: profile.name }) || `Profil „${profile.name}“ byl aktivován.`, 'info');
  }, [t]);

  const handleCreateProfile = useCallback((name, customSettingsSnapshot = null) => {
    const s = customSettingsSnapshot || settings;
    const rawFmts = Array.isArray(s.formats) && s.formats.length > 0
      ? s.formats
      : [s.format || 'webp'];
    const formats = rawFmts.map(f => f === 'jpg' ? 'jpeg' : f).filter(f => ['webp', 'jpeg', 'png', 'avif'].includes(f));

    const newProfile = {
      id: `profile_${Date.now()}`,
      name: name.trim(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      settings: {
        // Format & Quality
        format: s.format || (formats.length > 0 ? formats[0] : 'webp'),
        formats: formats.length > 0 ? formats : ['webp'],
        isMultiFormat: Boolean(s.isMultiFormat),
        formatQualities: { ...DEFAULT_SETTINGS.formatQualities, ...(s.formatQualities || {}) },
        sizeMode: s.sizeMode || 'quality',
        targetFileSizeKB: s.targetFileSizeKB || 150,
        quality: s.quality ?? 80,

        // Resize & Scaling
        resize: Boolean(s.resize),
        maxSize: s.maxSize || 2000,
        dontUpscale: s.dontUpscale !== false,
        limitToSmallest: Boolean(s.limitToSmallest),
        cropMode: s.cropMode || (s.socialPreset ? 'canvas' : 'none'),
        socialPreset: s.socialPreset ? { ...s.socialPreset } : null,

        // Sharpening
        sharpeningEnabled: Boolean(s.sharpeningEnabled),
        sharpeningStrength: s.sharpeningStrength ?? 15,

        // Metadata & Color
        keepMetadata: Boolean(s.keepMetadata),
        keepColorProfile: Boolean(s.keepColorProfile),

        // Watermark (complete snapshot)
        watermark: {
          ...DEFAULT_SETTINGS.watermark,
          ...(s.watermark || {})
        },

        // Filename & Web Optimization
        filenameTemplate: s.filenameTemplate ? localizeTemplateTokens(s.filenameTemplate, 'cs') : '{název}',
        webOptimization: Boolean(s.webOptimization),

        // Output destination & post actions
        outputDir: s.outputDir || null,
        useCustomFolderOutput: Boolean(s.useCustomFolderOutput),
        createSubfolder: Boolean(s.createSubfolder)
      }
    };
    const updated = [...customProfiles, newProfile];
    handleSaveProfiles(updated);
    setSettings(prev => ({
      ...prev,
      ...newProfile.settings,
      presetId: newProfile.id
    }));
    showToast(t('profiles.createdToast', { name: newProfile.name }) || `Profil „${newProfile.name}“ byl uložen a aktivován.`, 'success');
    return newProfile;
  }, [settings, customProfiles, handleSaveProfiles, t]);

  const handleUpdateProfile = useCallback((profileId, newName = null, customSettingsSnapshot = null) => {
    const s = customSettingsSnapshot || settings;
    const rawFmts = Array.isArray(s.formats) && s.formats.length > 0
      ? s.formats
      : [s.format || 'webp'];
    const formats = rawFmts.map(f => f === 'jpg' ? 'jpeg' : f).filter(f => ['webp', 'jpeg', 'png', 'avif'].includes(f));

    let updatedName = '';
    let updatedSnapshot = null;
    const updated = customProfiles.map(p => {
      if (p.id === profileId) {
        updatedName = newName ? newName.trim() : p.name;
        const updatedProfile = {
          ...p,
          name: updatedName,
          updatedAt: Date.now(),
          settings: {
            format: s.format || (formats.length > 0 ? formats[0] : 'webp'),
            formats: formats.length > 0 ? formats : ['webp'],
            isMultiFormat: Boolean(s.isMultiFormat),
            formatQualities: { ...DEFAULT_SETTINGS.formatQualities, ...(s.formatQualities || {}) },
            sizeMode: s.sizeMode || 'quality',
            targetFileSizeKB: s.targetFileSizeKB || 150,
            quality: s.quality ?? 80,
            resize: Boolean(s.resize),
            maxSize: s.maxSize || 2000,
            dontUpscale: s.dontUpscale !== false,
            limitToSmallest: Boolean(s.limitToSmallest),
            cropMode: s.cropMode || (s.socialPreset ? 'canvas' : 'none'),
            socialPreset: s.socialPreset ? { ...s.socialPreset } : null,
            sharpeningEnabled: Boolean(s.sharpeningEnabled),
            sharpeningStrength: s.sharpeningStrength ?? 15,
            keepMetadata: Boolean(s.keepMetadata),
            keepColorProfile: Boolean(s.keepColorProfile),
            watermark: {
              ...DEFAULT_SETTINGS.watermark,
              ...(s.watermark || {})
            },
            filenameTemplate: s.filenameTemplate ? localizeTemplateTokens(s.filenameTemplate, 'cs') : '{název}',
            webOptimization: Boolean(s.webOptimization),
            outputDir: s.outputDir || null,
            useCustomFolderOutput: Boolean(s.useCustomFolderOutput),
            createSubfolder: Boolean(s.createSubfolder)
          }
        };
        updatedSnapshot = updatedProfile.settings;
        return updatedProfile;
      }
      return p;
    });
    handleSaveProfiles(updated);
    if (updatedSnapshot) {
      setSettings(prev => ({
        ...prev,
        ...updatedSnapshot,
        presetId: profileId
      }));
    }
    if (updatedName) {
      showToast(t('profiles.updatedToast', { name: updatedName }) || `Změny byly uloženy do profilu „${updatedName}“.`, 'success');
    }
  }, [customProfiles, handleSaveProfiles, settings, t]);

  const handleDuplicateProfile = useCallback((profileId) => {
    const target = customProfiles.find(p => p.id === profileId);
    if (!target) return;
    const duplicated = {
      ...target,
      id: `profile_${Date.now()}`,
      name: t('profiles.copyName', { name: target.name }) || `${target.name} (kopie)`,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    const updated = [...customProfiles, duplicated];
    handleSaveProfiles(updated);
  }, [customProfiles, handleSaveProfiles, t]);

  const handleDeleteProfile = useCallback((profileId) => {
    const updated = customProfiles.filter(p => p.id !== profileId);
    handleSaveProfiles(updated);
    if (settings.presetId === profileId) {
      // The deleted profile's values stay applied, so label them as custom rather than claiming the Web preset.
      setSettings(prev => ({ ...prev, presetId: 'custom' }));
    }
  }, [customProfiles, handleSaveProfiles, settings.presetId]);

  const handleExportProfiles = useCallback(async () => {
    if (customProfiles.length === 0) {
      showToast(t('profiles.exportEmpty') || 'Nemáte žádné profily k exportu.', 'info');
      return;
    }
    if (window.electron?.exportProfilesDialog) {
      try {
        const res = await window.electron.exportProfilesDialog(customProfiles);
        if (res && res.success) {
          showToast(t('profiles.exportSuccess') || 'Profily byly úspěšně uloženy do souboru.', 'success');
          return;
        }
        if (res && res.canceled) return;
      } catch (err) {
        console.warn("Electron export error, falling back to browser download:", err);
      }
    }
    // Web / browser fallback
    try {
      const payload = {
        app: 'WebPsize',
        version: '1.4.5',
        exportedAt: new Date().toISOString(),
        profiles: customProfiles
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      link.href = url;
      link.download = `webpsize_profily_${dateStr}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      showToast(t('profiles.exportSuccess') || 'Profily byly úspěšně staženy do souboru.', 'success');
    } catch (e) {
      showToast(t('profiles.exportError', { message: e.message }) || `Chyba při exportu: ${e.message}`, 'error');
    }
  }, [customProfiles, showToast, t]);

  const handleImportProfiles = useCallback(async (incomingProfilesOrList = null) => {
    let list = null;

    if (Array.isArray(incomingProfilesOrList)) {
      list = incomingProfilesOrList;
    } else if (window.electron?.importProfilesDialog) {
      try {
        const res = await window.electron.importProfilesDialog();
        if (res && res.canceled) return;
        if (res && res.success && Array.isArray(res.profiles)) {
          list = res.profiles;
        } else if (res && res.error) {
          showToast(res.error, 'error');
          return;
        }
      } catch (err) {
        console.warn("Electron import dialog error:", err);
      }
    }

    if (!Array.isArray(list) || list.length === 0) {
      showToast(t('profiles.importEmpty') || 'Nebyly nalezeny žádné profily k importu.', 'info');
      return;
    }

    let importedCount = 0;
    let skippedCount = 0;
    const current = [...customProfiles];

    for (let i = 0; i < list.length; i++) {
      const raw = list[i];
      if (!raw || typeof raw !== 'object') continue;
      const rawName = (raw.name || '').trim();
      if (!rawName) continue;
      const s = raw.settings || raw;

      const isDuplicateName = current.some(p => p.name.trim().toLowerCase() === rawName.toLowerCase());
      const isDuplicateSettings = current.some(p => areProfileSettingsIdentical(p.settings, s));

      if (isDuplicateName || isDuplicateSettings) {
        skippedCount++;
        continue;
      }

      const newId = `profile_${Date.now()}_${Math.random().toString(36).substring(2, 7)}_${i}`;
      current.push({
        id: newId,
        name: rawName,
        createdAt: raw.createdAt || Date.now(),
        updatedAt: Date.now(),
        settings: {
          format: s.format || 'webp',
          formats: Array.isArray(s.formats) && s.formats.length > 0 ? s.formats : [s.format || 'webp'],
          isMultiFormat: Boolean(s.isMultiFormat),
          formatQualities: s.formatQualities || { webp: 80, jpeg: 82, avif: 75 },
          sizeMode: s.sizeMode || 'quality',
          targetFileSizeKB: s.targetFileSizeKB || 150,
          quality: s.quality || 80,
          resize: Boolean(s.resize),
          maxSize: s.maxSize || 2000,
          dontUpscale: s.dontUpscale !== false,
          limitToSmallest: Boolean(s.limitToSmallest),
          cropMode: s.cropMode || (s.socialPreset ? 'canvas' : 'none'),
          socialPreset: s.socialPreset ? { ...s.socialPreset } : null,
          keepColorProfile: Boolean(s.keepColorProfile),
          sharpeningEnabled: Boolean(s.sharpeningEnabled),
          sharpeningStrength: s.sharpeningStrength ?? 15,
          keepMetadata: Boolean(s.keepMetadata),
          watermark: s.watermark ? { ...s.watermark } : { enabled: false },
          filenameTemplate: s.filenameTemplate ? localizeTemplateTokens(s.filenameTemplate, 'cs') : '{název}',
          webOptimization: Boolean(s.webOptimization),
          outputDir: s.outputDir || null,
          useCustomFolderOutput: Boolean(s.useCustomFolderOutput),
          createSubfolder: Boolean(s.createSubfolder)
        }
      });
      importedCount++;
    }

    if (importedCount > 0) {
      handleSaveProfiles(current);
      showToast(
        t('profiles.importSuccess', { count: importedCount }) ||
        `Úspěšně importováno ${importedCount} profilů${skippedCount > 0 ? ` (${skippedCount} duplicit přeskočeno)` : ''}.`,
        'success'
      );
    } else {
      showToast(
        t('profiles.importAllSkipped', { skipped: skippedCount }) ||
        `Všechny profily (${skippedCount}) již v aplikaci existují (duplikáty přeskočeny).`,
        'info'
      );
    }
  }, [customProfiles, handleSaveProfiles, showToast, t]);

  // Derived state for filtering
  const filteredFiles = files.filter(f => {
    if (filter === 'all') return true;
    return f.orientation === filter;
  });

  // Smart folder detection: count unique root folders or source directories
  const { sourceFolderCount, hasFolderBatch } = useMemo(() => {
    const rootSet = new Set();
    let folderFileCount = 0;
    files.forEach(f => {
      if (f.rootDir) {
        rootSet.add(f.rootDir);
        folderFileCount++;
      } else if (f.path) {
        const normalized = f.path.replace(/\\/g, '/');
        const lastSlash = normalized.lastIndexOf('/');
        if (lastSlash !== -1) {
          rootSet.add(normalized.substring(0, lastSlash));
        }
      }
    });
    return {
      sourceFolderCount: rootSet.size,
      hasFolderBatch: folderFileCount > 0
    };
  }, [files]);

  // Calculate true active file
  // index points to the full list index.
  // Preview uses files[activeFileIndex].
  // FileList should show highlight correctly.

  // Central Settings Handlers
  const handleUpdateSetting = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Updates: checked once after startup (if allowed). A found version opens the update window (what's new,
  // download progress, restart to install); with autoUpdate the download starts by itself. A downloaded
  // update also installs when the app quits. After the restart the new version shows "Updated to X".
  const [updateInfo, setUpdateInfo] = useState(null);
  const [updateStatus, setUpdateStatus] = useState({ phase: 'idle' });
  const [updateModalMode, setUpdateModalMode] = useState(null); // 'available' | 'updated' | null
  const [updatedInfo, setUpdatedInfo] = useState(null);
  const checkForUpdatesEnabled = appPreferences.checkForUpdates !== false;
  const autoUpdateEnabled = appPreferences.autoDownloadUpdates === true;
  const autoUpdateRef = useRef(autoUpdateEnabled);
  const dismissedUpdateRef = useRef(appPreferences.dismissedUpdateVersion);
  useEffect(() => {
    autoUpdateRef.current = autoUpdateEnabled;
    dismissedUpdateRef.current = appPreferences.dismissedUpdateVersion;
  }, [autoUpdateEnabled, appPreferences.dismissedUpdateVersion]);

  useEffect(() => {
    if (!window.electron?.onUpdateStatus) return undefined;
    window.electron.getUpdateStatus?.().then((st) => st && setUpdateStatus(st)).catch(() => {});
    return window.electron.onUpdateStatus((st) => setUpdateStatus(st));
  }, []);

  // First start in a new version after an update: show what changed (notes saved when the update was found)
  useEffect(() => {
    (async () => {
    try {
      const pending = JSON.parse(localStorage.getItem('webpsize_pending_update') || 'null');
      if (!pending) return;
      const running = (await window.electron?.getAppVersion?.()) || packageJson.version;
      const parts = (v) => String(v).split('.').map(Number);
      const [a, b] = [parts(pending.version), parts(running)];
      const cmp = a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
      if (cmp === 0) {
        setUpdatedInfo({ version: pending.version, notes: pending.notes || {} });
        setUpdateModalMode('updated');
      }
      // keep the record only while that version is still ahead of the running one
      if (!(cmp > 0)) localStorage.removeItem('webpsize_pending_update');
    } catch (_) { /* ignore */ }
    })();
  }, []);

  const handleUpdateCheckResult = useCallback((result, manual = false) => {
    if (!result?.ok) return;
    setUpdateInfo(result);
    if (!result.newer) return;
    try {
      localStorage.setItem('webpsize_pending_update', JSON.stringify({ version: result.latest, notes: result.notes || {} }));
    } catch (_) { /* ignore */ }
    const skipped = result.latest === dismissedUpdateRef.current;
    if (skipped && !manual) return;
    setUpdateModalMode('available');
    if (result.canAutoInstall && autoUpdateRef.current) window.electron?.downloadUpdate?.();
  }, []);

  useEffect(() => {
    if (!checkForUpdatesEnabled || !window.electron?.checkForUpdate) return undefined;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const result = await window.electron.checkForUpdate();
        if (!cancelled) handleUpdateCheckResult(result);
      } catch (_) { /* offline or blocked: stay silent */ }
    }, 4000);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [checkForUpdatesEnabled, handleUpdateCheckResult]);

  const handleUpdateAppPreference = (key, value) => {
    setAppPreferences(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleResetDefaults = () => {
    // 1. Language back to 'cs'
    if (setLanguage) {
      setLanguage('cs');
    }
    try {
      localStorage.setItem('webpsize_language', 'cs');
    } catch (e) {
      // Ignore
    }

    // 2. Theme back to 'system'
    if (setTheme) {
      setTheme('system');
    }
    try {
      localStorage.setItem('webpsize_theme', 'system');
    } catch (e) {
      // Ignore
    }

    // 3. Reset app preferences while preserving hasSeenOnboarding
    const preservedPreferences = {
      ...DEFAULT_APP_PREFERENCES,
      hasSeenOnboarding: appPreferences?.hasSeenOnboarding !== undefined ? appPreferences.hasSeenOnboarding : true,
      showOnboardingOnNextStartup: false
    };
    setAppPreferences(preservedPreferences);
    try {
      localStorage.setItem('webpsize_app_preferences', JSON.stringify(preservedPreferences));
    } catch (e) {
      // Ignore
    }

    // 4. Reset only export rules and notifications in settings, preserving all other Fast Mode working parameters
    setSettings(prev => ({
      ...prev,
      filenameCollision: 'rename',
      openOutputFolder: true,
      clearQueue: false,
      showNotification: true
    }));

    // The language was just reset too: if it changes, the toast is shown once the Czech translations
    // have loaded (see the effect below), so it is not left in the previous language.
    if (language === 'cs' && loadedLanguage === 'cs') {
      showToast(t('settingsView.confirmReset.successToast') || 'Výchozí nastavení bylo úspěšně obnoveno.', 'success');
    } else {
      pendingResetToastRef.current = true;
    }
  };

  // Fetch metadata helper
  const handleFilesAdded = async (newFiles, meta = {}) => {
    if (!newFiles || newFiles.length === 0) {
      if (meta.scannedFolders > 0) {
        showToast(t('app.notifications.noImagesInFolder'), 'info');
      }
      return;
    }

    // 1. Deduplicate within the incoming batch itself by path
    const seenIncoming = new Set();
    const uniqueIncoming = [];
    for (const f of newFiles) {
      const p = f.path || f.name;
      if (p && !seenIncoming.has(p)) {
        seenIncoming.add(p);
        uniqueIncoming.push(f);
      }
    }

    if (uniqueIncoming.length === 0) return;

    // 2. Filter out files already present in current queue
    const currentPaths = new Set(files.map(f => f.path || f.name));
    const trulyNew = uniqueIncoming.filter(f => !currentPaths.has(f.path || f.name));
    const duplicateCount = uniqueIncoming.length - trulyNew.length;

    if (duplicateCount > 0) {
      showToast(t('app.notifications.duplicatesSkipped', { count: duplicateCount }) || `Přeskočeno ${duplicateCount} duplicitních souborů již přítomných ve frontě`, 'info');
    }

    // Notify with actual unique count and rich folder summary
    if (meta.scannedFolders > 0) {
      const countToShow = trulyNew.length > 0 ? trulyNew.length : uniqueIncoming.length;
      if (countToShow > 0) {
        // 1. Primary files count line (with proper Czech / English pluralization)
        let mainCountText = '';
        if (countToShow === 1) {
          mainCountText = t('app.notifications.filesFound1') || 'Načten 1 podporovaný obrázek.';
        } else if (countToShow >= 2 && countToShow <= 4) {
          mainCountText = t('app.notifications.filesFoundFew', { count: countToShow }) || `Načteny ${countToShow} podporované obrázky.`;
        } else {
          mainCountText = t('app.notifications.filesFoundMany', { count: countToShow }) || `Načteno ${countToShow} podporovaných obrázků.`;
        }

        // 2. Format breakdown line
        const formatEntries = Object.entries(meta.formatCounts || {});
        let formatsLine = '';
        if (formatEntries.length > 0) {
          const breakdown = formatEntries.map(([fmt, cnt]) => `${cnt}× ${fmt}`).join(', ');
          formatsLine = `• ${t('app.notifications.formatsLabel') || 'Formáty'}: ${breakdown}`;
        }

        // 3. Subfolders line (if any)
        const subfoldersList = Array.isArray(meta.subfolders) ? meta.subfolders : [];
        let subfoldersLine = '';
        if (subfoldersList.length > 0) {
          const sfCount = subfoldersList.length;
          if (sfCount === 1) {
            subfoldersLine = `• ${t('app.notifications.containsSubfolder', { name: subfoldersList[0] }) || `Obsahuje podsložku: ${subfoldersList[0]}`}`;
          } else if (sfCount >= 2 && sfCount <= 4) {
            subfoldersLine = `• ${t('app.notifications.containsSubfoldersFew', { count: sfCount, names: subfoldersList.slice(0, 3).join(', ') }) || `Obsahuje ${sfCount} podsložky: ${subfoldersList.slice(0, 3).join(', ')}`}`;
          } else {
            subfoldersLine = `• ${t('app.notifications.containsSubfoldersMany', { count: sfCount, names: subfoldersList.slice(0, 3).join(', ') + '…' }) || `Obsahuje ${sfCount} podsložek: ${subfoldersList.slice(0, 3).join(', ')}…`}`;
          }
        }

        // 4. Unsupported / skipped files line (if any)
        const unsuppTypesEntries = Object.entries(meta.unsupportedTypes || {});
        const totalUnsuppCount = unsuppTypesEntries.reduce((sum, [, c]) => sum + c, 0);
        let unsupportedLine = '';
        if (totalUnsuppCount > 0) {
          const typesBreakdown = unsuppTypesEntries.map(([ext, cnt]) => `${cnt}× ${ext}`).join(', ');
          if (totalUnsuppCount === 1) {
            unsupportedLine = `⚠️ ${t('app.notifications.skippedUnsupported1', { types: typesBreakdown }) || `Přeskočen 1 nepodporovaný soubor (${typesBreakdown})`}`;
          } else if (totalUnsuppCount >= 2 && totalUnsuppCount <= 4) {
            unsupportedLine = `⚠️ ${t('app.notifications.skippedUnsupportedFew', { count: totalUnsuppCount, types: typesBreakdown }) || `Přeskočeny ${totalUnsuppCount} nepodporované soubory (${typesBreakdown})`}`;
          } else {
            unsupportedLine = `⚠️ ${t('app.notifications.skippedUnsupportedMany', { count: totalUnsuppCount, types: typesBreakdown }) || `Přeskočeno ${totalUnsuppCount} nepodporovaných souborů (${typesBreakdown})`}`;
          }
        }

        // Build composite detail text for dialog
        const detailLines = [
          mainCountText,
          ...(formatsLine ? ['', formatsLine] : []),
          ...(subfoldersLine ? [subfoldersLine] : []),
          ...(unsupportedLine ? ['', unsupportedLine] : [])
        ];
        const dialogBody = detailLines.join('\n');

        // Toast: concise summary
        let subfolderSummary = '';
        if (subfoldersList.length === 1) {
          subfolderSummary = t('app.notifications.subfolderOne', { name: subfoldersList[0] }) || `podsložka: ${subfoldersList[0]}`;
        } else if (subfoldersList.length >= 2 && subfoldersList.length <= 4) {
          subfolderSummary = t('app.notifications.subfoldersFew', { count: subfoldersList.length }) || `${subfoldersList.length} podsložky`;
        } else if (subfoldersList.length >= 5) {
          subfolderSummary = t('app.notifications.subfoldersMany', { count: subfoldersList.length }) || `${subfoldersList.length} podsložek`;
        }
        const toastSubfolderPart = subfolderSummary ? ` (${subfolderSummary})` : '';
        showToast(`${mainCountText}${toastSubfolderPart}`, 'success');

        // Display sleek custom FolderImportModal matching app style (replaces ugly native OS dialog)
        setFolderImportData({
          count: countToShow,
          formatCounts: meta.formatCounts || {},
          subfolders: subfoldersList,
          unsupported: meta.unsupported || []
        });
      } else {
        showToast(t('app.notifications.noImagesInFolder'), 'info');
      }
    }

    if (trulyNew.length === 0) return;

    if (!window.electron) {
      setFiles(prev => [...prev, ...trulyNew]);
      return;
    }

    // Get paths
    const paths = trulyNew.map(f => f.path);
    try {
      // Clean session: fresh files in Fast Mode start in 100% original state without old persisted crops
      if (window.electron && window.electron.deleteCrop) {
        paths.forEach(p => {
          if (p) window.electron.deleteCrop(p).catch(() => {});
        });
      }

      // Show the files in the queue right away (Clean session: fresh files start in 100% original state
      // without old persisted crops). Sizes arrive in small batches, so a big folder (hundreds of RAWs,
      // gigabytes to read) never leaves the queue empty until every file has been measured.
      const queuedFiles = trulyNew.map(f => ({
        ...f,
        orientation: f.orientation || 'square',
        crop: isRealCrop(f.crop) ? f.crop : null
      }));

      setFiles(prev => {
        const existing = new Set(prev.map(f => f.path || f.name));
        const filtered = queuedFiles.filter(f => !existing.has(f.path || f.name));
        const combined = [...prev, ...filtered];
        if (prev.length === 0 && filtered.length > 0) {
          setActiveFileIndex(0);
        }
        return combined;
      });

      const METADATA_BATCH = 24;
      for (let i = 0; i < paths.length; i += METADATA_BATCH) {
        const batch = paths.slice(i, i + METADATA_BATCH);
        let metadataList = [];
        try {
          metadataList = await window.electron.getImagesMetadata(batch);
        } catch (batchErr) {
          console.error('Metadata fetch failed', batchErr);
          continue;
        }
        const byPath = new Map((metadataList || []).filter(Boolean).map(m => [m.path, m]));
        if (byPath.size === 0) continue;
        setFiles(prev => prev.map(f => {
          const m = f.path ? byPath.get(f.path) : null;
          if (!m) return f;
          let errorToSet = m.error || f.error;
          if (errorToSet === 'Cannot read file' || errorToSet === 'ERR_UNSUPPORTED_FORMAT') {
            errorToSet = tRef.current('app.errors.ERR_UNSUPPORTED_FORMAT') || 'Nepodporovaný nebo poškozený formát';
          }
          return {
            ...f,
            width: m.width,
            height: m.height,
            orientation: m.orientation || f.orientation || 'square',
            size: m.size || f.size,
            error: errorToSet
          };
        }));
      }
    } catch (e) {
      console.error("Metadata fetch failed", e);
      setFiles(prev => {
        const existing = new Set(prev.map(f => f.path || f.name));
        const filtered = trulyNew.filter(f => !existing.has(f.path || f.name));
        return [...prev, ...filtered];
      });
    }
  };

  // Transfer files selected in Browser Mode to Fast Mode queue
  const handleTransferFromBrowser = async (selectedFiles) => {
    if (!selectedFiles || selectedFiles.length === 0) return;

    const preparedFiles = selectedFiles.map(f => {
      const activeCrop = isRealCrop(f.crop) ? f.crop : null;
      return {
        name: f.name,
        path: f.path,
        size: f.size,
        width: f.width,
        height: f.height,
        orientation: f.orientation || 'square',
        status: 'pending',
        crop: activeCrop
      };
    });

    setFiles(prev => {
      const incomingMap = new Map(preparedFiles.map(f => [f.path, f]));
      // Update any existing files in the queue
      const updatedExisting = prev.map(f => {
        if (incomingMap.has(f.path)) {
          const fresh = incomingMap.get(f.path);
          incomingMap.delete(f.path);
          return {
            ...f,
            ...fresh,
            crop: fresh.crop
          };
        }
        return f;
      });
      // Append any brand new files
      const newItems = Array.from(incomingMap.values());
      const combined = [...updatedExisting, ...newItems];

      // Focus the first transferred file in preview
      const targetIdx = combined.findIndex(f => f.path === preparedFiles[0].path);
      if (targetIdx !== -1) {
        setActiveFileIndex(targetIdx);
      }

      return combined;
    });

    setCurrentMode('fast');
    // Photos already in the queue are only refreshed (e.g. their crop), not added again — say so
    const queuedPaths = new Set(files.map(f => f.path));
    const alreadyQueued = preparedFiles.filter(f => queuedPaths.has(f.path)).length;
    const added = preparedFiles.length - alreadyQueued;
    if (alreadyQueued === 0) {
      showToast(t('browser.selection.selectionTransferred', { count: added }) || `Převedeno ${added} fotografií do Rychlé konverze.`, 'info');
    } else if (added === 0) {
      showToast(t('browser.selection.selectionAlreadyQueued', { count: alreadyQueued }) || `Vybrané fotografie (${alreadyQueued}) už ve frontě jsou – aktualizován jejich ořez.`, 'info');
    } else {
      showToast(t('browser.selection.selectionTransferredPartly', { count: added, existing: alreadyQueued }) || `Převedeno ${added} fotografií, ${alreadyQueued} už ve frontě bylo.`, 'info');
    }
  };

  const handleRemoveFile = (index) => {
    setFiles(prev => {
      const newFiles = [...prev];
      newFiles.splice(index, 1);
      return newFiles;
    });
    if (activeFileIndex === index) {
      setActiveFileIndex(null);
    } else if (activeFileIndex > index) {
      setActiveFileIndex(prev => prev - 1);
    }
  };

  const handleUnsupportedFiles = useCallback((unsupportedFiles) => {
    if (!unsupportedFiles || unsupportedFiles.length === 0) return;
    const limit = 3;
    const names = unsupportedFiles.slice(0, limit).map(f => f.name).join(', ');
    const more = unsupportedFiles.length > limit ? ` ${t('app.notifications.andMore', { count: unsupportedFiles.length - limit })}` : '';

    showToast(`${t('app.notifications.unsupportedBody')}: ${names}${more}`, 'error');

    // Display our unified FolderImportModal with the unsupported files table
    setFolderImportData({
      count: 0,
      formatCounts: {},
      subfolders: [],
      unsupported: unsupportedFiles
    });
  }, [t]);

  // Global window-level Drag & Drop support (allows dropping files anywhere on window)
  useEffect(() => {
    const handleDragOver = (e) => {
      e.preventDefault();
      if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'copy';
      }
    };

    const handleDrop = async (e) => {
      e.preventDefault();

      let droppedItems = [];
      if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
        for (let i = 0; i < e.dataTransfer.items.length; i++) {
          const item = e.dataTransfer.items[i];
          if (item.kind === 'file') {
            const f = item.getAsFile();
            if (f) droppedItems.push(f);
          }
        }
      }
      if (droppedItems.length === 0 && e.dataTransfer.files) {
        droppedItems = Array.from(e.dataTransfer.files);
      }
      if (droppedItems.length === 0) return;

      if (window.electron && window.electron.scanDroppedPaths) {
        const paths = droppedItems.map(f => {
          let p = '';
          if (window.electron && window.electron.getPathForFile) {
            try {
              p = window.electron.getPathForFile(f);
            } catch (err) {
              console.warn('getPathForFile error:', err);
            }
          }
          return p || f.path || '';
        }).filter(Boolean);

        if (paths.length === 0) return;

        // If in Browser Mode: navigate to the dropped folder in Browser Mode without modifying Fast Mode queue!
        if (currentModeRef.current === 'browser') {
          if (window.electron && window.electron.getFolderForPath) {
            try {
              const folder = await window.electron.getFolderForPath(paths[0]);
              if (folder) {
                setBrowserDroppedFolder(folder);
              }
            } catch (err) {
              console.error("Browser mode folder drop failed:", err);
            }
          }
          return;
        }

        try {
          const result = await window.electron.scanDroppedPaths(paths);
          if (result.unsupported && result.unsupported.length > 0) {
            handleUnsupportedFiles(result.unsupported);
          }
          if ((result.files && result.files.length > 0) || (result.scannedFolders > 0)) {
            const filesToAdd = (result.files || []).map(item => {
              if (typeof item === 'string') {
                return { path: item, name: item.split(/[/\\]/).pop() };
              }
              return {
                path: item.path,
                name: item.path.split(/[/\\]/).pop(),
                rootDir: item.rootDir,
                rootName: item.rootName,
                relDir: item.relDir,
              };
            });
            handleFilesAdded(filesToAdd, {
              scannedFolders: result.scannedFolders,
              formatCounts: result.formatCounts,
              subfolders: result.subfolders,
              unsupportedTypes: result.unsupportedTypes,
              unsupported: result.unsupported
            });
          }
        } catch (err) {
          console.error("Window drop failed:", err);
        }
      }
    };

    window.addEventListener('dragover', handleDragOver);
    window.addEventListener('drop', handleDrop);

    return () => {
      window.removeEventListener('dragover', handleDragOver);
      window.removeEventListener('drop', handleDrop);
    };
  }, [handleUnsupportedFiles]);

  // Listen for folder selection trigger
  useEffect(() => {
    if (settings.triggerSelectFolder) {
      setSettings(prev => ({ ...prev, triggerSelectFolder: false }));
      handleSelectOutput();
    }
  }, [settings.triggerSelectFolder]);

  // Migration for new scale properties
  useEffect(() => {
    if (settings.watermark && (settings.watermark.landscapeScale === undefined)) {
      setSettings(prev => ({
        ...prev,
        watermark: {
          ...prev.watermark,
          landscapeScale: prev.watermark.fontSize || 5,
          portraitScale: prev.watermark.fontSize || 5,
          landscapeImageScale: prev.watermark.imageScale || 20,
          portraitImageScale: prev.watermark.imageScale || 20,
        }
      }));
    }
  }, [settings.watermark]);

  // Migration: Ensure watermark is present in state if loaded from stale definition or HMR
  useEffect(() => {
    if (!settings.watermark) {
      setSettings(prev => ({
        ...prev,
        watermark: {
          enabled: false,
          type: 'text',
          text: 'Můj Podpis',
          color: '#ffffff',
          fontSize: 5,
          opacity: 90,
          imagePath: null,
          imageScale: 20,
          position: 'bottom-right',
          paddingX: prev.watermark.padding || 20,
          paddingY: prev.watermark.padding || 20
        }
      }));
    }
  }, [settings.watermark]);

  // Keep t fresh for listeners
  const tRef = useRef(t);
  useEffect(() => {
    tRef.current = t;
    if (pendingResetToastRef.current && loadedLanguage === 'cs') {
      const msg = t('settingsView.confirmReset.successToast');
      if (msg) { // undefined/'' while the translations are still loading
        pendingResetToastRef.current = false;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the toast has to wait for the async-loaded translations
        showToast(msg, 'success');
      }
    }
  }, [t, loadedLanguage, showToast]);

  // XMP sidecar could not be written (main process throttles these)
  useEffect(() => {
    if (!window.electron?.onXmpWriteFailed) return;
    return window.electron.onXmpWriteFailed(({ fileName, error }) => {
      showToast(
        tRef.current('browser.toasts.xmpWriteFailed', { name: fileName, error }) ||
        `Nepodařilo se zapsat .xmp pro „${fileName}“ (${error}).`,
        'error'
      );
    });
  }, [showToast]);

  // IPC Listeners
  useEffect(() => {
    if (window.electron) {
      const handleProgress = (data) => {
        // data: { fileIndex, fileName, status, originalSize, newSize, outPath, error }

        // Translate known errors if needed
        if (data.status === 'error' && data.error) {
          if (data.error === 'ERR_FILE_NOT_FOUND' || data.error.includes('ENOENT') || data.error.includes('not found') || data.error.includes('nenalezen')) {
            data.error = tRef.current('app.errors.ERR_FILE_NOT_FOUND') || 'Zdrojový soubor nebyl nalezen na disku (smazán či přesunut)';
          } else if (data.error === 'ERR_COMPOSITE_TOO_LARGE') {
            data.error = tRef.current('app.errors.ERR_COMPOSITE_TOO_LARGE') || 'Vodoznak je větší než výsledný obrázek';
          } else if (
            data.error === 'ERR_PERMISSION_DENIED' ||
            data.error.includes('EACCES') ||
            data.error.includes('EPERM') ||
            data.error.includes('EROFS') ||
            data.error.includes('unable to open for write') ||
            data.error.includes('write error') ||
            data.error.includes('permission') ||
            data.error.includes('read-only')
          ) {
            data.error = tRef.current('app.errors.ERR_PERMISSION_DENIED') || 'Přístup odepřen: do vybrané složky nelze zapisovat (chybí oprávnění)';
          } else if (data.error === 'ERR_UNSUPPORTED_FORMAT' || data.error.includes('unsupported image format') || data.error.includes('Cannot open') || data.error.includes('corrupt') || data.error.includes('VipsJpeg')) {
            data.error = tRef.current('app.errors.ERR_UNSUPPORTED_FORMAT') || 'Nepodporovaný nebo poškozený formát souboru';
          }
        }

        // Photo-level completion is tracked per batch, independent of the (editable) queue
        const isTerminal = data.status === 'done' || data.status === 'error' || data.status === 'skipped';
        if (isTerminal) {
          const doneSet = batchDoneVariantsRef.current.get(data.fileIndex) || new Set();
          doneSet.add(data.format || '__single');
          batchDoneVariantsRef.current.set(data.fileIndex, doneSet);
          const photoDone = !data.isVariant || doneSet.size >= (data.totalVariants || 1);
          if (photoDone && !completedPhotosSetRef.current.has(data.fileIndex)) {
            completedPhotosSetRef.current.add(data.fileIndex);
            setProgressCount(completedPhotosSetRef.current.size);
          }
        }

        setFiles(prevFiles => {
          const newFiles = [...prevFiles];
          const batchPath = batchPathsRef.current[data.fileIndex];
          const targetIndex = batchPath
            ? newFiles.findIndex(f => f.path === batchPath)
            : data.fileIndex;
          if (targetIndex >= 0 && newFiles[targetIndex]) {
            const current = newFiles[targetIndex];
            const variants = current.variants ? { ...current.variants } : {};
            if (data.format) {
              variants[data.format] = {
                format: data.format,
                status: data.status,
                newSize: data.newSize,
                outPath: data.outPath,
                error: data.error,
                targetSizeMet: data.targetSizeMet,
                finalQuality: data.finalQuality
              };
            }

            const variantList = Object.values(variants);

            const allDone = variantList.length > 0 && variantList.every(v => v.status === 'done' || v.status === 'skipped');
            const anyError = variantList.some(v => v.status === 'error');
            const allErrors = variantList.length > 0 && variantList.every(v => v.status === 'error');

            let aggregatedStatus = current.status;
            if (data.status === 'converting') {
              aggregatedStatus = 'converting';
            } else if (allErrors) {
              aggregatedStatus = 'error';
            } else if (anyError) {
              aggregatedStatus = 'done'; // partial success
            } else if (allDone) {
              aggregatedStatus = 'done';
            }

            const combinedSize = variantList.filter(v => v.status === 'done').reduce((acc, v) => acc + (v.newSize || 0), 0);

            const { fileIndex: _ignoredBatchIndex, ...progressData } = data;
            newFiles[targetIndex] = {
              ...current,
              ...progressData,
              variants,
              status: aggregatedStatus,
              newSize: combinedSize > 0 ? combinedSize : (data.newSize || current.newSize)
            };
          }
          return newFiles;
        });

        // Check if all done (optional, or just rely on manual state)
      };

      const unsubscribe = window.electron.onProgress(handleProgress);
      return () => {
        if (typeof unsubscribe === 'function') {
          unsubscribe();
        }
      };
    }
  }, []);

  // Preview State
  const [previewData, setPreviewData] = useState(null);
  const previewSeqRef = useRef(0);
  const lastPreviewFilePathRef = useRef(null);

  // Generate Preview Effect (Debounced)
  useEffect(() => {
    const currentPath = files[activeFileIndex]?.path;

    // Instantly invalidate stale preview ONLY when switching to a DIFFERENT active photo
    if (lastPreviewFilePathRef.current !== currentPath) {
      lastPreviewFilePathRef.current = currentPath;
      setPreviewData(null);
    }

    if (!files[activeFileIndex] || !window.electron || !window.electron.generatePreview) {
      return;
    }

    const file = files[activeFileIndex];
    const seq = ++previewSeqRef.current;

    const timer = setTimeout(async () => {
      try {
        const cropToUse = file.crop;
        const data = await window.electron.generatePreview(file.path, settings, cropToUse);
        if (seq === previewSeqRef.current) {
          setPreviewData(data);
        }
      } catch (e) {
        if (seq === previewSeqRef.current) {
          console.error("Preview generation failed", e);
          setPreviewData(null);
        }
      }
    }, 60); // Snappy 60ms debounce for ultra-smooth slider dragging

    return () => clearTimeout(timer);
  }, [
    files[activeFileIndex]?.path,
    files[activeFileIndex]?.crop,
    settings.quality,
    settings.sizeMode,
    settings.targetFileSizeKB,
    settings.resize,
    settings.maxSize,
    settings.format,
    settings.isMultiFormat,
    JSON.stringify(settings.formats),
    JSON.stringify(settings.formatQualities),
    settings.sharpeningEnabled,
    settings.sharpeningStrength,
    settings.keepColorProfile,
    settings.socialPreset
  ]);


  const handleSelectOutput = async () => {
    if (window.electron && window.electron.selectOutputFolder) { // Check for new API
      const path = await window.electron.selectOutputFolder();
      if (path) {
        setSettings(prev => ({ ...prev, outputDir: path }));
      }
    } else if (window.electron && window.electron.selectFolder) {
      // Fallback or legacy (though legacy is broken for this use case, we prefer new)
    }
  };

  const handleRemoveMultiple = (indices) => {
    const set = indices instanceof Set ? indices : new Set(indices);
    setFiles(prev => {
      const remaining = prev.filter((_, idx) => !set.has(idx));
      if (remaining.length > 0) {
        setActiveFileIndex(0);
      } else {
        setActiveFileIndex(null);
      }
      return remaining;
    });
  };

  const handleRequestRemoveFile = useCallback((index) => {
    if (files[index]) {
      setPendingDelete({
        type: 'single',
        index,
        file: files[index]
      });
    }
  }, [files]);

  const handleRequestRemoveMultiple = useCallback((indices) => {
    const indicesArray = Array.from(indices);
    if (indicesArray.length === 0) return;
    if (indicesArray.length === 1) {
      handleRequestRemoveFile(indicesArray[0]);
      return;
    }
    const filesToDelete = indicesArray.map(idx => files[idx]).filter(Boolean);
    setPendingDelete({
      type: 'multiple',
      indices: indicesArray,
      files: filesToDelete
    });
  }, [files, handleRequestRemoveFile]);

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;

    if (pendingDelete.type === 'single') {
      handleRemoveFile(pendingDelete.index);
    } else if (pendingDelete.type === 'multiple') {
      handleRemoveMultiple(pendingDelete.indices);
    }
    setPendingDelete(null);
  };

  const handleCancelDelete = () => {
    setPendingDelete(null);
  };

  const handleRequestRemoveFileRef = useRef(handleRequestRemoveFile);
  handleRequestRemoveFileRef.current = handleRequestRemoveFile;

  const handleCropChange = useCallback((cropData) => {
    if (activeFileIndex === null || !files[activeFileIndex]) return;
    const activeFile = files[activeFileIndex];
    setFiles(prev => {
      const next = [...prev];
      if (next[activeFileIndex]) {
        next[activeFileIndex] = {
          ...next[activeFileIndex],
          crop: cropData
        };
      }
      return next;
    });

    if (activeFile && activeFile.path && window.electron && window.electron.setCrop) {
      window.electron.setCrop(activeFile.path, cropData).catch(err => {
        console.warn('Failed to persist crop:', err);
      });
    }
  }, [activeFileIndex, files]);

  const handleRemoveCrop = useCallback(() => {
    if (activeFileIndex === null || !files[activeFileIndex]) return;
    const activeFile = files[activeFileIndex];
    setFiles(prev => {
      const next = [...prev];
      if (next[activeFileIndex]) {
        next[activeFileIndex] = {
          ...next[activeFileIndex],
          crop: null
        };
      }
      return next;
    });

    if (activeFile && activeFile.path && window.electron && window.electron.deleteCrop) {
      window.electron.deleteCrop(activeFile.path).catch(err => {
        console.warn('Failed to delete crop:', err);
      });
    }
  }, [activeFileIndex, files]);

  const handleApplyCropToAll = useCallback(async (cropData) => {
    if (!cropData || !files || files.length === 0) return;
    const updatedFiles = files.map(f => {
      const tW = f.width || 1200;
      const tH = f.height || 800;
      const adapted = adaptCropToTarget(cropData, tW, tH);
      return {
        ...f,
        crop: adapted
      };
    });
    setFiles(updatedFiles);

    const ipcBatchItems = updatedFiles
      .filter(f => f.path && f.crop)
      .map(f => ({ filePath: f.path, crop: f.crop }));

    if (ipcBatchItems.length > 0 && window.electron?.setCropBatch) {
      try {
        await window.electron.setCropBatch(ipcBatchItems);
      } catch (err) {
        console.warn('Failed to batch persist crops:', err);
      }
    }

    const count = updatedFiles.length;
    showToast(t('crop.appliedToAll', { count }) || `Ořez byl aplikován na ${count} fotografií.`, 'success');
  }, [files, showToast, t]);

  const handleStartClick = () => {
    if (isConvertingRef.current) return;
    if (files.length === 0) return;

    if (appPreferences.upscaleWarningEnabled !== false && !settings.socialPreset && settings.resize && settings.maxSize) {
      const affected = files.filter(f => {
        if (!f.width || !f.height) return false;
        return Math.max(f.width, f.height) < settings.maxSize;
      });

      if (affected.length > 0) {
        setUpscaleWarningFiles(affected);
        setShowUpscaleWarning(true);
        return;
      }
    }

    setShowSummary(true);
  };

  const handleExcludeUpscaleAndStart = (excludedList) => {
    setShowUpscaleWarning(false);
    const excludedSet = new Set(excludedList.map(f => f.path || f.name));
    setFiles(prev => {
      const remaining = prev.filter(f => !excludedSet.has(f.path || f.name));
      if (remaining.length > 0) {
        setActiveFileIndex(0);
        setTimeout(() => {
          setShowSummary(true);
        }, 50);
      } else {
        setActiveFileIndex(null);
      }
      return remaining;
    });
  };

  // Paste from clipboard handler (supporting screenshots, Desktop screens, and copied files)
  const handlePasteFromClipboard = useCallback(async (isManualTrigger = false) => {
    if (window.electron && window.electron.readClipboardImage) {
      try {
        const res = await window.electron.readClipboardImage();
        if (res && res.success) {
          // Switch to Fast Mode so user immediately sees preview & crop
          setCurrentMode('fast');

          if (res.file) {
            // Raw clipboard bitmap saved to temporary PNG
            setFiles(prev => {
              const next = [...prev, res.file];
              setActiveFileIndex(next.length - 1);
              return next;
            });

            showToast(
              t('app.notifications.clipboardPasted', { dims: `${res.file.width} × ${res.file.height}` }) ||
              `📸 Snímek vložen ze schránky (${res.file.width} × ${res.file.height} px) • Ořez připraven`,
              'success'
            );
            return true;
          } else if (res.filePath) {
            // Single file path (from Finder, path text, or recent Desktop screenshot)
            const baseName = res.filePath.split(/[/\\]/).pop();
            const newObj = {
              path: res.filePath,
              name: baseName,
              autoOpenCrop: Boolean(res.autoOpenCrop)
            };
            handleFilesAdded([newObj]);

            showToast(
              res.source === 'recent_desktop_screenshot'
                ? (t('app.notifications.desktopScreenshotPasted') || `📸 Snímek z plochy vložen • Ořez připraven`)
                : (t('app.notifications.filePastedToQueue', { name: baseName }) || `Soubor vložen do fronty: ${baseName}`),
              'success'
            );
            return true;
          } else if (res.filePaths && res.filePaths.length > 0) {
            // Multiple file paths from Finder
            const newObjs = res.filePaths.map(p => ({
              path: p,
              name: p.split(/[/\\]/).pop()
            }));
            handleFilesAdded(newObjs);
            return true;
          }
        } else if (res && res.unsupported && res.unsupported.length > 0) {
          handleUnsupportedFiles(res.unsupported);
          return true;
        } else if (isManualTrigger) {
          showToast(t('app.notifications.clipboardEmpty') || 'Ve schránce ani na ploše nebyl nalezen žádný nový snímek ani obrázek.', 'info');
        }
      } catch (err) {
        console.error('Failed to read clipboard image:', err);
        if (isManualTrigger) {
          showToast(t('app.notifications.clipboardEmpty') || 'Ve schránce nebyl nalezen žádný obrázek.', 'info');
        }
      }
    }
    return false;
  }, [t, handleFilesAdded, handleUnsupportedFiles]);

  // One user paste can arrive through several channels at once (Cmd+V keydown, the DOM 'paste' event that
  // Edit → Paste triggers via webContents.paste(), and the 'menu-paste' IPC). Only the first one is handled.
  const lastPasteClaimRef = useRef(0);
  const claimPaste = useCallback(() => {
    const now = Date.now();
    if (now - lastPasteClaimRef.current < 600) return false;
    lastPasteClaimRef.current = now;
    return true;
  }, []);

  // Keyboard Shortcuts (Global)
  useEffect(() => {
    const handleKeyDown = async (e) => {
      const activeEl = document.activeElement;
      const targetTag = (e.target?.tagName || activeEl?.tagName || '').toLowerCase();
      const isInput = ['input', 'textarea'].includes(targetTag) || e.target?.isContentEditable || activeEl?.isContentEditable;

      const isCmdOrCtrl = e.metaKey || e.ctrlKey;

      // Cmd+V / Ctrl+V -> Paste Image from Clipboard into Fast Mode
      if (isCmdOrCtrl && (e.code === 'KeyV' || e.key === 'v' || e.key === 'V')) {
        if (isInput) return; // Allow normal text pasting inside input fields
        if (currentMode === 'browser') {
          // Allow BrowserMode's shortcut handler to process crop paste
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        if (claimPaste()) handlePasteFromClipboard(true);
        return;
      }

      if (isInput) return;

      // Cmd+O / Ctrl+O -> Open Files
      if (isCmdOrCtrl && e.code === 'KeyO') {
        e.preventDefault();
        handleOpenFile();
      }

      // Cmd+Enter / Ctrl+Enter -> Start Conversion (Fast mode only, never while a conversion is running)
      if (isCmdOrCtrl && e.key === 'Enter') {
        if (currentMode !== 'fast' || isConvertingRef.current) return;
        e.preventDefault();
        handleStartClick();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [files, activeFileIndex, currentMode, handlePasteFromClipboard, claimPaste]); // Závislosti

  // Listen for Menu -> Edit -> Paste
  useEffect(() => {
    if (!window.electron?.onMenuPaste) return;
    const unsub = window.electron.onMenuPaste(() => {
      const activeEl = document.activeElement;
      const targetTag = (activeEl?.tagName || '').toLowerCase();
      if (['input', 'textarea'].includes(targetTag) || activeEl?.isContentEditable) {
        return;
      }
      if (currentMode === 'browser') {
        return;
      }
      if (!claimPaste()) return;
      handlePasteFromClipboard(true);
    });
    return unsub;
  }, [handlePasteFromClipboard, currentMode, claimPaste]);

  // Global Paste Event Listener (Cmd+V / Ctrl+V / Edit -> Paste)
  useEffect(() => {
    const handlePaste = async (e) => {
      // 1. Do not intercept if typing in an input, textarea, or contentEditable
      const targetTag = (e.target?.tagName || '').toLowerCase();
      if (['input', 'textarea'].includes(targetTag) || e.target?.isContentEditable) {
        return;
      }

      if (currentMode === 'browser') {
        return;
      }

      // Already handled through the keyboard shortcut or the menu IPC
      if (!claimPaste()) {
        e.preventDefault();
        return;
      }

      // 2. Check if clipboard data contains image item
      if (e.clipboardData && e.clipboardData.items) {
        for (let i = 0; i < e.clipboardData.items.length; i++) {
          const item = e.clipboardData.items[i];
          if (item.type && item.type.startsWith('image/')) {
            const blob = item.getAsFile();
            if (blob && window.electron?.saveClipboardBuffer) {
              try {
                e.preventDefault();
                const arrayBuf = await blob.arrayBuffer();
                const res = await window.electron.saveClipboardBuffer(arrayBuf);
                if (res && res.success && res.file) {
                  setCurrentMode('fast');
                  setFiles(prev => {
                    const next = [...prev, res.file];
                    setActiveFileIndex(next.length - 1);
                    return next;
                  });
                  showToast(
                    t('app.notifications.clipboardPasted', { dims: `${res.file.width} × ${res.file.height}` }) ||
                    `📸 Snímek vložen ze schránky (${res.file.width} × ${res.file.height} px) • Ořez připraven`,
                    'success'
                  );
                  return;
                }
              } catch (pasteErr) {
                console.warn('saveClipboardBuffer failed:', pasteErr);
              }
            }
          }
        }
      }

      // 3. Try Electron clipboard image
      const handled = await handlePasteFromClipboard(false);
      if (handled) {
        e.preventDefault();
        return;
      }

      // 4. Fallback: check clipboardData files (e.g. copied images in Finder/Explorer)
      if (e.clipboardData && e.clipboardData.files && e.clipboardData.files.length > 0) {
        const filesList = Array.from(e.clipboardData.files);
        const validImages = filesList.filter(f => 
          f.type?.startsWith('image/') || 
          /\.(jpe?g|png|webp|avif|gif|tiff?|bmp|nef|nrw|cr2|cr3|crw|arw|dng|raf|rw2|orf|heic|heif)$/i.test(f.name || f.path || '')
        );
        const unsupportedFiles = filesList.filter(f => !validImages.includes(f));
        if (unsupportedFiles.length > 0 && validImages.length === 0) {
          e.preventDefault();
          handleUnsupportedFiles(unsupportedFiles.map(f => ({
            name: f.name,
            path: f.path,
            reason: 'ERR_UNSUPPORTED_FORMAT'
          })));
          return;
        }
        if (validImages.length > 0) {
          e.preventDefault();
          setCurrentMode('fast');
          handleFilesAdded(validImages);
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handlePasteFromClipboard, handleFilesAdded, handleUnsupportedFiles, currentMode, claimPaste]);

  // Listen for Menu -> Open File & Open Folder
  useEffect(() => {
    const unsubs = [];
    if (window.electron && window.electron.onMenuOpenFile) {
      unsubs.push(window.electron.onMenuOpenFile(() => {
        handleOpenFile();
      }));
    }
    if (window.electron && window.electron.onMenuOpenFolder) {
      unsubs.push(window.electron.onMenuOpenFolder(() => {
        handleOpenFolder();
      }));
    }
    return () => {
      unsubs.forEach(fn => fn && fn());
    };
  }, [handleFilesAdded]);

  const handleOpenFile = async () => {
    if (window.electron && window.electron.openFileDialog) {
      const paths = await window.electron.openFileDialog();
      if (paths && paths.length > 0) {
        if (window.electron.scanDroppedPaths) {
          try {
            const scanResult = await window.electron.scanDroppedPaths(paths);
            if (scanResult.unsupported && scanResult.unsupported.length > 0) {
              handleUnsupportedFiles(scanResult.unsupported);
            }
            if ((scanResult.files && scanResult.files.length > 0) || (scanResult.scannedFolders > 0)) {
              const files = (scanResult.files || []).map(item => {
                if (typeof item === 'string') {
                  return { path: item, name: item.split(/[/\\]/).pop() };
                }
                return {
                  path: item.path,
                  name: item.path.split(/[/\\]/).pop(),
                  rootDir: item.rootDir,
                  rootName: item.rootName,
                  relDir: item.relDir,
                };
              });
              handleFilesAdded(files, {
                scannedFolders: scanResult.scannedFolders,
                formatCounts: scanResult.formatCounts,
                subfolders: scanResult.subfolders,
                unsupportedTypes: scanResult.unsupportedTypes,
                unsupported: scanResult.unsupported
              });
              return;
            }
          } catch (err) {
            console.warn('Smart scan in handleOpenFile failed, falling back to flat list', err);
          }
        }
        const files = paths.map(path => ({
          path,
          name: path.split(/[/\\]/).pop(),
        }));
        handleFilesAdded(files);
      }
    }
  };

  const handleOpenFolder = async () => {
    if (window.electron && window.electron.selectFolder) {
      const results = await window.electron.selectFolder();
      if (results) {
        const files = results.map(item => {
          if (typeof item === 'string') {
            return {
              path: item,
              name: item.split(/[/\\]/).pop(),
            };
          }
          return {
            path: item.path,
            name: item.path.split(/[/\\]/).pop(),
            rootDir: item.rootDir,
            rootName: item.rootName,
            relDir: item.relDir,
          };
        });
        const uniqueRoots = new Set(files.map(f => f.rootDir).filter(Boolean));
        handleFilesAdded(files, { scannedFolders: uniqueRoots.size || 1 });
      }
    }
  };

  // Context Menu Action Listener
  useEffect(() => {
    if (window.electron && window.electron.onContextMenuAction) {
      // Remove potential existing listeners to avoid duplicates?
      // Electron API usually adds listener. React StrictMode might duplicate.
      // Better design: single listener that calls state setters.

      window.electron.onContextMenuAction(({ action, index }) => {
        if (action === 'remove') {
          handleRequestRemoveFileRef.current?.(index);
        } else if (action === 'set-active') {
          setActiveFileIndex(index);
        }
      });
    }
  }, []); // Run once on mount

  // Stop: photos already being processed are finished, the rest is not started (see 'cancel-conversion')
  const handleStopConversion = async () => {
    if (!isConvertingRef.current || isStoppingConversion) return;
    setIsStoppingConversion(true);
    try {
      await window.electron?.cancelConversion?.();
    } catch (e) {
      console.error('Failed to request conversion stop', e);
    }
  };

  const handleStartConversion = async () => {
    setShowSummary(false);

    if (files.length === 0) return;
    if (!window.electron) {
      alert("Electron Environment not found");
      return;
    }
    if (isConvertingRef.current) return;

    isConvertingRef.current = true;
    setIsConverting(true);
    setSettings(prev => ({ ...prev, converting: true }));
    completedPhotosSetRef.current.clear();
    batchDoneVariantsRef.current = new Map();
    batchPathsRef.current = files.map(f => f.path);
    setProgressCount(0);

    // Reset file statuses and prior export errors
    setFiles(prev => prev.map(f => ({ ...f, status: 'pending', error: undefined, variants: {} })));

    try {
      const sanitizedFiles = files.map(f => ({
        name: f.name,
        path: f.path,
        size: f.size,
        width: f.width,
        height: f.height,
        crop: f.crop,
        rootDir: f.rootDir,
        rootName: f.rootName,
        relDir: f.relDir,
        isFromClipboard: f.isFromClipboard
      }));
      const effectiveSettings = {
        ...settings,
        outputDir: (sourceFolderCount > 1 && !settings.useCustomFolderOutput) ? null : (settings.outputDir || null)
      };
      const result = await window.electron.convertImages(sanitizedFiles, effectiveSettings);
      console.log("Conversion complete:", result);

      if (result?.cancelled) {
        // Converted photos leave the queue; photos not started (and failed ones) stay for another run
        const doneSet = new Set((result.completedPaths || []).filter(Boolean));
        let leftCount = 0;
        setFiles(prev => {
          const remaining = prev
            .filter(f => !doneSet.has(f.path))
            .map(f => (f.status === 'converting' || f.status === 'pending') ? { ...f, status: undefined, variants: {} } : f);
          leftCount = remaining.length;
          setActiveFileIndex(remaining.length > 0 ? 0 : null);
          return remaining;
        });
        showToast(
          t('app.notifications.conversionStopped', { done: doneSet.size, left: Math.max(leftCount, result.notStartedCount || 0) })
            || `Převod zastaven. Převedeno: ${doneSet.size}, ve frontě zůstává: ${result.notStartedCount || 0}.`,
          'info'
        );
        setExportStats(result);
        setShowExportStats(true);
        return;
      }
      
      const isMulti = Boolean(settings.isMultiFormat && Array.isArray(settings.formats) && settings.formats.length > 1);
      const activeFmtsCount = isMulti ? settings.formats.length : 1;
      const countMsg = activeFmtsCount > 1
        ? `${result.totalFiles} ${t('modal.exportStats.photos') || 'fotografií'} (${result.successCount} ${t('modal.exportStats.outputFiles') || 'výstupních souborů'})`
        : `${result.successCount} ${t('app.notifications.filesSaved')}`;

      if (settings.showNotification !== false) {
        if (window.electron && window.electron.showNotification) {
          window.electron.showNotification(
            t('app.notifications.conversionComplete'),
            countMsg,
            'info'
          );
        } else {
          try {
            new Notification(t('app.notifications.conversionComplete'), { body: countMsg });
          } catch (_) {}
        }
      }

      showToast(`${t('app.notifications.conversionComplete')}: ${countMsg}`, 'success');

      // Display Export Statistics summary modal
      setExportStats(result);
      setShowExportStats(true);

      if (settings.clearQueue) {
        // Remove only the files of this batch; files added during the conversion stay queued, and so do
        // files that failed (the setting is "clear after a SUCCESSFUL batch" – they can be fixed and retried)
        const failedSet = new Set((result?.failedFiles || []).map(f => f.path).filter(Boolean));
        const batchSet = new Set(batchPathsRef.current.filter(p => !failedSet.has(p)));
        setFiles(prev => {
          const remaining = prev.filter(f => !batchSet.has(f.path));
          setActiveFileIndex(remaining.length > 0 ? 0 : null);
          return remaining;
        });
      }
    } catch (e) {
      console.error("Conversion failed:", e);
      showToast(t('app.notifications.exportError', { error: e.message || e }) || `Chyba při exportu: ${e.message || e}`, 'error');
    } finally {
      isConvertingRef.current = false;
      setIsConverting(false);
      setIsStoppingConversion(false);
      setSettings(prev => ({ ...prev, converting: false }));
      completedPhotosSetRef.current.clear();
      setProgressCount(0);
    }
  };

  // Calculate safe max size (smallest of all files' max dimension)
  const maxAllowedSize = React.useMemo(() => {
    // If strict limit is disabled, allow up to 6000px (User request)
    if (!settings.limitToSmallest) return 6000;

    if (files.length === 0) return 6000; // Default if no files
    return Math.min(...files.map(f => Math.max(f.width || 0, f.height || 0)));
  }, [files, settings.limitToSmallest]);

  // Pass extended settings to panel
  const isMulti = Boolean(settings.isMultiFormat && Array.isArray(settings.formats) && settings.formats.length > 1);
  const activeFormatsCount = isMulti ? settings.formats.length : 1;
  const totalOutputFiles = files.length * activeFormatsCount;
  const completedPhotosCount = files.filter(f => f.status === 'done' || f.status === 'error' || f.status === 'skipped').length;
  const settingsProps = {
    ...settings,
    totalFiles: totalOutputFiles,
    inputFilesCount: files.length,
    activeFormatsCount,
    progressCount: progressCount,
    onStart: handleStartClick,
    maxAllowedSize: maxAllowedSize
  };

  // Signal App Ready
  useEffect(() => {
    if (window.electron && window.electron.appReady) {
      // Small delay to ensure paint
      requestAnimationFrame(() => {
        window.electron.appReady();
      });
    }
  }, []);

  return (
    <div className="app-container">
      <Header currentMode={currentMode} onModeChange={setCurrentMode} />

      {/* 1. Fast Mode (preserved in DOM to retain working queue and parameters) */}
      <main
        className="main-content"
        style={{
          display: currentMode === 'fast' ? undefined : 'none'
        }}
      >
        <div 
          className="layout-grid"
          style={fastLayoutMode === 'vertical' ? {
            display: 'flex',
            gridTemplateColumns: 'none',
            gap: 0,
            height: '100%',
            overflow: 'hidden'
          } : undefined}
        >
          <div 
            className="left-panel"
            style={fastLayoutMode === 'vertical' ? {
              width: '350px',
              flexShrink: 0,
              marginRight: '16px'
            } : undefined}
          >
            <div className="left-panel-scroll">
              <DropZone
                onFilesSelected={handleFilesAdded}
                onUnsupportedFiles={handleUnsupportedFiles}
                onPasteFromClipboard={() => handlePasteFromClipboard(true)}
              />
              <SettingsPanel
                settings={settingsProps}
                onSettingsChange={setSettings}
                activeFile={files[activeFileIndex]}
                previewData={previewData}
                sourceFolderCount={sourceFolderCount}
                hasFolderBatch={hasFolderBatch}
                customProfiles={customProfiles}
                onApplyProfile={handleApplyProfile}
                onCreateProfile={handleCreateProfile}
                onUpdateProfile={handleUpdateProfile}
                onDuplicateProfile={handleDuplicateProfile}
                onDeleteProfile={handleDeleteProfile}
              />
            </div>

            <div className="left-panel-footer">
              {(() => {
                const activeConverting = isConverting || Boolean(settings.converting);
                return (
                  <>
                    <button
                      onClick={handleStartClick}
                      disabled={activeConverting || files.length === 0}
                      className={activeConverting ? 'export-btn-converting' : ''}
                      style={{
                        width: '100%',
                        padding: '13px 16px',
                        background: 'linear-gradient(135deg, var(--accent-color), #3a86ff)',
                        border: 'none',
                        color: '#fff',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '14px',
                        fontWeight: 600,
                        cursor: activeConverting ? 'wait' : (files.length === 0 ? 'not-allowed' : 'pointer'),
                        opacity: files.length === 0 ? 0.6 : 1,
                        boxShadow: files.length > 0 && !activeConverting ? '0 4px 14px var(--accent-glow)' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        position: 'relative',
                        overflow: 'hidden',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      {activeConverting && (
                        <Loader2 size={15} className="animate-spin" style={{ flexShrink: 0 }} />
                      )}
                      <span>
                        {activeConverting ? (
                          progressCount !== undefined ? (
                            `${t('app.actions.converting')} (${progressCount} / ${files.length})`
                          ) : t('app.actions.converting')
                        ) : t('app.actions.start')}
                      </span>

                      {/* Decent animated loading line across the bottom edge of the button */}
                      {activeConverting && (
                        <div style={{
                          position: 'absolute',
                          bottom: 0,
                          left: 0,
                          right: 0,
                          height: '3px',
                          background: 'rgba(0, 0, 0, 0.25)',
                          overflow: 'hidden',
                          borderBottomLeftRadius: 'var(--radius-sm)',
                          borderBottomRightRadius: 'var(--radius-sm)'
                        }}>
                          <div
                            className="export-loading-line"
                            style={{
                              width: '40%',
                              height: '100%',
                              background: 'linear-gradient(90deg, transparent, #ffffff, #93c5fd, #ffffff, transparent)',
                              boxShadow: '0 0 10px #ffffff, 0 0 6px #60a5fa'
                            }}
                          />
                        </div>
                      )}
                    </button>

                    {activeConverting && files.length > 0 && (
                      <>
                        <div style={{
                          width: '100%',
                          height: '5px',
                          backgroundColor: 'rgba(255, 255, 255, 0.08)',
                          borderRadius: '3px',
                          marginTop: '8px',
                          overflow: 'hidden',
                          position: 'relative'
                        }}>
                          <div style={{
                            width: `${Math.max(4, Math.min(100, Math.round(((progressCount || 0) / (files.length || 1)) * 100)))}%`,
                            height: '100%',
                            background: 'linear-gradient(90deg, var(--accent-color), #38bdf8)',
                            borderRadius: '3px',
                            transition: 'width 0.25s ease-out',
                            position: 'relative',
                            overflow: 'hidden'
                          }}>
                            {/* Moving highlight shimmer across the active progress bar */}
                            <div
                              className="export-loading-line"
                              style={{
                                width: '100%',
                                height: '100%',
                                background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.6), transparent)'
                              }}
                            />
                          </div>
                        </div>
                        {activeFormatsCount > 1 && (
                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '11px',
                            color: 'var(--text-secondary)',
                            marginTop: '6px',
                            padding: '0 2px'
                          }}>
                            <span>{progressCount} / {files.length} {t('modal.exportStats.photos') || 'fotografií'}</span>
                            <span style={{ color: 'var(--accent-color)', fontWeight: 500 }}>
                              {activeFormatsCount === 1
                                ? (t('app.actions.formatsPerPhotoOne', { count: activeFormatsCount }) || '1 formát / foto')
                                : (activeFormatsCount >= 2 && activeFormatsCount <= 4)
                                  ? (t('app.actions.formatsPerPhotoFew', { count: activeFormatsCount }) || `${activeFormatsCount} formáty / foto`)
                                  : (t('app.actions.formatsPerPhotoMany', { count: activeFormatsCount }) || `${activeFormatsCount} formátů / foto`)}
                            </span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={handleStopConversion}
                          disabled={isStoppingConversion}
                          style={{
                            width: '100%',
                            marginTop: '8px',
                            padding: '7px 12px',
                            borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--card-border)',
                            background: 'transparent',
                            color: isStoppingConversion ? 'var(--text-secondary)' : 'var(--text-primary)',
                            fontSize: '12px',
                            fontWeight: 500,
                            cursor: isStoppingConversion ? 'wait' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '6px'
                          }}
                        >
                          {isStoppingConversion
                            ? <Loader2 size={13} className="animate-spin" />
                            : <Square size={11} fill="currentColor" />}
                          <span>
                            {isStoppingConversion
                              ? (t('app.actions.stoppingConversion') || 'Zastavuji – dokončuji rozpracované fotky…')
                              : (t('app.actions.stopConversion') || 'Zastavit převod')}
                          </span>
                        </button>
                      </>
                    )}
                  </>
                );
              })()}
            </div>
          </div>

          {fastLayoutMode === 'vertical' ? (
            <>
              {/* 2. Middle Panel: Preview taking 100% full height */}
              <div style={{ flex: 1, minWidth: '320px', height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <PreviewPanel
                  isActive={currentMode === 'fast'}
                  file={files[activeFileIndex]}
                  watermark={settings.watermark}
                  previewData={previewData}
                  settings={settings}
                  onCropChange={handleCropChange}
                  onRemoveCrop={handleRemoveCrop}
                  onApplyCropToAll={handleApplyCropToAll}
                  height="100%"
                />
              </div>

              {/* Vertical Splitter between Preview and Queue */}
              <div
                role="separator"
                aria-orientation="vertical"
                title={t('app.layout.splitterVerticalTooltip') || 'Tažením myši upravte šířku fronty • Dvojklik pro reset'}
                onMouseDown={handleVerticalSplitterMouseDown}
                onDoubleClick={() => {
                  setQueueWidth(320);
                  try { localStorage.setItem('webpsize_fast_queue_width', '320'); } catch (_) {}
                }}
                style={{
                  width: '14px',
                  margin: '0 2px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'col-resize',
                  userSelect: 'none',
                  zIndex: 10,
                  flexShrink: 0
                }}
              >
                <div
                  style={{
                    width: '4px',
                    height: '48px',
                    borderRadius: '2px',
                    background: isDraggingVerticalSplitter ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.22)',
                    boxShadow: isDraggingVerticalSplitter ? '0 0 10px var(--accent-color)' : 'none',
                    transition: isDraggingVerticalSplitter ? 'none' : 'background 0.2s ease, box-shadow 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (!isDraggingVerticalSplitter) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.5)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isDraggingVerticalSplitter) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.22)';
                    }
                  }}
                />
              </div>

              {/* 3. Right Panel: Queue Column on the right */}
              <div 
                ref={queuePanelRef}
                className="queue-panel-container"
                style={{ width: `${queueWidth}px`, flexShrink: 0, height: '100%', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}
              >
                <FileList
                  isActive={currentMode === 'fast'}
                  files={files}
                  filter={filter}
                  onFilterChange={setFilter}
                  filteredFiles={filteredFiles}
                  activeIndex={activeFileIndex}
                  onSelect={setActiveFileIndex}
                  onClear={handleClearFiles}
                  onFilesSelected={handleFilesAdded}
                  onRemove={handleRequestRemoveFile}
                  onRemoveMultiple={handleRequestRemoveMultiple}
                  onUnsupportedFiles={handleUnsupportedFiles}
                  onPasteFromClipboard={() => handlePasteFromClipboard(true)}
                  isVerticalLayout={true}
                  onToggleLayout={handleToggleFastLayout}
                />
              </div>
            </>
          ) : (
            <div className="right-panel">
              <div 
                ref={previewContainerRef}
                className="preview-container"
                style={{ height: `${previewHeight}px`, flexShrink: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
              >
                <PreviewPanel
                  isActive={currentMode === 'fast'}
                  file={files[activeFileIndex]}
                  watermark={settings.watermark}
                  previewData={previewData}
                  settings={settings}
                  onCropChange={handleCropChange}
                  onRemoveCrop={handleRemoveCrop}
                  onApplyCropToAll={handleApplyCropToAll}
                  height="100%"
                />
              </div>

              {/* Splitter Resize Handle (Táhlo) */}
              <div
                role="separator"
                aria-orientation="horizontal"
                title={t('app.splitter.tooltip') || 'Tažením myši upravte poměr oken • Dvojklik pro reset'}
                onMouseDown={handleSplitterMouseDown}
                onDoubleClick={() => setPreviewHeight(Math.min(300, Math.max(180, window.innerHeight - 350)))}
                style={{
                  height: '14px',
                  margin: '1px 0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'row-resize',
                  userSelect: 'none',
                  zIndex: 10,
                  flexShrink: 0
                }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '4px',
                    borderRadius: '2px',
                    background: isDraggingSplitter ? 'var(--accent-color)' : 'rgba(255, 255, 255, 0.22)',
                    boxShadow: isDraggingSplitter ? '0 0 10px var(--accent-color)' : 'none',
                    transition: isDraggingSplitter ? 'none' : 'background 0.2s ease, box-shadow 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    if (!isDraggingSplitter) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.5)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isDraggingSplitter) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.22)';
                    }
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: '200px', overflow: 'hidden' }}>
                <FileList
                  isActive={currentMode === 'fast'}
                  files={files}
                  filter={filter}
                  onFilterChange={setFilter}
                  filteredFiles={filteredFiles}
                  activeIndex={activeFileIndex}
                  onSelect={setActiveFileIndex}
                  onClear={handleClearFiles}
                  onFilesSelected={handleFilesAdded}
                  onRemove={handleRequestRemoveFile}
                  onRemoveMultiple={handleRequestRemoveMultiple}
                  onUnsupportedFiles={handleUnsupportedFiles}
                  onPasteFromClipboard={() => handlePasteFromClipboard(true)}
                  isVerticalLayout={false}
                  onToggleLayout={handleToggleFastLayout}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* 2. Browser Mode (preserved in DOM to retain loaded folder, selections and thumbnails) */}
      <div
        style={{
          display: currentMode === 'browser' ? 'flex' : 'none',
          flex: 1,
          overflow: 'hidden',
          flexDirection: 'column'
        }}
      >
        <BrowserMode
          isActive={currentMode === 'browser'}
          onConfirmSelection={handleTransferFromBrowser}
          showToast={showToast}
          droppedFolder={browserDroppedFolder}
          onDroppedFolderHandled={() => setBrowserDroppedFolder(null)}
          readXmpRating={appPreferences.readXmpRating !== false}
          writeXmpRating={Boolean(appPreferences.writeXmpRating)}
          showRawFiles={appPreferences.showRawFiles !== false}
          restoreLastSession={appPreferences.restoreLastSession !== false}
        />
      </div>

      {/* 3. Central Settings View (equal primary section) */}
      <div
        style={{
          display: currentMode === 'settings' ? 'flex' : 'none',
          flex: 1,
          overflow: 'hidden',
          flexDirection: 'column'
        }}
      >
        <SettingsView
          initialCategory={settingsActiveCategory}
          settings={settings}
          onUpdateSetting={handleUpdateSetting}
          appPreferences={appPreferences}
          onUpdateAppPreference={handleUpdateAppPreference}
          onResetDefaults={handleResetDefaults}
          onUpdateCheckResult={(result) => handleUpdateCheckResult(result, true)}
          customProfiles={customProfiles}
          onApplyProfile={handleApplyProfile}
          onCreateProfile={handleCreateProfile}
          onDeleteProfile={handleDeleteProfile}
          onDuplicateProfile={handleDuplicateProfile}
          onExportProfiles={handleExportProfiles}
          onImportProfiles={handleImportProfiles}
        />
      </div>

      <Footer
        onAboutClick={() => {
          setSettingsActiveCategory('about');
          setCurrentMode('settings');
        }}
        updateInfo={
          checkForUpdatesEnabled && updateInfo?.newer &&
          (updateInfo.latest !== appPreferences.dismissedUpdateVersion || ['downloading', 'ready', 'installing'].includes(updateStatus.phase))
            ? updateInfo
            : null
        }
        updateStatus={updateStatus}
        onOpenUpdate={() => setUpdateModalMode('available')}
        onDismissUpdate={(version) => handleUpdateAppPreference('dismissedUpdateVersion', version)}
      />

      {updateModalMode && !showOnboarding && (
        <UpdateModal
          mode={updateModalMode}
          info={updateModalMode === 'updated' ? updatedInfo : updateInfo}
          status={updateStatus}
          onClose={() => setUpdateModalMode(null)}
          onSkip={() => {
            if (updateInfo?.latest) handleUpdateAppPreference('dismissedUpdateVersion', updateInfo.latest);
            setUpdateModalMode(null);
          }}
          onDownload={() => window.electron?.downloadUpdate?.()}
          onInstall={() => window.electron?.installUpdate?.()}
          onOpenWeb={() => { openDownloadPage(language); setUpdateModalMode(null); }}
        />
      )}

      {showSummary && (
        <SummaryModal
          settings={settings}
          fileCount={files.length}
          sourceFolderCount={sourceFolderCount}
          hasFolderBatch={hasFolderBatch}
          onConfirm={handleStartConversion}
          onCancel={() => setShowSummary(false)}
          previewData={previewData}
        />
      )}

      {showUpscaleWarning && (
        <UpscaleWarningModal
          files={upscaleWarningFiles}
          targetSize={settings.maxSize}
          onConfirm={() => {
            setShowUpscaleWarning(false);
            setShowSummary(true);
          }}
          onExclude={handleExcludeUpscaleAndStart}
          onCancel={() => setShowUpscaleWarning(false)}
        />
      )}

      {showExportStats && exportStats && (
        <ExportStatsModal
          stats={exportStats}
          autoOpenFolders={Boolean(settings.openOutputFolder && exportStats && exportStats.outputDirs && exportStats.outputDirs.length === 1)}
          onClose={() => setShowExportStats(false)}
        />
      )}

      {folderImportData && (
        <FolderImportModal
          data={folderImportData}
          onClose={() => setFolderImportData(null)}
        />
      )}

      {pendingDelete && (
        <ConfirmDeleteModal
          pendingDelete={pendingDelete}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}

      {showOnboarding && (
        <OnboardingModal
          isOpen={showOnboarding}
          onClose={handleCloseOnboarding}
          onNavigateToMode={handleNavigateFromOnboarding}
          initialMode={appPreferences?.defaultStartupMode || 'fast'}
          initialLayout={fastLayoutMode}
          appPreferences={appPreferences}
          onUpdateAppPreference={handleUpdateAppPreference}
          onSelectLayout={(layout) => {
            setFastLayoutMode(layout);
            try {
              localStorage.setItem('webpsize_fast_layout_mode', layout);
            } catch (_) {}
          }}
        />
      )}

      {toast.visible && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={closeToast}
        />
      )}

    </div>
  );
}

export default App;
