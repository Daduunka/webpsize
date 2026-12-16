import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import BrowserToolbar from './BrowserToolbar';
import ThumbnailCard from './ThumbnailCard';
import FilmstripCard from './FilmstripCard';
import FilmstripPreview from './FilmstripPreview';
import LargePreviewModal from './LargePreviewModal';
import ExifPanel from './ExifPanel';
import FolderTreePanel from './FolderTreePanel';
import { Folder, FolderOpen, AlertCircle, Image as ImageIcon, Star, CheckSquare, ChevronDown, ChevronUp, Crop, Scissors, Copy, AlertTriangle, Flag, FlagOff } from 'lucide-react';
import { adaptCropToTarget, isRealCrop } from '../../utils/cropUtils';
import { RejectFlagIcon } from './CullingControls';

const formatFriendlyFolderError = (err, t) => {
    const defaultNotFound = t ? (t('browser.errors.folderNotFound') || 'Zadaná složka neexistuje nebo nebyla nalezena.') : 'Zadaná složka neexistuje nebo nebyla nalezena.';
    const defaultPermission = t ? (t('browser.errors.permissionDenied') || 'K této složce nemáte dostatečná přístupová oprávnění.') : 'K této složce nemáte dostatečná přístupová oprávnění.';
    const defaultNotDir = t ? (t('browser.errors.notADirectory') || 'Zadaná cesta není složka.') : 'Zadaná cesta není složka.';
    const defaultCannotOpen = t ? (t('browser.errors.cannotOpen') || 'Složku se nepodařilo otevřít.') : 'Složku se nepodařilo otevřít.';

    if (!err) return { title: defaultCannotOpen, path: '' };
    const errCode = (typeof err === 'object' && (err.errorCode || err.error)) ? String(err.errorCode || err.error) : String(err);
    const errPath = (typeof err === 'object' && (err.details || err.path)) ? String(err.details || err.path) : '';

    if (errCode.includes('ENOENT') || errCode.toLowerCase().includes('no such file')) {
        return {
            title: defaultNotFound,
            path: errPath
        };
    }
    if (errCode.includes('EACCES') || errCode.includes('EPERM') || errCode.toLowerCase().includes('permission')) {
        return {
            title: defaultPermission,
            path: errPath
        };
    }
    if (errCode.includes('ENOTDIR') || errCode.toLowerCase().includes('not a directory')) {
        return {
            title: defaultNotDir,
            path: errPath
        };
    }
    return {
        title: defaultCannotOpen,
        path: errPath || errCode
    };
};

