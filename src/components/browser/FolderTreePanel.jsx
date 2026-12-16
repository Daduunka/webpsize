import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import {
    Folder,
    FolderOpen,
    FolderTree,
    ChevronRight,
    ChevronDown,
    ChevronLeft,
    HardDrive,
    RefreshCw,
    Loader2,
    Search,
    X
} from 'lucide-react';

// Single System Root Definition (Macintosh HD / Windows Drives)
function getSystemRoots(t) {
    if (typeof window !== 'undefined' && window.navigator?.platform?.toLowerCase().includes('win')) {
        return [
            { name: (t && t('browser.tree.localDiskC')) || 'Místní disk (C:)', path: 'C:\\', icon: 'drive' }
        ];
    }
    return [
        { name: 'Macintosh HD', path: '/', icon: 'drive' }
    ];
}

// True when the folder name, or any already-loaded descendant's name, contains the filter
// (so a match deep inside an expanded branch keeps every ancestor on that branch visible).
function subtreeMatches(node, needle, childrenMap, depth = 0) {
    if (node.name.toLowerCase().includes(needle)) return true;
    if (depth > 64) return false;
    const kids = childrenMap[node.path];
    return Array.isArray(kids) && kids.some(c => subtreeMatches(c, needle, childrenMap, depth + 1));
}

// Tree Node for classic filesystem tree
const TreeNode = ({
    node,
    depth = 0,
    currentPath,
    expandedPaths,
    onToggleExpand,
    onSelectFolder,
    childrenMap,
    loadingPaths,
    searchFilter = ''
}) => {
    const { t } = useLanguage();
    const isExpanded = expandedPaths.has(node.path);
    const isActive = currentPath && (node.path === currentPath || node.path.replace(/[/\\]+$/, '') === currentPath.replace(/[/\\]+$/, ''));
    const sep = currentPath && currentPath.includes('\\') ? '\\' : '/';
    const prefix = node.path.endsWith(sep) ? node.path : (node.path + sep);
    const isAncestorOfActive = currentPath && currentPath.startsWith(prefix);
    const isLoading = loadingPaths.has(node.path);
    const children = childrenMap[node.path] || [];

    const filteredChildren = searchFilter
        ? children.filter(c => subtreeMatches(c, searchFilter.toLowerCase(), childrenMap))
        : children;

    const IconComponent = node.icon === 'drive' ? HardDrive : (isExpanded ? FolderOpen : Folder);

    const handleRowClick = (e) => {
        e.stopPropagation();
        onSelectFolder(node.path);
        if (!isExpanded) {
            onToggleExpand(node.path);
        }
    };

    const handleChevronClick = (e) => {
        e.stopPropagation();
        onToggleExpand(node.path);
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div
                onClick={handleRowClick}
                title={node.path}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    // one padding shorthand only (mixing padding + paddingLeft triggers React style warnings)
                    padding: `4px 6px 4px ${depth * 14 + 6}px`,
                    borderRadius: '5px',
                    fontSize: '11.5px',
                    fontWeight: isActive ? 600 : (isAncestorOfActive ? 500 : 400),
                    color: isActive ? '#ffffff' : (isAncestorOfActive ? 'var(--text-primary)' : 'var(--text-secondary)'),
                    background: isActive
                        ? 'var(--accent-color)'
                        : (isAncestorOfActive ? 'rgba(var(--accent-rgb, 58, 134, 255), 0.08)' : 'transparent'),
                    border: isActive ? '1px solid var(--accent-color)' : '1px solid transparent',
                    boxShadow: isActive ? '0 2px 8px var(--accent-glow)' : 'none',
                    cursor: 'pointer',
                    userSelect: 'none',
                    transition: 'all 0.1s ease',
                    position: 'relative'
                }}
                onMouseEnter={e => {
                    if (!isActive) {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                        e.currentTarget.style.color = 'var(--text-primary)';
                    }
                }}
                onMouseLeave={e => {
                    if (!isActive) {
                        e.currentTarget.style.background = isAncestorOfActive ? 'rgba(var(--accent-rgb, 58, 134, 255), 0.08)' : 'transparent';
                        e.currentTarget.style.color = isAncestorOfActive ? 'var(--text-primary)' : 'var(--text-secondary)';
                    }
                }}
            >
                {/* Chevron Toggle */}
                <button
                    type="button"
                    onClick={handleChevronClick}
                    style={{
                        background: 'transparent',
                        border: 'none',
                        color: isActive ? '#ffffff' : 'var(--text-secondary)',
                        padding: '1px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        borderRadius: '3px',
                        opacity: 0.8
                    }}
                    title={isExpanded ? 'Sbalit' : 'Rozbalit'}
                >
                    {isLoading ? (
                        <Loader2 size={11} className="animate-spin" />
                    ) : isExpanded ? (
                        <ChevronDown size={12} />
                    ) : (
                        <ChevronRight size={12} />
                    )}
                </button>

                {/* Icon */}
                <IconComponent
                    size={13}
                    style={{
                        flexShrink: 0,
                        color: isActive ? '#ffffff' : 'var(--accent-color)',
                        opacity: isActive ? 1 : 0.85
                    }}
                />

                {/* Folder / Drive Name */}
                <span
                    style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        flex: 1
                    }}
                >
                    {node.path === 'C:\\' || node.name === 'Místní disk (C:)'
                        ? (t('browser.tree.localDiskC') || node.name)
                        : node.name}
                </span>

                {/* Children count badge if active or expanded */}
                {children.length > 0 && isExpanded && (
                    <span style={{
                        fontSize: '9.5px',
                        color: isActive ? 'rgba(255,255,255,0.8)' : 'var(--text-secondary)',
                        opacity: 0.7,
                        marginRight: '2px'
                    }}>
                        {children.length}
                    </span>
                )}
            </div>

            {/* Subfolders branch */}
            {isExpanded && (
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {isLoading && children.length === 0 ? (
                        <div style={{
                            padding: `3px 6px 3px ${(depth + 1) * 14 + 18}px`,
                            fontSize: '10.5px',
                            color: 'var(--text-secondary)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px'
                        }}>
                            <Loader2 size={10} className="animate-spin" />
                            <span>{t('browser.tree.loading') || 'Načítám...'}</span>
                        </div>
                    ) : filteredChildren.length === 0 ? (
                        <div style={{
                            padding: `2px 6px 2px ${(depth + 1) * 14 + 18}px`,
                            fontSize: '10px',
                            color: 'var(--text-secondary)',
                            opacity: 0.5,
                            fontStyle: 'italic'
                        }}>
                            ({t('browser.tree.noSubfolders') || 'žádné podsložky'})
                        </div>
                    ) : (
                        filteredChildren.map(child => (
                            <TreeNode
                                key={child.path}
                                node={child}
                                depth={depth + 1}
                                currentPath={currentPath}
                                expandedPaths={expandedPaths}
                                onToggleExpand={onToggleExpand}
                                onSelectFolder={onSelectFolder}
                                childrenMap={childrenMap}
                                loadingPaths={loadingPaths}
                                searchFilter={searchFilter}
                            />
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

const FolderTreePanel = ({
    isOpen = false,
    onToggle,
    currentPath = '',
    currentSubfolders = [],
    onSelectFolder
}) => {
    const { t } = useLanguage();
    const [roots, setRoots] = useState(() => getSystemRoots(t));
    const [loadingRoots, setLoadingRoots] = useState(false);
    const [expandedPaths, setExpandedPaths] = useState(() => new Set(['/']));
    const [childrenMap, setChildrenMap] = useState({});
    const [loadingPaths, setLoadingPaths] = useState(() => new Set());
    const [searchFilter, setSearchFilter] = useState('');
    const treeContainerRef = useRef(null);

    // Draggable Width for Left Tree Panel
    const [treeWidth, setTreeWidth] = useState(() => {
        try {
            const saved = localStorage.getItem('webpsize_browser_tree_width');
            return saved ? Math.max(200, Math.min(650, parseInt(saved, 10))) : 280;
        } catch {
            return 280;
        }
    });
    const treeWidthRef = useRef(treeWidth);
    treeWidthRef.current = treeWidth;

    const [isDraggingTreeSplitter, setIsDraggingTreeSplitter] = useState(false);
    const panelRef = useRef(null);
    const drawerBtnRef = useRef(null);
    const splitterHandleRef = useRef(null);

    const handleSplitterMouseDown = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingTreeSplitter(true);
        const startX = e.clientX;
        const startWidth = treeWidthRef.current;
        let currentWidth = startWidth;

        document.body.classList.add('is-resizing');
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';

        let rafId = null;

        const onMouseMove = (moveEvent) => {
            const delta = moveEvent.clientX - startX;
            const minWidth = 200;
            const maxWidth = Math.max(minWidth, Math.min(700, window.innerWidth - 450));
            currentWidth = Math.min(maxWidth, Math.max(minWidth, Math.round(startWidth + delta)));

            if (!rafId) {
                rafId = requestAnimationFrame(() => {
                    rafId = null;
                    const w = currentWidth;
                    if (panelRef.current) {
                        panelRef.current.style.width = `${w}px`;
                        panelRef.current.style.transition = 'none';
                    }
                    if (drawerBtnRef.current) {
                        drawerBtnRef.current.style.left = `${w - 1}px`;
                        drawerBtnRef.current.style.transition = 'none';
                    }
                    if (splitterHandleRef.current) {
                        splitterHandleRef.current.style.left = `${w - 4}px`;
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
            setIsDraggingTreeSplitter(false);
            if (panelRef.current) panelRef.current.style.transition = '';
            if (drawerBtnRef.current) drawerBtnRef.current.style.transition = '';
            treeWidthRef.current = currentWidth;
            setTreeWidth(currentWidth);
            try {
                localStorage.setItem('webpsize_browser_tree_width', String(currentWidth));
            } catch (_) {}
        };

        window.addEventListener('mousemove', onMouseMove, { passive: true });
        window.addEventListener('mouseup', onMouseUp);
    };

    // 1. Fetch System Roots (Drives / Volumes)
    const fetchRoots = useCallback(async () => {
        setLoadingRoots(true);
        let list = null;
        try {
            if (window.electron?.browserGetRootFolders) {
                list = await window.electron.browserGetRootFolders();
            }
        } catch (err) {
            console.error('Failed to load roots via IPC:', err);
        }

        if (!list || list.length === 0) {
            list = getSystemRoots(t);
        }
        setRoots(list);
        setLoadingRoots(false);
    }, []);

    useEffect(() => {
        fetchRoots();
    }, [fetchRoots]);

    // 2. Fetch Subfolders for any folder path
    const fetchSubfolders = useCallback(async (folderPath) => {
        if (!folderPath) return;

        setLoadingPaths(prev => {
            const next = new Set(prev);
            next.add(folderPath);
            return next;
        });

        try {
            let sub = null;
            if (window.electron?.browserGetSubfolders) {
                try {
                    sub = await window.electron.browserGetSubfolders(folderPath);
                } catch {}
            }
            // No fallback to browserReadFolder: it scanned every photo of each leaf folder (slow) and
            // logged ENOENT for missing paths; browser-get-subfolders already follows symlinked folders.

            setChildrenMap(prev => ({
                ...prev,
                [folderPath]: sub || []
            }));
        } catch (err) {
            console.error(`Failed to load subfolders for ${folderPath}:`, err);
        } finally {
            setLoadingPaths(prev => {
                const next = new Set(prev);
                next.delete(folderPath);
                return next;
            });
        }
    }, []);

    // 3. Toggle expand / collapse
    const handleToggleExpand = useCallback((folderPath) => {
        setExpandedPaths(prev => {
            const next = new Set(prev);
            if (next.has(folderPath)) {
                next.delete(folderPath);
            } else {
                next.add(folderPath);
                if (!childrenMap[folderPath]) {
                    fetchSubfolders(folderPath);
                }
            }
            return next;
        });
    }, [childrenMap, fetchSubfolders]);

    // 4. Seed currentSubfolders into childrenMap immediately when currentPath changes
    useEffect(() => {
        if (currentPath && currentSubfolders && currentSubfolders.length > 0) {
            setChildrenMap(prev => ({
                ...prev,
                [currentPath]: currentSubfolders
            }));
        }
    }, [currentPath, currentSubfolders]);

    // 5. Automatically unfold along currentPath so active folder is directly visible in the tree
    useEffect(() => {
        if (!currentPath) {
            // By default expand root /
            if (!childrenMap['/']) {
                fetchSubfolders('/');
            }
            return;
        }

        const pathSep = currentPath.includes('\\') ? '\\' : '/';
        const isWin = currentPath.includes('\\');
        const parts = currentPath.split(pathSep).filter(Boolean);

        const ancestorsToOpen = [];
        let accumulated = '';

        if (!isWin) {
            // Root
            ancestorsToOpen.push('/');
            accumulated = '';
            for (let i = 0; i < parts.length; i++) {
                accumulated += '/' + parts[i];
                ancestorsToOpen.push(accumulated);
            }
        } else {
            // Windows
            const drive = parts[0] ? `${parts[0]}\\` : 'C:\\';
            ancestorsToOpen.push(drive);
            accumulated = drive;
            for (let i = 1; i < parts.length; i++) {
                accumulated += (accumulated.endsWith('\\') ? '' : '\\') + parts[i];
                ancestorsToOpen.push(accumulated);
            }
        }

        setExpandedPaths(prev => {
            const next = new Set(prev);
            ancestorsToOpen.forEach(p => next.add(p));
            return next;
        });

        ancestorsToOpen.forEach(p => {
            if (!childrenMap[p]) {
                fetchSubfolders(p);
            }
        });
    }, [currentPath, fetchSubfolders]);

    // 6. Open Folder Dialog
    const handleOpenFolderDialog = async () => {
        if (!window.electron?.browserOpenFolderDialog) return;
        try {
            const chosen = await window.electron.browserOpenFolderDialog(currentPath || undefined);
            if (chosen) {
                onSelectFolder(chosen);
            }
        } catch (err) {
            console.error('Failed to open dialog:', err);
        }
    };

    return (
        <div
            style={{
                position: 'relative',
                display: 'flex',
                height: '100%',
                flexShrink: 0,
                zIndex: 22
            }}
        >
            {/* Sliding Drawer Handle on the Left Edge */}
            <button
                ref={drawerBtnRef}
                type="button"
                onClick={onToggle}
                title={isOpen ? (t('browser.tree.closeTooltip') || 'Skrýt strom složek') : (t('browser.tree.openTooltip') || 'Zobrazit strom složek')}
                style={{
                    position: 'absolute',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    left: isOpen ? `${treeWidth - 1}px` : '0px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '4px',
                    padding: '12px 5px',
                    background: 'var(--panel-bg)',
                    border: '1px solid var(--card-border)',
                    borderLeft: isOpen ? 'none' : undefined,
                    borderTopRightRadius: '7px',
                    borderBottomRightRadius: '7px',
                    borderTopLeftRadius: '0',
                    borderBottomLeftRadius: '0',
                    color: isOpen ? 'var(--accent-color)' : 'var(--text-secondary)',
                    boxShadow: '3px 2px 10px rgba(0, 0, 0, 0.2)',
                    cursor: 'pointer',
                    zIndex: 25,
                    transition: isDraggingTreeSplitter ? 'none' : 'all 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
                    userSelect: 'none'
                }}
                onMouseEnter={e => {
                    e.currentTarget.style.color = 'var(--text-primary)';
                    e.currentTarget.style.background = 'rgba(58, 134, 255, 0.2)';
                }}
                onMouseLeave={e => {
                    e.currentTarget.style.color = isOpen ? 'var(--accent-color)' : 'var(--text-secondary)';
                    e.currentTarget.style.background = 'var(--panel-bg)';
                }}
            >
                {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
                <span
                    style={{
                        writingMode: 'vertical-rl',
                        textOrientation: 'mixed',
                        fontSize: '10px',
                        fontWeight: 700,
                        letterSpacing: '1px',
                        textTransform: 'uppercase',
                        opacity: 0.9,
                        marginTop: '2px'
                    }}
                >
                    {t('browser.tree.title') || 'SLOŽKY'}
                </span>
            </button>

            {/* Sliding Panel Content */}
            <div
                ref={panelRef}
                className="folder-tree-panel-container"
                style={{
                    width: isOpen ? `${treeWidth}px` : '0px',
                    opacity: isOpen ? 1 : 0,
                    overflowX: 'hidden',
                    overflowY: 'auto',
                    background: 'var(--panel-bg)',
                    borderRight: isOpen ? '1px solid var(--card-border)' : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    transition: isDraggingTreeSplitter ? 'none' : 'width 0.22s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.18s ease',
                    boxShadow: isOpen ? '4px 0 20px rgba(0,0,0,0.25)' : 'none',
                    pointerEvents: isOpen ? 'auto' : 'none'
                }}
            >
                {/* Header */}
                <div
                    style={{
                        padding: '11px 12px',
                        borderBottom: '1px solid var(--card-border)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'var(--btn-subtle-bg)',
                        flexShrink: 0
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                        <FolderTree size={15} style={{ color: 'var(--accent-color)' }} />
                        <span style={{ fontSize: '12.5px', fontWeight: 700, color: 'var(--text-primary)' }}>
                            {t('browser.tree.title') || 'Složky'}
                        </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <button
                            type="button"
                            onClick={() => {
                                fetchRoots();
                                if (currentPath) fetchSubfolders(currentPath);
                            }}
                            title={t('browser.tree.refreshTooltip') || 'Obnovit strom'}
                            style={{
                                padding: '4px 6px',
                                background: 'var(--btn-subtle-bg)',
                                border: '1px solid var(--card-border)',
                                borderRadius: '4px',
                                color: 'var(--text-secondary)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                transition: 'all 0.15s ease'
                            }}
                            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                        >
                            <RefreshCw size={12} className={loadingRoots ? 'animate-spin' : ''} />
                        </button>

                        <button
                            type="button"
                            onClick={handleOpenFolderDialog}
                            title={t('browser.tree.openDialogTooltip') || 'Vybrat složku dialogem...'}
                            style={{
                                padding: '4px 6px',
                                background: 'var(--btn-subtle-bg)',
                                border: '1px solid var(--card-border)',
                                borderRadius: '4px',
                                color: 'var(--text-secondary)',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                transition: 'all 0.15s ease'
                            }}
                            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-secondary)'}
                        >
                            <FolderOpen size={13} />
                        </button>
                    </div>
                </div>

                {/* Filter Input */}
                <div style={{ padding: '7px 10px', borderBottom: '1px solid var(--card-border)', flexShrink: 0 }}>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        background: 'rgba(255, 255, 255, 0.04)',
                        border: '1px solid var(--card-border)',
                        borderRadius: '5px',
                        padding: '3px 7px'
                    }}>
                        <Search size={11} style={{ color: 'var(--text-secondary)' }} />
                        <input
                            type="text"
                            value={searchFilter}
                            onChange={e => setSearchFilter(e.target.value)}
                            onKeyDown={e => e.stopPropagation()}
                            placeholder={t('browser.tree.searchPlaceholder') || 'Hledat složku...'}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'var(--text-primary)',
                                fontSize: '11px',
                                outline: 'none',
                                width: '100%'
                            }}
                        />
                        {searchFilter && (
                            <button
                                type="button"
                                onClick={() => setSearchFilter('')}
                                style={{
                                    background: 'transparent',
                                    border: 'none',
                                    color: 'var(--text-secondary)',
                                    cursor: 'pointer',
                                    padding: '0',
                                    display: 'flex'
                                }}
                            >
                                <X size={11} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Pure System Explorer Tree (Jediný čistý strom bez duplicit) */}
                <div
                    ref={treeContainerRef}
                    style={{
                        padding: '8px 6px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '1px',
                        flex: 1,
                        overflowY: 'auto'
                    }}
                >
                    {roots.map(root => (
                        <TreeNode
                            key={root.path}
                            node={root}
                            depth={0}
                            currentPath={currentPath}
                            expandedPaths={expandedPaths}
                            onToggleExpand={handleToggleExpand}
                            onSelectFolder={onSelectFolder}
                            childrenMap={childrenMap}
                            loadingPaths={loadingPaths}
                            searchFilter={searchFilter}
                        />
                    ))}
                </div>
            </div>

            {/* Draggable Vertical Splitter Handle (Táhlo pro změnu šířky) */}
            {isOpen && (
                <div
                    ref={splitterHandleRef}
                    role="separator"
                    aria-orientation="vertical"
                    title={t('browser.tree.splitterTooltip') || 'Tažením myši upravte šířku stromu složek • Dvojklik pro reset'}
                    onMouseDown={handleSplitterMouseDown}
                    onDoubleClick={() => {
                        setTreeWidth(280);
                        try { localStorage.setItem('webpsize_browser_tree_width', '280'); } catch (_) {}
                    }}
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: `${treeWidth - 4}px`,
                        bottom: 0,
                        width: '9px',
                        cursor: 'col-resize',
                        zIndex: 26,
                        userSelect: 'none',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <div
                        style={{
                            width: '3px',
                            height: '48px',
                            borderRadius: '2px',
                            background: isDraggingTreeSplitter ? 'var(--accent-color)' : 'transparent',
                            boxShadow: isDraggingTreeSplitter ? '0 0 8px var(--accent-color)' : 'none',
                            transition: isDraggingTreeSplitter ? 'none' : 'background 0.2s ease, box-shadow 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                            if (!isDraggingTreeSplitter) {
                                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.4)';
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (!isDraggingTreeSplitter) {
                                e.currentTarget.style.background = 'transparent';
                            }
                        }}
                    />
                </div>
            )}
        </div>
    );
};

export default FolderTreePanel;