const BrowserMode = ({ isActive = true, onConfirmSelection, showToast, droppedFolder, onDroppedFolderHandled, readXmpRating = true, writeXmpRating = false, showRawFiles = true, restoreLastSession = true }) => {
    const { t } = useLanguage();

    // Folder & Navigation State
    const [currentPath, setCurrentPath] = useState(() => {
        // "Continue where you left off" turned off in Settings → start with an empty browser
        if (restoreLastSession === false) return '';
        try {
            return localStorage.getItem('webpsize_browser_last_folder') || '';
        } catch {
            return '';
        }
    });
    // Mirror of currentPath readable from async callbacks/effects without stale closures
    const currentPathRef = useRef(currentPath);
    useEffect(() => {
        currentPathRef.current = currentPath;
    }, [currentPath]);
    const [parentPath, setParentPath] = useState(null);
    const [subfolders, setSubfolders] = useState([]);
    const [isSubfoldersExpanded, setIsSubfoldersExpanded] = useState(false);
    const [files, setFiles] = useState([]);
    const [loadingFolder, setLoadingFolder] = useState(false);
    const [folderError, setFolderError] = useState(null);

    // View Mode & Live Sizing
    const [viewMode, setViewMode] = useState(() => {
        try {
            return localStorage.getItem('webpsize_browser_view_mode') || 'grid';
        } catch {
            return 'grid';
        }
    });

    const [gridSize, setGridSize] = useState(() => {
        try {
            const saved = localStorage.getItem('webpsize_browser_grid_size');
            return saved ? Math.max(110, Math.min(440, parseInt(saved, 10))) : 190;
        } catch {
            return 190;
        }
    });

    const [filmstripHeight, setFilmstripHeight] = useState(() => {
        try {
            const saved = localStorage.getItem('webpsize_browser_filmstrip_height');
            return saved ? Math.max(110, Math.min(350, parseInt(saved, 10))) : 160;
        } catch {
            return 160;
        }
    });

    // Active photo index in Filmstrip view
    const [activePhotoIndex, setActivePhotoIndex] = useState(0);

    // Interactive Cropping in Browser Mode
    const [crops, setCrops] = useState({});
    const [isCropEditing, setIsCropEditing] = useState(false);

    // Reset crop editing when leaving browser mode
    useEffect(() => {
        if (!isActive) {
            setIsCropEditing(false);
        }
    }, [isActive]);

    // Vertical Splitter Dragging in Filmstrip view
    const [isDraggingSplitter, setIsDraggingSplitter] = useState(false);
    const splitterDragRef = useRef({ startY: 0, startHeight: 160 });
    const filmstripScrollRef = useRef(null);
    const gridContainerRef = useRef(null);
    const lastClickedIndexRef = useRef(null);

    // Thumbnails progressive cache
    const [thumbnails, setThumbnails] = useState({});
    const activeScanIdRef = useRef(0);

    // Selection State (Set of file paths)
    const [selectedPaths, setSelectedPaths] = useState(new Set());

    // Filters and Sorting. The rating filter lives only for the session: restoring it after a restart
    // made photos look "missing" (e.g. "Showing 0 / 4" because a 3★ filter came back silently).
    const [ratingFilter, setRatingFilter] = useState('all');

    // Remove the rating filter stored by older versions; with "Continue where you left off" turned off
    // also forget the remembered folder right away
    useEffect(() => {
        try {
            localStorage.removeItem('webpsize_browser_rating_filter');
            if (restoreLastSession === false) localStorage.removeItem('webpsize_browser_last_folder');
        } catch {
            // Ignore
        }
    }, [restoreLastSession]);

    // Local ratings cache to guarantee immediate persistence across restarts
    const [localRatings, setLocalRatings] = useState(() => {
        try {
            const saved = localStorage.getItem('webpsize_browser_ratings');
            return saved ? JSON.parse(saved) : {};
        } catch {
            return {};
        }
    });
    const localRatingsRef = useRef(localRatings);
    useEffect(() => {
        localRatingsRef.current = localRatings;
    }, [localRatings]);

    const [flagFilter, setFlagFilter] = useState('all'); // 'all', 'pick', 'unflagged', 'reject'
    const [colorFilter, setColorFilter] = useState('all'); // 'all', 'red', 'yellow', 'green', 'blue', 'none'
    const [cropFilter, setCropFilter] = useState('all'); // 'all', 'with_crop', 'no_crop'
    const [orientationFilter, setOrientationFilter] = useState('all'); // 'all', 'landscape', 'portrait', 'square'
    const [formatFilter, setFormatFilter] = useState('all'); // 'all', 'jpg', 'png', 'webp', 'avif', 'other'
    const [sortBy, setSortBy] = useState('name_asc');

    // Lightbox / Large Preview
    const [lightboxIndex, setLightboxIndex] = useState(null);

    // Persist View Mode and Grid Size
    useEffect(() => {
        try {
            localStorage.setItem('webpsize_browser_view_mode', viewMode);
        } catch {
            // Ignore
        }
    }, [viewMode]);

    useEffect(() => {
        try {
            localStorage.setItem('webpsize_browser_grid_size', gridSize.toString());
        } catch {
            // Ignore
        }
    }, [gridSize]);

    // Mouse wheel zoom for thumbnail grid & filmstrip (Ctrl + Wheel on Windows/Linux, Cmd or Ctrl + Wheel on macOS)
    useEffect(() => {
        if (!isActive) return;

        const handleWheel = (e) => {
            // Only when Ctrl (Win/Linux) or Cmd / Ctrl (macOS) is held
            if (!e.ctrlKey && !e.metaKey) return;

            // If lightbox modal is open, let lightbox handle its own zoom
            if (lightboxIndex !== null) return;

            const gridEl = gridContainerRef.current;
            const filmstripEl = filmstripScrollRef.current;

            // 1. Grid View Zoom (immediate and visibly fluid scaling on every tick)
            if (viewMode === 'grid' && gridEl && gridEl.contains(e.target)) {
                e.preventDefault();
                const delta = -e.deltaY;
                if (delta === 0) return;

                const change = Math.abs(delta) >= 40
                    ? Math.sign(delta) * Math.min(45, Math.max(8, Math.round(Math.abs(delta) / 100 * 12)))
                    : delta * 0.3;

                setGridSize(prev => Math.max(110, Math.min(440, Math.round(prev + change))));
                return;
            }

            // 2. Filmstrip View: Bottom Filmstrip Thumbnails Zoom
            if (viewMode === 'filmstrip' && filmstripEl && filmstripEl.contains(e.target)) {
                e.preventDefault();
                const delta = -e.deltaY;
                if (delta === 0) return;

                const change = Math.abs(delta) >= 40
                    ? Math.sign(delta) * Math.min(40, Math.max(8, Math.round(Math.abs(delta) / 100 * 10)))
                    : delta * 0.25;

                setFilmstripHeight(prev => Math.max(110, Math.min(320, Math.round(prev + change))));
                return;
            }
        };

        window.addEventListener('wheel', handleWheel, { passive: false });
        return () => window.removeEventListener('wheel', handleWheel);
    }, [isActive, viewMode, lightboxIndex]);

    useEffect(() => {
        try {
            localStorage.setItem('webpsize_browser_filmstrip_height', filmstripHeight.toString());
        } catch {
            // Ignore
        }
    }, [filmstripHeight]);

    // EXIF Panel open state (persist in localStorage)
    const [isExifOpen, setIsExifOpen] = useState(() => {
        try {
            return localStorage.getItem('webpsize_browser_exif_open') === 'true';
        } catch {
            return false;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('webpsize_browser_exif_open', isExifOpen ? 'true' : 'false');
        } catch {
            // Ignore
        }
    }, [isExifOpen]);

    // Folder Tree Panel open state (Lightroom / Zoner style, persist in localStorage)
    const [isFolderTreeOpen, setIsFolderTreeOpen] = useState(() => {
        try {
            return localStorage.getItem('webpsize_browser_tree_open') === 'true';
        } catch {
            return false;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('webpsize_browser_tree_open', isFolderTreeOpen ? 'true' : 'false');
        } catch {
            // Ignore
        }
    }, [isFolderTreeOpen]);

    // Lightroom-style feedback HUD overlay
    const [hud, setHud] = useState(null);
    const hudTimeoutRef = useRef(null);

    const showHud = useCallback((text, icon = null) => {
        if (hudTimeoutRef.current) clearTimeout(hudTimeoutRef.current);
        setHud({ text, icon });
        hudTimeoutRef.current = setTimeout(() => {
            setHud(null);
        }, 850);
    }, []);

    // Save last opened folder
    useEffect(() => {
        if (currentPath && restoreLastSession !== false) {
            try {
                localStorage.setItem('webpsize_browser_last_folder', currentPath);
            } catch {
                // Ignore
            }
        }
    }, [currentPath, restoreLastSession]);

    // Reload folder contents if showRawFiles preference actually changes (not on mount — that would
    // race the silent startup recovery of a missing last folder)
    const prevShowRawRef = useRef(showRawFiles);
    useEffect(() => {
        if (prevShowRawRef.current === showRawFiles) return;
        prevShowRawRef.current = showRawFiles;
        if (currentPath) {
            loadFolder(currentPath);
        }
    }, [showRawFiles]);

    // Load Folder Contents
    const loadFolder = useCallback(async (rawPath, isInitial = false) => {
        if (!rawPath || typeof rawPath !== 'string') return;
        let targetPath = rawPath.trim().replace(/^["']|["']$/g, '').trim();
        if (targetPath.startsWith('file://')) {
            try {
                targetPath = decodeURIComponent(targetPath.replace(/^file:\/\/\/?/i, targetPath.startsWith('file:///') && !targetPath.startsWith('file:////') ? '/' : ''));
            } catch {}
        }
        if (/^\/[a-zA-Z]:[\\/]/.test(targetPath)) {
            targetPath = targetPath.slice(1);
        }
        targetPath = targetPath.replace(/\\ /g, ' ');

        if (window.electron?.getFolderForPath) {
            try {
                const resolved = await window.electron.getFolderForPath(targetPath);
                if (resolved) targetPath = resolved;
            } catch {}
        }

        if (!targetPath || !window.electron?.browserReadFolder) return;

        setLoadingFolder(true);
        setFolderError(null);
        activeScanIdRef.current += 1;
        const currentScanId = activeScanIdRef.current;

        try {
            const res = await window.electron.browserReadFolder(targetPath, { showRaw: showRawFiles !== false });
            if (currentScanId !== activeScanIdRef.current) return;

            if (res.error) {
                // If it's an initial auto-load on startup and folder does not exist, clean up cache silently
                if (isInitial) {
                    try {
                        localStorage.removeItem('webpsize_browser_last_folder');
                    } catch {}
                    setCurrentPath('');
                    setFolderError(null);
                    setLoadingFolder(false);
                    return;
                }

                const friendly = formatFriendlyFolderError(res, t);
                setFolderError(friendly);
                setLoadingFolder(false);
                // No intrusive floating toast; the dedicated inline view with "Select Folder" is clean and non-disruptive
                return;
            }

            // Selection belongs to the folder it was made in; a different folder starts unselected
            // (and starts at its first photo; a refresh of the same folder keeps the focused photo)
            if (res.currentPath !== currentPathRef.current) {
                setSelectedPaths(new Set());
                setActivePhotoIndex(0);
            }
            currentPathRef.current = res.currentPath;
            setCurrentPath(res.currentPath);
            setParentPath(res.parentPath);
            setSubfolders(res.subfolders || []);
            setIsSubfoldersExpanded(false);
            const initialFiles = (res.files || []).map(f => {
                const localR = localRatingsRef.current[f.path];
                const effectiveRating = (f.rating !== undefined && f.rating > 0)
                    ? f.rating
                    : (localR !== undefined ? localR : (f.rating || 0));
                return {
                    ...f,
                    rating: effectiveRating
                };
            });
            setFiles(initialFiles);
            setLoadingFolder(false);
            // Crops are keyed by absolute file path, so keep them across reloads / folder switches
            // within this session (refresh, RAW toggle or returning to a folder must not silently drop
            // crops before transfer). A new app session still starts clean (initial state is {}).

            // High-performance batched progressive thumbnail loader
            const fileList = res.files || [];
            const CONCURRENCY = Math.max(6, Math.min(12, (navigator.hardwareConcurrency || 8)));
            let index = 0;

            let pendingThumbnails = {};
            let pendingMetaUpdates = [];
            let flushTimer = null;

            const flushBatch = () => {
                if (currentScanId !== activeScanIdRef.current) return;
                if (flushTimer) {
                    clearTimeout(flushTimer);
                    flushTimer = null;
                }
                const thumbsToCommit = pendingThumbnails;
                const metaToCommit = pendingMetaUpdates;
                pendingThumbnails = {};
                pendingMetaUpdates = [];

                if (Object.keys(thumbsToCommit).length > 0) {
                    setThumbnails(prev => ({
                        ...prev,
                        ...thumbsToCommit
                    }));
                }

                if (metaToCommit.length > 0) {
                    const metaMap = new Map(metaToCommit.map(m => [m.path, m]));
                    setFiles(prevFiles => prevFiles.map(f => {
                        const upd = metaMap.get(f.path);
                        if (!upd) return f;
                        return {
                            ...f,
                            rating: upd.rating !== undefined ? upd.rating : f.rating,
                            colorLabel: upd.colorLabel !== undefined ? upd.colorLabel : f.colorLabel,
                            flag: upd.flag !== undefined ? upd.flag : f.flag
                        };
                    }));
                }
            };

            const queueFlush = () => {
                if (Object.keys(pendingThumbnails).length >= 24) {
                    flushBatch();
                } else if (!flushTimer) {
                    flushTimer = setTimeout(flushBatch, 50);
                }
            };

            const processNext = async () => {
                while (index < fileList.length) {
                    if (currentScanId !== activeScanIdRef.current) break;
                    const file = fileList[index++];
                    if (!file) break;

                    try {
                        const thumbRes = await window.electron.browserGetThumbnail(file.path, file.mtime, file.size, readXmpRating);
                        if (currentScanId !== activeScanIdRef.current) break;

                        if (thumbRes) {
                            pendingThumbnails[file.path] = thumbRes;

                            if (
                                (thumbRes.rating !== undefined && thumbRes.rating !== file.rating) ||
                                (thumbRes.colorLabel !== undefined && thumbRes.colorLabel !== file.colorLabel) ||
                                (thumbRes.flag !== undefined && thumbRes.flag !== file.flag)
                            ) {
                                pendingMetaUpdates.push({
                                    path: file.path,
                                    rating: thumbRes.rating,
                                    colorLabel: thumbRes.colorLabel,
                                    flag: thumbRes.flag
                                });
                            }
                            queueFlush();
                        }
                    } catch {
                        // Ignore individual thumbnail failure
                    }
                }
            };

            const workers = Array.from({ length: Math.min(CONCURRENCY, fileList.length) }, () => processNext());
            Promise.all(workers).then(() => {
                if (currentScanId === activeScanIdRef.current) {
                    flushBatch();
                }
            });

        } catch (err) {
            if (currentScanId === activeScanIdRef.current) {
                setFolderError(err.message || t('browser.toasts.folderReadError'));
                setLoadingFolder(false);
            }
        }
    }, [readXmpRating, showRawFiles, t]);

    // Initial folder load on startup (with silent recovery if folder no longer exists)
    const isInitialMountRef = useRef(true);
    useEffect(() => {
        if (isInitialMountRef.current) {
            isInitialMountRef.current = false;
            if (currentPath) {
                // eslint-disable-next-line react-hooks/set-state-in-effect
                loadFolder(currentPath, true);
            }
        }
    }, [currentPath, loadFolder]);

    // Handle dropped folder from parent App.jsx
    // Handled once per drop: navigating away afterwards must not bounce back to the dropped folder
    useEffect(() => {
        if (!droppedFolder) return;
        if (droppedFolder !== currentPathRef.current) {
            loadFolder(droppedFolder);
            if (showToast) {
                showToast(t('browser.toasts.folderOpened', { name: droppedFolder.split(/[/\\]/).pop() }), 'info');
            }
        }
        onDroppedFolderHandled?.();
    }, [droppedFolder]);

    // Drag and drop handler for folders or photos dropped directly onto BrowserMode
    const handleBrowserDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer) {
            e.dataTransfer.dropEffect = 'copy';
        }
    };

    const handleBrowserDrop = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        let droppedPaths = [];
        if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
            for (let i = 0; i < e.dataTransfer.items.length; i++) {
                const item = e.dataTransfer.items[i];
                if (item.kind === 'file') {
                    const f = item.getAsFile();
                    if (f) {
                        let p = '';
                        if (window.electron?.getPathForFile) {
                            try { p = window.electron.getPathForFile(f); } catch {}
                        }
                        p = p || f.path || '';
                        if (p) droppedPaths.push(p);
                    }
                }
            }
        }
        if (droppedPaths.length === 0 && e.dataTransfer.files) {
            for (const f of Array.from(e.dataTransfer.files)) {
                let p = '';
                if (window.electron?.getPathForFile) {
                    try { p = window.electron.getPathForFile(f); } catch {}
                }
                p = p || f.path || '';
                if (p) droppedPaths.push(p);
            }
        }
        if (droppedPaths.length > 0 && window.electron?.getFolderForPath) {
            try {
                const folder = await window.electron.getFolderForPath(droppedPaths[0]);
                if (folder) {
                    loadFolder(folder);
                    if (showToast) {
                        showToast(t('browser.toasts.folderOpened', { name: folder.split(/[/\\]/).pop() }), 'info');
                    }
                }
            } catch (err) {
                console.error('Browser drop folder failed:', err);
            }
        }
    };

    // Choose Folder Dialog
    const handleSelectFolder = async () => {
        if (!window.electron?.browserOpenFolderDialog) return;
        const folder = await window.electron.browserOpenFolderDialog(currentPath);
        if (folder) {
            loadFolder(folder);
        }
    };

    // Navigation Handlers
    const handleGoToParent = () => {
        if (parentPath) loadFolder(parentPath);
    };

    const handleGoToSubfolder = (subfolderPath) => {
        loadFolder(subfolderPath);
    };

    const handleRefresh = () => {
        if (currentPath) loadFolder(currentPath);
    };

    // Rating Handler
    const handleRate = useCallback(async (file, newRating) => {
        if (!file?.path) return;
        const safeRating = Math.max(0, Math.min(5, newRating));

        // Optimistic UI update
        setFiles(prev => prev.map(f => f.path === file.path ? { ...f, rating: safeRating } : f));

        // Update local ratings cache for instant persistence
        setLocalRatings(prev => {
            const next = { ...prev, [file.path]: safeRating };
            try {
                localStorage.setItem('webpsize_browser_ratings', JSON.stringify(next));
            } catch {
                // Ignore
            }
            return next;
        });

        // Persist to main process
        if (window.electron?.browserSetRating) {
            await window.electron.browserSetRating(file.path, safeRating, file.mtime, file.size, writeXmpRating);
        }
    }, [writeXmpRating]);

    // Batch Rating Handler
    const handleRateBatch = useCallback(async (targetFiles, newRating) => {
        if (!targetFiles || targetFiles.length === 0) return;
        const safeRating = Math.max(0, Math.min(5, newRating));
        const pathSet = new Set(targetFiles.map(f => f.path));

        // Optimistic UI update
        setFiles(prev => prev.map(f => pathSet.has(f.path) ? { ...f, rating: safeRating } : f));

        // Update local ratings cache
        setLocalRatings(prev => {
            const next = { ...prev };
            for (const f of targetFiles) {
                if (f.path) next[f.path] = safeRating;
            }
            try {
                localStorage.setItem('webpsize_browser_ratings', JSON.stringify(next));
            } catch {
                // Ignore
            }
            return next;
        });

        // Persist to main process
        if (window.electron?.browserSetRatingsBatch) {
            await window.electron.browserSetRatingsBatch(targetFiles, safeRating, writeXmpRating);
        } else if (window.electron?.browserSetRating) {
            for (const f of targetFiles) {
                window.electron.browserSetRating(f.path, safeRating, f.mtime, f.size, writeXmpRating);
            }
        }
    }, [writeXmpRating]);

    // Flag (Pick / Reject / Unflagged) Handler
    const handleSetFlag = useCallback(async (fileOrFiles, newFlag) => {
        const targets = Array.isArray(fileOrFiles) ? fileOrFiles : [fileOrFiles];
        if (targets.length === 0) return;

        const targetPaths = new Set(targets.map(f => f.path));

        // Optimistic UI update
        setFiles(prev => prev.map(f => {
            if (targetPaths.has(f.path)) {
                return { ...f, flag: newFlag };
            }
            return f;
        }));

        // Persist to main process
        if (targets.length === 1) {
            const single = targets[0];
            if (window.electron?.browserSetMetadata) {
                await window.electron.browserSetMetadata(single.path, { flag: newFlag, mtime: single.mtime, size: single.size }, writeXmpRating);
            }
        } else {
            if (window.electron?.browserSetMetadataBatch) {
                await window.electron.browserSetMetadataBatch(targets.map(t => ({ path: t.path, mtime: t.mtime, size: t.size })), { flag: newFlag }, writeXmpRating);
            }
        }

        const count = targets.length;
        if (newFlag === 'pick') {
            showHud(count > 1 ? t('browser.hud.flagCount', { flag: t('flags.pickShort'), count }) : t('flags.pick'), 'flag');
        } else if (newFlag === 'reject') {
            showHud(count > 1 ? t('browser.hud.flagCount', { flag: t('flags.rejectShort'), count }) : t('flags.reject'), 'reject');
        } else {
            showHud(count > 1 ? t('browser.hud.flagCount', { flag: t('flags.unflagShort'), count }) : t('flags.unflag'), 'unflag');
        }
    }, [writeXmpRating, showHud, t]);

    // Color Label (Red, Yellow, Green, Blue) Handler
    const handleSetColorLabel = useCallback(async (fileOrFiles, newColor) => {
        const targets = Array.isArray(fileOrFiles) ? fileOrFiles : [fileOrFiles];
        if (targets.length === 0) return;

        const targetPaths = new Set(targets.map(f => f.path));

        // Optimistic UI update
        setFiles(prev => prev.map(f => {
            if (targetPaths.has(f.path)) {
                return { ...f, colorLabel: newColor };
            }
            return f;
        }));

        // Persist to main process
        if (targets.length === 1) {
            const single = targets[0];
            if (window.electron?.browserSetMetadata) {
                await window.electron.browserSetMetadata(single.path, { colorLabel: newColor, mtime: single.mtime, size: single.size }, writeXmpRating);
            }
        } else {
            if (window.electron?.browserSetMetadataBatch) {
                await window.electron.browserSetMetadataBatch(targets.map(t => ({ path: t.path, mtime: t.mtime, size: t.size })), { colorLabel: newColor }, writeXmpRating);
            }
        }

        const count = targets.length;
        const colorKeyMap = { red: '6', yellow: '7', green: '8', blue: '9' };
        if (newColor) {
            const colorName = t(`colorLabels.${newColor}Name`) || newColor;
            showHud(count > 1 ? t('browser.hud.colorLabelMultiple', { color: colorName, count }) : t('browser.hud.colorLabel', { color: `${colorName} (${colorKeyMap[newColor]})` }), newColor);
        } else {
            showHud(count > 1 ? t('browser.hud.colorLabelRemovedMultiple', { count }) : t('browser.hud.colorLabelRemoved'), 'clear');
        }
    }, [writeXmpRating, showHud, t]);

    const handleCropChange = useCallback(async (file, cropData) => {
        if (!file?.path) return;
        setCrops(prev => ({ ...prev, [file.path]: cropData }));
        if (window.electron?.setCrop) {
            try {
                await window.electron.setCrop(file.path, cropData);
            } catch (err) {
                console.error('Failed to save crop:', err);
            }
        }
    }, []);

    const handleRemoveCrop = useCallback(async (file) => {
        if (!file?.path) return;
        setCrops(prev => {
            const next = { ...prev };
            delete next[file.path];
            return next;
        });
        if (window.electron?.deleteCrop) {
            try {
                await window.electron.deleteCrop(file.path);
            } catch (err) {
                console.error('Failed to delete crop:', err);
            }
        }
    }, []);

    // Filter & Sort Logic (Phase 4: Combinable multi-criteria filtering)
    const filteredFiles = useMemo(() => {
        let result = [...files];

        // 1. Rating Filter (Exact star matching)
        if (ratingFilter !== 'all') {
            if (ratingFilter === 'unrated') {
                result = result.filter(f => !f.rating || Number(f.rating) === 0);
            } else {
                const targetStars = Number(ratingFilter);
                result = result.filter(f => Number(f.rating) === targetStars);
            }
        }

        // 2. Flag Filter (Pick, Reject, Unflagged)
        if (flagFilter !== 'all') {
            result = result.filter(f => (f.flag || 'unflagged') === flagFilter);
        }

        // 3. Color Label Filter (Red, Yellow, Green, Blue, None)
        if (colorFilter !== 'all') {
            if (colorFilter === 'none') {
                result = result.filter(f => !f.colorLabel);
            } else {
                result = result.filter(f => f.colorLabel === colorFilter);
            }
        }

        // 4. Crop Status Filter (Phase 4)
        if (cropFilter !== 'all') {
            result = result.filter(f => {
                const hasCrop = Boolean(isRealCrop(crops[f.path] || f.crop));
                return cropFilter === 'with_crop' ? hasCrop : !hasCrop;
            });
        }

        // 5. Orientation Filter (Phase 4)
        if (orientationFilter !== 'all') {
            result = result.filter(f => {
                const thumb = thumbnails[f.path];
                const w = f.width || thumb?.width || crops[f.path]?.originalWidth;
                const h = f.height || thumb?.height || crops[f.path]?.originalHeight;
                if (!w || !h) return true; // Keep if dimensions are not yet available
                let orient = 'landscape';
                if (w < h) orient = 'portrait';
                else if (w === h) orient = 'square';
                return orient === orientationFilter;
            });
        }

        // 6. File Format Filter (Phase 4)
        const RAW_EXTS = ['nef', 'nrw', 'cr2', 'cr3', 'crw', 'arw', 'srf', 'sr2', 'dng', 'raf', 'rw2', 'orf', 'pef', '3fr', 'iiq'];
        if (formatFilter !== 'all') {
            result = result.filter(f => {
                const ext = (f.name.split('.').pop() || '').toLowerCase();
                if (formatFilter === 'jpg') return ext === 'jpg' || ext === 'jpeg';
                if (formatFilter === 'png') return ext === 'png';
                if (formatFilter === 'webp') return ext === 'webp';
                if (formatFilter === 'avif') return ext === 'avif';
                if (formatFilter === 'raw') return RAW_EXTS.includes(ext);
                if (formatFilter === 'other') return !['jpg', 'jpeg', 'png', 'webp', 'avif', ...RAW_EXTS].includes(ext);
                return ext === formatFilter;
            });
        }

        // 7. Sorting
        result.sort((a, b) => {
            switch (sortBy) {
                case 'name_desc':
                    return b.name.localeCompare(a.name, undefined, { numeric: true, sensitivity: 'base' });
                case 'rating_desc':
                    return (b.rating || 0) - (a.rating || 0) || a.name.localeCompare(b.name, undefined, { numeric: true });
                case 'rating_asc':
                    return (a.rating || 0) - (b.rating || 0) || a.name.localeCompare(b.name, undefined, { numeric: true });
                case 'flag_desc': {
                    const flagOrder = { pick: 3, unflagged: 2, reject: 1 };
                    const diff = (flagOrder[b.flag || 'unflagged'] || 2) - (flagOrder[a.flag || 'unflagged'] || 2);
                    return diff !== 0 ? diff : a.name.localeCompare(b.name, undefined, { numeric: true });
                }
                case 'color_desc': {
                    const colorOrder = { red: 5, yellow: 4, green: 3, blue: 2 };
                    const valA = colorOrder[a.colorLabel] || 0;
                    const valB = colorOrder[b.colorLabel] || 0;
                    const diff = valB - valA;
                    return diff !== 0 ? diff : a.name.localeCompare(b.name, undefined, { numeric: true });
                }
                case 'date_desc':
                    return (b.mtime || 0) - (a.mtime || 0);
                case 'date_asc':
                    return (a.mtime || 0) - (b.mtime || 0);
                case 'size_desc':
                    return (b.size || 0) - (a.size || 0);
                case 'size_asc':
                    return (a.size || 0) - (b.size || 0);
                case 'name_asc':
                default:
                    return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' });
            }
        });

        return result;
    }, [files, ratingFilter, flagFilter, colorFilter, cropFilter, orientationFilter, formatFilter, sortBy, crops, thumbnails]);

    // Active filters flag & reset handler
    const hasActiveFilters = ratingFilter !== 'all' || flagFilter !== 'all' || colorFilter !== 'all' || cropFilter !== 'all' || orientationFilter !== 'all' || formatFilter !== 'all';

    const handleClearAllFilters = useCallback(() => {
        setRatingFilter('all');
        setFlagFilter('all');
        setColorFilter('all');
        setCropFilter('all');
        setOrientationFilter('all');
        setFormatFilter('all');
    }, []);

    // Global Crop Application (Apply to All Photos)
    const handleApplyCropToAll = useCallback(async (cropToApply) => {
        if (!cropToApply || !files || files.length === 0) return;

        const updatedCropsMap = { ...crops };
        const ipcBatchItems = [];

        for (const file of files) {
            const thumb = thumbnails[file.path];
            const tW = file.width || thumb?.width || crops[file.path]?.originalWidth || 1200;
            const tH = file.height || thumb?.height || crops[file.path]?.originalHeight || 800;

            const adapted = adaptCropToTarget(cropToApply, tW, tH);
            if (adapted) {
                updatedCropsMap[file.path] = adapted;
                ipcBatchItems.push({
                    filePath: file.path,
                    crop: adapted
                });
            }
        }

        setCrops(updatedCropsMap);

        if (window.electron?.setCropBatch && ipcBatchItems.length > 0) {
            try {
                await window.electron.setCropBatch(ipcBatchItems);
            } catch (err) {
                console.error("Failed to batch save crops via IPC:", err);
            }
        }

        const count = ipcBatchItems.length;
        showHud(t('crop.appliedToAll', { count }) || `Ořez aplikován na ${count} fotek`, <Crop size={16} />);
        showToast?.(t('crop.appliedToAll', { count }) || `Ořez byl úspěšně aplikován na ${count} fotografií.`, 'success');
    }, [files, crops, thumbnails, showHud, showToast, t]);

    // Safe active index derived directly
    const safeActiveIndex = (filteredFiles.length > 0)
        ? Math.max(0, Math.min(activePhotoIndex, filteredFiles.length - 1))
        : 0;

    // Background prefetch adjacent large previews for instantaneous arrow navigation in Filmstrip
    useEffect(() => {
        if (viewMode !== 'filmstrip' || !filteredFiles.length) return;
        const timer = setTimeout(() => {
            const nextFile = filteredFiles[safeActiveIndex + 1];
            if (nextFile && window.electron?.browserGetLargePreview) {
                window.electron.browserGetLargePreview(nextFile.path).catch(() => {});
            }
            const prevFile = filteredFiles[safeActiveIndex - 1];
            if (prevFile && window.electron?.browserGetLargePreview) {
                window.electron.browserGetLargePreview(prevFile.path).catch(() => {});
            }
        }, 120);
        return () => clearTimeout(timer);
    }, [viewMode, safeActiveIndex, filteredFiles]);

    // Selection Calculations
    const selectedCount = selectedPaths.size;
    const selectedBytes = useMemo(() => {
        let total = 0;
        for (const file of files) {
            if (selectedPaths.has(file.path)) {
                total += (file.size || 0);
            }
        }
        return total;
    }, [files, selectedPaths]);

    // Selection Handlers (with desktop modifier key support: Ctrl/Cmd + click toggle, Shift + click range)
    const handleToggleSelect = useCallback((file, e, idx) => {
        if (!file?.path) return;

        // Shift + Click on checkbox: range selection
        if (e && e.shiftKey && idx !== undefined) {
            const anchor = lastClickedIndexRef.current !== null ? lastClickedIndexRef.current : safeActiveIndex;
            const start = Math.min(anchor, idx);
            const end = Math.max(anchor, idx);
            setSelectedPaths(prev => {
                const next = new Set(prev);
                for (let i = start; i <= end; i++) {
                    if (filteredFiles[i]?.path) next.add(filteredFiles[i].path);
                }
                return next;
            });
            lastClickedIndexRef.current = idx;
            return;
        }

        setSelectedPaths(prev => {
            const next = new Set(prev);
            if (next.has(file.path)) {
                next.delete(file.path);
            } else {
                next.add(file.path);
            }
            return next;
        });
        if (idx !== undefined) {
            lastClickedIndexRef.current = idx;
        }
    }, [filteredFiles, safeActiveIndex]);

    // Card click handler supporting desktop selection shortcuts:
    // - Ctrl + Click (Win/Linux) or Cmd / Ctrl + Click (macOS): toggle item selection
    // - Shift + Click: range selection from anchor to clicked card
    // - Normal Left Click: set active card without clearing existing selection
    const handleCardClick = useCallback((idx, file, e) => {
        if (!file?.path) return;

        // Ctrl / Cmd + Click: Toggle selection
        if (e && (e.ctrlKey || e.metaKey)) {
            setSelectedPaths(prev => {
                const next = new Set(prev);
                if (next.has(file.path)) {
                    next.delete(file.path);
                } else {
                    next.add(file.path);
                }
                return next;
            });
            setActivePhotoIndex(idx);
            lastClickedIndexRef.current = idx;
            return;
        }

        // Shift + Click: Range selection
        if (e && e.shiftKey) {
            const anchor = lastClickedIndexRef.current !== null ? lastClickedIndexRef.current : safeActiveIndex;
            const start = Math.min(anchor, idx);
            const end = Math.max(anchor, idx);
            setSelectedPaths(prev => {
                const next = new Set(prev);
                for (let i = start; i <= end; i++) {
                    if (filteredFiles[i]?.path) {
                        next.add(filteredFiles[i].path);
                    }
                }
                return next;
            });
            setActivePhotoIndex(idx);
            lastClickedIndexRef.current = idx;
            return;
        }

        // Normal Click: Set active card
        setActivePhotoIndex(idx);
        lastClickedIndexRef.current = idx;
    }, [filteredFiles, safeActiveIndex]);

    const handleSelectAll = useCallback(() => {
        setSelectedPaths(new Set(filteredFiles.map(f => f.path)));
    }, [filteredFiles]);

    const handleDeselectAll = useCallback(() => {
        setSelectedPaths(new Set());
    }, []);

    const handleInvertSelection = useCallback(() => {
        setSelectedPaths(prev => {
            const next = new Set(prev);
            for (const f of filteredFiles) {
                if (next.has(f.path)) {
                    next.delete(f.path);
                } else {
                    next.add(f.path);
                }
            }
            return next;
        });
    }, [filteredFiles]);

    // Handover to Fast Mode
    const handleConfirmSelection = () => {
        let selectedFiles = files.filter(f => selectedPaths.has(f.path));
        // Fallback: If no explicit checkboxes are checked, use currently viewed active photo
        if (selectedFiles.length === 0 && filteredFiles[safeActiveIndex]) {
            selectedFiles = [filteredFiles[safeActiveIndex]];
        }
        if (selectedFiles.length === 0) {
            if (showToast) showToast(t('browser.toasts.selectAtLeastOne'), 'error');
            return;
        }

        const enriched = selectedFiles.map(f => {
            const thumb = thumbnails[f.path];
            const fileCrop = crops[f.path] || f.crop || null;
            return {
                ...f,
                width: thumb?.width,
                height: thumb?.height,
                orientation: thumb?.width && thumb?.height
                    ? (thumb.width > thumb.height ? 'landscape' : thumb.height > thumb.width ? 'portrait' : 'square')
                    : 'square',
                crop: isRealCrop(fileCrop) ? fileCrop : null
            };
        });

        if (onConfirmSelection) {
            onConfirmSelection(enriched);
        }
    };

    // Handle Splitter Dragging in Filmstrip view (direct zero-latency DOM resizing)
    const handleSplitterMouseDown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        setIsDraggingSplitter(true);
        splitterDragRef.current = {
            startY: e.clientY,
            startHeight: filmstripHeight
        };
        document.body.classList.add('is-resizing');
        document.body.style.cursor = 'row-resize';
        document.body.style.userSelect = 'none';
    };

    useEffect(() => {
        if (!isDraggingSplitter) return;

        let rafId = null;
        let currentH = splitterDragRef.current.startHeight;

        const handleMouseMove = (e) => {
            const clientY = e.clientY;
            const delta = splitterDragRef.current.startY - clientY;
            const minHeight = 110;
            const maxHeight = Math.max(200, window.innerHeight - 300);
            currentH = Math.min(maxHeight, Math.max(minHeight, Math.round(splitterDragRef.current.startHeight + delta)));

            if (!rafId) {
                rafId = requestAnimationFrame(() => {
                    rafId = null;
                    if (filmstripScrollRef.current) {
                        filmstripScrollRef.current.style.height = `${currentH}px`;
                    }
                });
            }
        };

        const handleMouseUp = () => {
            if (rafId) cancelAnimationFrame(rafId);
            document.body.classList.remove('is-resizing');
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
            setIsDraggingSplitter(false);
            setFilmstripHeight(currentH);
            try {
                localStorage.setItem('webpsize_browser_filmstrip_height', String(currentH));
            } catch {}
        };

        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            document.body.classList.remove('is-resizing');
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [isDraggingSplitter]);

    // Lightroom-style Keyboard Shortcuts (1-5, 0, P, U, X, Space, Arrows, I, G, E)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isActive || lightboxIndex !== null) {
                return;
            }

            // Guard: Never intercept keys when typing inside any input, textarea, select, or editable element
            const activeTag = document.activeElement?.tagName;
            const targetTag = e.target?.tagName;
            if (
                ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag) ||
                ['INPUT', 'TEXTAREA', 'SELECT'].includes(targetTag) ||
                document.activeElement?.isContentEditable ||
                e.target?.isContentEditable
            ) {
                return;
            }

            // View Mode Switching (G = Grid, E = Filmstrip): Works even when 0 photos match current filter
            if (!isCropEditing && !e.metaKey && !e.ctrlKey && !e.altKey) {
                if (e.key.toLowerCase() === 'g') {
                    e.preventDefault();
                    setViewMode('grid');
                    return;
                }
                if (e.key.toLowerCase() === 'e') {
                    e.preventDefault();
                    setViewMode('filmstrip');
                    return;
                }
            }

            // User requirement: Shortcuts only function if photos are present and an active photo is selected
            if (!filteredFiles || filteredFiles.length === 0 || safeActiveIndex < 0 || !filteredFiles[safeActiveIndex]) {
                return;
            }

            // Cmd+F or Ctrl+F: Open large preview / fullscreen
            if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'f') {
                e.preventDefault();
                const activeFile = filteredFiles[safeActiveIndex];
                if (activeFile) {
                    setLightboxIndex(safeActiveIndex);
                }
                return;
            }

            // Cmd+A or Ctrl+A: Select All
            if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'a') {
                e.preventDefault();
                handleSelectAll();
                return;
            }

            // Cmd+D or Ctrl+D: Deselect All
            if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'd') {
                e.preventDefault();
                handleDeselectAll();
                return;
            }

            // Cmd/Ctrl + '+' / '=': Zoom in grid
            if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === '+' || e.key === '=')) {
                if (viewMode === 'grid') {
                    e.preventDefault();
                    setGridSize(prev => Math.min(440, prev + 15));
                    return;
                }
            }

            // Cmd/Ctrl + '-' / '_': Zoom out grid
            if ((e.metaKey || e.ctrlKey) && !e.altKey && (e.key === '-' || e.key === '_')) {
                if (viewMode === 'grid') {
                    e.preventDefault();
                    setGridSize(prev => Math.max(110, prev - 15));
                    return;
                }
            }

            // Cmd/Ctrl + '0': Reset grid size to default (190px)
            if ((e.metaKey || e.ctrlKey) && !e.altKey && e.key === '0') {
                if (viewMode === 'grid') {
                    e.preventDefault();
                    setGridSize(190);
                    return;
                }
            }

            if (e.metaKey || e.ctrlKey || e.altKey) {
                return;
            }

            const activeFile = filteredFiles[safeActiveIndex];

            // Safeguard: Delete and Backspace must NEVER delete photo or wipe crop while crop editor is active!
            if (isCropEditing && (e.key === 'Delete' || e.key === 'Backspace')) {
                e.preventDefault();
                return;
            }

            // C: Toggle Crop Mode in Filmstrip View
            if (e.key.toLowerCase() === 'c') {
                e.preventDefault();
                if (viewMode === 'filmstrip') {
                    setIsCropEditing(prev => !prev);
                } else {
                    setViewMode('filmstrip');
                    setIsCropEditing(true);
                }
                return;
            }

            // Escape: Exit Crop Mode
            if (e.key === 'Escape' && isCropEditing) {
                e.preventDefault();
                setIsCropEditing(false);
                return;
            }

            // While crop editing is active, prevent inadvertent view mode switching (Grid / Explorer)
            if (isCropEditing && ['g', 'e'].includes(e.key.toLowerCase())) {
                return;
            }

            const selectedFiles = files.filter(f => selectedPaths.has(f.path));
            const hasMultipleSelection = selectedFiles.length > 1;
            const targetFiles = hasMultipleSelection ? selectedFiles : (activeFile ? [activeFile] : []);

            // 1-5: Star rating
            if (['1', '2', '3', '4', '5'].includes(e.key)) {
                e.preventDefault();
                const r = Number(e.key);
                if (targetFiles.length > 0) {
                    handleRateBatch(targetFiles, r);
                    showHud(targetFiles.length > 1 ? t('browser.hud.ratingMultiple', { stars: '★'.repeat(r), count: targetFiles.length }) : `${'★'.repeat(r)} (${r})`, 'star');
                }
                return;
            }

            // 0: Clear rating
            if (e.key === '0') {
                e.preventDefault();
                if (targetFiles.length > 0) {
                    handleRateBatch(targetFiles, 0);
                    showHud(targetFiles.length > 1 ? t('browser.hud.ratingNoneMultiple', { count: targetFiles.length }) : t('browser.hud.ratingNone'), 'clear');
                }
                return;
            }

            // P: Pick flag (P)
            if (e.key.toLowerCase() === 'p') {
                e.preventDefault();
                if (hasMultipleSelection) {
                    handleSetFlag(selectedFiles, 'pick');
                } else if (activeFile) {
                    handleSetFlag(activeFile, activeFile.flag === 'pick' ? 'unflagged' : 'pick');
                }
                return;
            }

            // X: Reject flag (X)
            if (e.key.toLowerCase() === 'x') {
                e.preventDefault();
                if (hasMultipleSelection) {
                    handleSetFlag(selectedFiles, 'reject');
                } else if (activeFile) {
                    handleSetFlag(activeFile, activeFile.flag === 'reject' ? 'unflagged' : 'reject');
                }
                return;
            }

            // U: Unflag (U)
            if (e.key.toLowerCase() === 'u') {
                e.preventDefault();
                if (hasMultipleSelection) {
                    handleSetFlag(selectedFiles, 'unflagged');
                } else if (activeFile) {
                    handleSetFlag(activeFile, 'unflagged');
                }
                return;
            }

            // 6: Red Label
            if (e.key === '6') {
                e.preventDefault();
                if (hasMultipleSelection) {
                    handleSetColorLabel(selectedFiles, 'red');
                } else if (activeFile) {
                    handleSetColorLabel(activeFile, activeFile.colorLabel === 'red' ? null : 'red');
                }
                return;
            }

            // 7: Yellow Label
            if (e.key === '7') {
                e.preventDefault();
                if (hasMultipleSelection) {
                    handleSetColorLabel(selectedFiles, 'yellow');
                } else if (activeFile) {
                    handleSetColorLabel(activeFile, activeFile.colorLabel === 'yellow' ? null : 'yellow');
                }
                return;
            }

            // 8: Green Label
            if (e.key === '8') {
                e.preventDefault();
                if (hasMultipleSelection) {
                    handleSetColorLabel(selectedFiles, 'green');
                } else if (activeFile) {
                    handleSetColorLabel(activeFile, activeFile.colorLabel === 'green' ? null : 'green');
                }
                return;
            }

            // 9: Blue Label
            if (e.key === '9') {
                e.preventDefault();
                if (hasMultipleSelection) {
                    handleSetColorLabel(selectedFiles, 'blue');
                } else if (activeFile) {
                    handleSetColorLabel(activeFile, activeFile.colorLabel === 'blue' ? null : 'blue');
                }
                return;
            }

            // Space: Toggle photo selection for export (in both Grid and Filmstrip view, and during crop)
            if (e.key === ' ') {
                e.preventDefault();
                if (document.activeElement && typeof document.activeElement.blur === 'function') {
                    document.activeElement.blur();
                }
                if (activeFile) {
                    const willSelect = !selectedPaths.has(activeFile.path);
                    handleToggleSelect(activeFile, undefined, safeActiveIndex);
                    lastClickedIndexRef.current = safeActiveIndex;
                    showHud(willSelect ? t('browser.hud.flagExportMarked') : t('browser.hud.flagExportUnmarked'), willSelect ? 'check' : 'uncheck');
                }
                return;
            }

            // Enter: confirm crop if editing, or open Loupe (Filmstrip) if in Grid view
            if (e.key === 'Enter') {
                e.preventDefault();
                if (isCropEditing) {
                    setIsCropEditing(false);
                    return;
                }
                if (viewMode === 'grid') {
                    setViewMode('filmstrip');
                }
                return;
            }

            // F: Open large preview / Lightbox
            if (e.key.toLowerCase() === 'f') {
                e.preventDefault();
                if (!isCropEditing && activeFile) {
                    setLightboxIndex(safeActiveIndex);
                }
                return;
            }

            // ArrowLeft: previous photo (with Shift for range selection)
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                const nextIdx = Math.max(0, safeActiveIndex - 1);
                if (e.shiftKey) {
                    const anchor = lastClickedIndexRef.current !== null ? lastClickedIndexRef.current : safeActiveIndex;
                    const start = Math.min(anchor, nextIdx);
                    const end = Math.max(anchor, nextIdx);
                    setSelectedPaths(prev => {
                        const next = new Set(prev);
                        for (let i = start; i <= end; i++) {
                            if (filteredFiles[i]?.path) next.add(filteredFiles[i].path);
                        }
                        return next;
                    });
                } else {
                    lastClickedIndexRef.current = nextIdx;
                }
                setActivePhotoIndex(nextIdx);
                return;
            }

            // ArrowRight: next photo (with Shift for range selection)
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                const nextIdx = Math.min(filteredFiles.length - 1, safeActiveIndex + 1);
                if (e.shiftKey) {
                    const anchor = lastClickedIndexRef.current !== null ? lastClickedIndexRef.current : safeActiveIndex;
                    const start = Math.min(anchor, nextIdx);
                    const end = Math.max(anchor, nextIdx);
                    setSelectedPaths(prev => {
                        const next = new Set(prev);
                        for (let i = start; i <= end; i++) {
                            if (filteredFiles[i]?.path) next.add(filteredFiles[i].path);
                        }
                        return next;
                    });
                } else {
                    lastClickedIndexRef.current = nextIdx;
                }
                setActivePhotoIndex(nextIdx);
                return;
            }

            // ArrowUp: previous row in grid, or previous photo in filmstrip
            if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (viewMode === 'grid') {
                    const gridEl = gridContainerRef.current;
                    const containerWidth = gridEl ? gridEl.clientWidth - 32 : 800;
                    const cols = Math.max(1, Math.floor(containerWidth / (gridSize + 14)));
                    setActivePhotoIndex(prev => Math.max(0, prev - cols));
                } else {
                    setActivePhotoIndex(prev => Math.max(0, prev - 1));
                }
                return;
            }

            // ArrowDown: next row in grid, or next photo in filmstrip
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (viewMode === 'grid') {
                    const gridEl = gridContainerRef.current;
                    const containerWidth = gridEl ? gridEl.clientWidth - 32 : 800;
                    const cols = Math.max(1, Math.floor(containerWidth / (gridSize + 14)));
                    setActivePhotoIndex(prev => Math.min(filteredFiles.length - 1, prev + cols));
                } else {
                    setActivePhotoIndex(prev => Math.min(filteredFiles.length - 1, prev + 1));
                }
                return;
            }

            // I: toggle EXIF
            if (e.key.toLowerCase() === 'i') {
                e.preventDefault();
                setIsExifOpen(prev => !prev);
                return;
            }

            // T: toggle Folder Tree (Lightroom / Zoner style)
            if (e.key.toLowerCase() === 't') {
                e.preventDefault();
                setIsFolderTreeOpen(prev => !prev);
                return;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isActive, filteredFiles, safeActiveIndex, selectedPaths, lightboxIndex, viewMode, gridSize, handleRate, handleRateBatch, handleSetFlag, handleSetColorLabel, files, handleToggleSelect, handleSelectAll, handleDeselectAll, showHud, isCropEditing, crops]);

    const activeFilmstripFile = filteredFiles[safeActiveIndex];

    return (
        <div
            onDragOver={handleBrowserDragOver}
            onDrop={handleBrowserDrop}
            style={{
                display: 'flex',
                flexDirection: 'column',
                height: 'calc(100vh - var(--header-height) - 32px)',
                background: 'var(--bg-main)',
                overflow: 'hidden'
            }}
        >
            {/* Toolbar */}
            <BrowserToolbar
                currentPath={currentPath}
                parentPath={parentPath}
                totalFilesCount={files.length}
                selectedCount={selectedCount}
                selectedBytes={selectedBytes}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                gridSize={gridSize}
                onGridSizeChange={setGridSize}
                isExifOpen={isExifOpen}
                onToggleExif={() => setIsExifOpen(prev => !prev)}
                isFolderTreeOpen={isFolderTreeOpen}
                onToggleFolderTree={() => setIsFolderTreeOpen(prev => !prev)}
                ratingFilter={ratingFilter}
                onRatingFilterChange={setRatingFilter}
                flagFilter={flagFilter}
                onFlagFilterChange={setFlagFilter}
                colorFilter={colorFilter}
                onColorFilterChange={setColorFilter}
                cropFilter={cropFilter}
                onCropFilterChange={setCropFilter}
                orientationFilter={orientationFilter}
                onOrientationFilterChange={setOrientationFilter}
                formatFilter={formatFilter}
                onFormatFilterChange={setFormatFilter}
                hasActiveFilters={hasActiveFilters}
                onClearAllFilters={handleClearAllFilters}
                filteredFilesCount={filteredFiles.length}
                onBatchSetFlag={(fl) => handleSetFlag(files.filter(f => selectedPaths.has(f.path)), fl)}
                onBatchSetColorLabel={(c) => handleSetColorLabel(files.filter(f => selectedPaths.has(f.path)), c)}
                sortBy={sortBy}
                onSortChange={setSortBy}
                onSelectFolder={handleSelectFolder}
                onNavigatePath={loadFolder}
                onGoToParent={handleGoToParent}
                onRefresh={handleRefresh}
                onSelectAll={handleSelectAll}
                onDeselectAll={handleDeselectAll}
                onInvertSelection={handleInvertSelection}
                onConfirmSelection={handleConfirmSelection}
            />

            {/* Subfolders Navigation Bar (Max 5 with smooth fade-down expansion) */}
            {subfolders.length > 0 && (
                <div
                    style={{
                        padding: '6px 14px',
                        background: 'var(--btn-subtle-bg)',
                        borderBottom: '1px solid var(--card-border)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px',
                        userSelect: 'none'
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            rowGap: '6px',
                            flexWrap: 'wrap'
                        }}
                    >
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginRight: '4px' }}>
                            {t('browser.subfolders') || 'Podsložky'}:
                        </span>
                        {subfolders.slice(0, 5).map(sub => (
                            <button
                                key={sub.path}
                                type="button"
                                onClick={() => handleGoToSubfolder(sub.path)}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '3px 8px',
                                    background: 'var(--card-bg)',
                                    border: '1px solid var(--card-border)',
                                    borderRadius: '4px',
                                    color: 'var(--text-primary)',
                                    fontSize: '11px',
                                    cursor: 'pointer',
                                    transition: 'all 0.12s ease'
                                }}
                                onMouseEnter={e => e.currentTarget.style.background = 'rgba(58, 134, 255, 0.15)'}
                                onMouseLeave={e => e.currentTarget.style.background = 'var(--card-bg)'}
                                title={sub.path}
                            >
                                <Folder size={12} style={{ color: 'var(--accent-color)' }} />
                                <span>{sub.name}</span>
                            </button>
                        ))}

                        {subfolders.length > 5 && (
                            <button
                                type="button"
                                onClick={() => setIsSubfoldersExpanded(prev => !prev)}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '3px 8px',
                                    background: isSubfoldersExpanded ? 'var(--accent-color)' : 'var(--card-bg)',
                                    border: '1px solid ' + (isSubfoldersExpanded ? 'var(--accent-color)' : 'var(--card-border)'),
                                    borderRadius: '4px',
                                    color: isSubfoldersExpanded ? '#ffffff' : 'var(--accent-color)',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    transition: 'all 0.15s ease'
                                }}
                                title={isSubfoldersExpanded ? t('browser.subfoldersHideMore') : t('browser.subfoldersShowMore', { count: subfolders.length - 5 })}
                            >
                                <span>{isSubfoldersExpanded ? t('browser.subfoldersLess') : t('browser.subfoldersMore', { count: subfolders.length - 5 })}</span>
                                {isSubfoldersExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                            </button>
                        )}
                    </div>

                    {/* Smooth Fade Down for Additional Subfolders */}
                    {isSubfoldersExpanded && subfolders.length > 5 && (
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                rowGap: '6px',
                                flexWrap: 'wrap',
                                paddingTop: '6px',
                                borderTop: '1px dashed var(--card-border)',
                                animation: 'subfoldersFadeDown 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards'
                            }}
                        >
                            {subfolders.slice(5).map(sub => (
                                <button
                                    key={sub.path}
                                    type="button"
                                    onClick={() => handleGoToSubfolder(sub.path)}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        padding: '3px 8px',
                                        background: 'var(--card-bg)',
                                        border: '1px solid var(--card-border)',
                                        borderRadius: '4px',
                                        color: 'var(--text-primary)',
                                        fontSize: '11px',
                                        cursor: 'pointer',
                                        transition: 'all 0.12s ease'
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(58, 134, 255, 0.15)'}
                                    onMouseLeave={e => e.currentTarget.style.background = 'var(--card-bg)'}
                                    title={sub.path}
                                >
                                    <Folder size={12} style={{ color: 'var(--accent-color)' }} />
                                    <span>{sub.name}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Main Area with Left Folder Tree, Center Workspace, and Right EXIF */}
            <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'row', overflow: 'hidden', position: 'relative' }}>
                {/* Left Sliding Folder Tree Panel (Lightroom / Zoner style) */}
                <FolderTreePanel
                    isOpen={isFolderTreeOpen}
                    onToggle={() => setIsFolderTreeOpen(prev => !prev)}
                    currentPath={currentPath}
                    parentPath={parentPath}
                    currentSubfolders={subfolders}
                    onSelectFolder={loadFolder}
                />

                {/* Center Content: Loading, Error, Empty, or View Modes */}
                <div style={{ flex: 1, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
                    {loadingFolder ? (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', gap: '10px' }}>
                            <div style={{ width: '28px', height: '28px', border: '3px solid var(--card-border)', borderTopColor: 'var(--accent-color)', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                            <span style={{ fontSize: '13px' }}>{t('browser.loadingFolder') || 'Načítám složku...'}</span>
                            <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
                        </div>
                    ) : folderError ? (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)', gap: '10px', padding: '24px', textAlign: 'center' }}>
                            <div style={{
                                width: '56px',
                                height: '56px',
                                borderRadius: '50%',
                                background: 'rgba(239, 68, 68, 0.12)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: '#ef4444',
                                marginBottom: '2px'
                            }}>
                                <AlertCircle size={32} />
                            </div>
                            <span style={{ fontSize: '15px', fontWeight: 600, color: '#ef4444' }}>
                                {folderError.title || (typeof folderError === 'string' ? folderError : 'Složka nebyla nalezena.')}
                            </span>
                            {folderError.path && (
                                <div style={{
                                    fontSize: '11.5px',
                                    color: 'var(--text-secondary)',
                                    maxWidth: '460px',
                                    wordBreak: 'break-all',
                                    background: 'rgba(255, 255, 255, 0.04)',
                                    padding: '5px 12px',
                                    borderRadius: '5px',
                                    border: '1px solid var(--card-border)'
                                }}>
                                    {folderError.path}
                                </div>
                            )}
                            <button
                                type="button"
                                onClick={handleSelectFolder}
                                style={{
                                    marginTop: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '7px 16px',
                                    background: 'var(--accent-color)',
                                    border: 'none',
                                    color: '#fff',
                                    borderRadius: '6px',
                                    cursor: 'pointer',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    boxShadow: '0 2px 8px var(--accent-glow)'
                                }}
                            >
                                <FolderOpen size={14} />
                                <span>{t('browser.selectOtherFolder') || 'Vybrat jinou složku'}</span>
                            </button>
                        </div>
                    ) : !currentPath ? (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', gap: '12px' }}>
                            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(58, 134, 255, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-color)' }}>
                                <FolderOpen size={32} />
                            </div>
                            <div style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)' }}>
                                {t('browser.noFolderSelected') || 'Není vybrána žádná složka'}
                            </div>
                            <div style={{ fontSize: '13px', maxWidth: '380px', textAlign: 'center', opacity: 0.8 }}>
                                {t('browser.selectFolderHint') || 'Zvolte složku na disku nebo ji přetáhněte myší do aplikace.'}
                            </div>
                            <button
                                type="button"
                                onClick={handleSelectFolder}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    padding: '10px 20px',
                                    background: 'var(--accent-color)',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: '6px',
                                    fontSize: '13px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    boxShadow: '0 4px 14px var(--accent-glow)'
                                }}
                            >
                                <FolderOpen size={16} />
                                <span>{t('browser.selectFolder') || 'Vybrat složku'}</span>
                            </button>
                        </div>
                    ) : files.length === 0 ? (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', gap: '8px' }}>
                            <ImageIcon size={36} style={{ opacity: 0.4 }} />
                            <span style={{ fontSize: '14px' }}>
                                {t('browser.emptyFolder') || 'Tato složka neobsahuje žádné podporované fotografie.'}
                            </span>
                        </div>
                    ) : filteredFiles.length === 0 ? (
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', gap: '8px' }}>
                            <span style={{ fontSize: '14px' }}>{t('browser.noFilterMatch')}</span>
                            <button
                                type="button"
                                onClick={handleClearAllFilters}
                                style={{
                                    padding: '4px 10px',
                                    background: 'var(--btn-subtle-bg)',
                                    border: '1px solid var(--card-border)',
                                    color: 'var(--text-primary)',
                                    borderRadius: '4px',
                                    fontSize: '12px',
                                    cursor: 'pointer'
                                }}
                            >
                                {t('browser.showAll')}
                            </button>
                        </div>
                    ) : viewMode === 'filmstrip' ? (
                        /* ================= FILMSTRIP VIEW ================= */
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                            {/* Top Preview */}
                            <FilmstripPreview
                                isActive={isActive && viewMode === 'filmstrip' && lightboxIndex === null}
                                file={activeFilmstripFile}
                                currentIndex={safeActiveIndex}
                                totalFiles={filteredFiles.length}
                                isSelected={activeFilmstripFile ? selectedPaths.has(activeFilmstripFile.path) : false}
                                crop={activeFilmstripFile ? crops[activeFilmstripFile.path] : null}
                                crops={crops}
                                isCropEditing={isCropEditing}
                                onToggleCropEditing={setIsCropEditing}
                                onCropChange={handleCropChange}
                                onRemoveCrop={handleRemoveCrop}
                                onApplyCropToAll={handleApplyCropToAll}
                                onToggleSelect={handleToggleSelect}
                                onRate={handleRate}
                                onSetFlag={handleSetFlag}
                                onSetColorLabel={handleSetColorLabel}
                                onNavigate={setActivePhotoIndex}
                                onOpenLightbox={(file) => setLightboxIndex(filteredFiles.indexOf(file))}
                            />

                            {/* Resizable Divider (Táhlo) */}
                            <div
                                role="separator"
                                aria-orientation="horizontal"
                                title={t('browser.dividerTitle')}
                                onMouseDown={handleSplitterMouseDown}
                                onDoubleClick={() => setFilmstripHeight(160)}
                                style={{
                                    height: '12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'row-resize',
                                    userSelect: 'none',
                                    zIndex: 15,
                                    background: 'var(--bg-main)',
                                    borderTop: '1px solid var(--card-border)',
                                    borderBottom: '1px solid var(--card-border)'
                                }}
                            >
                                <div
                                    style={{
                                        width: '42px',
                                        height: '3px',
                                        borderRadius: '2px',
                                        background: isDraggingSplitter ? 'var(--accent-color)' : 'var(--card-border)',
                                        boxShadow: isDraggingSplitter ? '0 0 8px var(--accent-color)' : 'none',
                                        transition: isDraggingSplitter ? 'none' : 'background 0.2s ease'
                                    }}
                                />
                            </div>

                            {/* Bottom Horizontal Filmstrip */}
                            <div
                                ref={filmstripScrollRef}
                                style={{
                                    height: `${filmstripHeight}px`,
                                    minHeight: '110px',
                                    background: 'var(--filmstrip-bg)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '10px',
                                    padding: '8px 14px',
                                    overflowX: 'auto',
                                    overflowY: 'hidden',
                                    flexShrink: 0
                                }}
                            >
                                {filteredFiles.map((file, idx) => (
                                    <FilmstripCard
                                        key={file.path}
                                        file={file}
                                        thumbnailData={thumbnails[file.path]}
                                        crop={crops[file.path]}
                                        isSelected={selectedPaths.has(file.path)}
                                        isActive={idx === safeActiveIndex}
                                        onSelect={(f, e) => handleCardClick(idx, f, e)}
                                        onToggleSelect={(f, e) => handleToggleSelect(f, e, idx)}
                                        onRate={handleRate}
                                        onSetFlag={handleSetFlag}
                                        onOpenLightbox={() => setLightboxIndex(idx)}
                                    />
                                ))}
                            </div>
                        </div>
                    ) : (
                        /* ================= GRID VIEW ================= */
                        <div
                            ref={gridContainerRef}
                            style={{
                                flex: 1,
                                overflowY: 'auto',
                                padding: '16px'
                            }}
                        >
                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: `repeat(auto-fill, ${gridSize}px)`,
                                    justifyContent: 'center',
                                    gap: '14px'
                                }}
                            >
                                {filteredFiles.map((file, idx) => (
                                    <ThumbnailCard
                                        key={file.path}
                                        file={file}
                                        thumbnailData={thumbnails[file.path]}
                                        crop={crops[file.path]}
                                        isSelected={selectedPaths.has(file.path)}
                                        isActive={idx === safeActiveIndex}
                                        onSelectActive={(f, e) => handleCardClick(idx, f, e)}
                                        onToggleSelect={(f, e) => handleToggleSelect(f, e, idx)}
                                        onRate={handleRate}
                                        onSetFlag={handleSetFlag}
                                        onOpenLightbox={() => setLightboxIndex(idx)}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Sliding EXIF Panel */}
                <ExifPanel
                    isOpen={isExifOpen}
                    onToggle={() => setIsExifOpen(prev => !prev)}
                    file={filteredFiles[safeActiveIndex]}
                />

                    {/* Lightroom-style Feedback HUD overlay */}
                    {hud && (
                        <div
                            style={{
                                position: 'absolute',
                                bottom: viewMode === 'filmstrip' ? `${filmstripHeight + 25}px` : '30px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                background: 'var(--card-bg)',
                                border: '1px solid var(--card-border)',
                                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.25)',
                                backdropFilter: 'blur(12px)',
                                borderRadius: '10px',
                                padding: '8px 18px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                zIndex: 100,
                                pointerEvents: 'none',
                                color: 'var(--text-primary)',
                                fontSize: '13px',
                                fontWeight: 600,
                                userSelect: 'none'
                            }}
                        >
                            {hud.icon === 'star' && <Star size={16} style={{ color: '#f59e0b', fill: '#f59e0b' }} />}
                            {hud.icon === 'check' && <CheckSquare size={16} style={{ color: 'var(--accent-color)' }} />}
                            {hud.icon === 'reject' && <RejectFlagIcon size={16} fill="#ef4444" color="#ef4444" xColor="#ffffff" strokeWidth={2.3} />}
                            {hud.icon === 'flag' && <Flag size={16} style={{ color: '#38bdf8', fill: '#38bdf8' }} />}
                            {hud.icon === 'unflag' && <FlagOff size={16} style={{ color: 'var(--text-secondary)' }} />}
                            {hud.icon === 'red' && <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />}
                            {hud.icon === 'yellow' && <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#f59e0b', display: 'inline-block' }} />}
                            {hud.icon === 'green' && <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#10b981', display: 'inline-block' }} />}
                            {hud.icon === 'blue' && <span style={{ width: 12, height: 12, borderRadius: '50%', background: '#3b82f6', display: 'inline-block' }} />}
                            <span>{hud.text}</span>
                        </div>
                    )}
                </div>

            {/* Lightbox / Large Preview Modal */}
            {lightboxIndex !== null && filteredFiles[lightboxIndex] && (
                <LargePreviewModal
                    file={filteredFiles[lightboxIndex]}
                    allFiles={filteredFiles}
                    currentIndex={lightboxIndex}
                    isSelected={selectedPaths.has(filteredFiles[lightboxIndex].path)}
                    onToggleSelect={handleToggleSelect}
                    onRate={handleRate}
                    onSetFlag={handleSetFlag}
                    onSetColorLabel={handleSetColorLabel}
                    onNavigate={(newIdx) => setLightboxIndex(newIdx)}
                    onClose={() => setLightboxIndex(null)}
                />
            )}
        </div>
    );
};

export default BrowserMode;
