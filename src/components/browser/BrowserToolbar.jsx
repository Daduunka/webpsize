import React, { useState, useRef } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import {
    FolderOpen,
    ArrowUp,
    RotateCw,
    SlidersHorizontal,
    Star,
    CheckSquare,
    Square,
    ArrowRight,
    Folder,
    FolderTree,
    LayoutGrid,
    Film,
    ZoomIn,
    Info,
    Crop,
    Copy,
    X,
    Flag
} from 'lucide-react';
import { RejectFlagIcon } from './CullingControls';

const BrowserToolbar = ({
    currentPath,
    parentPath,
    totalFilesCount = 0,
    selectedCount = 0,
    viewMode = 'grid', // 'grid' | 'filmstrip'
    onViewModeChange,
    gridSize = 190,
    onGridSizeChange,
    isExifOpen = false,
    onToggleExif,
    isFolderTreeOpen = false,
    onToggleFolderTree,
    ratingFilter = 'all', // 'all', 1, 2, 3, 4, 5, 'unrated'
    onRatingFilterChange,
    flagFilter = 'all',
    onFlagFilterChange,
    colorFilter = 'all',
    onColorFilterChange,
    cropFilter = 'all',
    onCropFilterChange,
    orientationFilter = 'all',
    onOrientationFilterChange,
    formatFilter = 'all',
    onFormatFilterChange,
    hasActiveFilters = false,
    onClearAllFilters,
    filteredFilesCount = 0,
    copiedCrop = null,
    onCopyCrop,
    onPasteCrop,
    onBatchSetFlag,
    onBatchSetColorLabel,
    sortBy = 'name_asc', // 'name_asc', 'name_desc', 'rating_desc', 'rating_asc', 'date_desc', 'date_asc', 'size_desc', 'size_asc', 'flag_desc', 'color_desc'
    onSortChange,
    onSelectFolder,
    onNavigatePath,
    onGoToParent,
    onRefresh,
    onSelectAll,
    onDeselectAll,
    onInvertSelection,
    onConfirmSelection
}) => {
    const { t } = useLanguage();
    const [pathInput, setPathInput] = useState(currentPath || '');
    const [prevCurrentPath, setPrevCurrentPath] = useState(currentPath);
    const [isEditingPath, setIsEditingPath] = useState(false);
    const inputRef = useRef(null);
    const lastSubmittedRef = useRef(currentPath || null);

    const cleanUserPath = (raw) => {
        if (!raw || typeof raw !== 'string') return '';
        let p = raw.trim();
        p = p.replace(/^["']|["']$/g, '').trim();
        if (p.startsWith('file://')) {
            try {
                p = decodeURIComponent(p.replace(/^file:\/\/\/?/i, p.startsWith('file:///') && !p.startsWith('file:////') ? '/' : ''));
            } catch {}
        }
        if (/^\/[a-zA-Z]:[\\/]/.test(p)) {
            p = p.slice(1);
        }
        p = p.replace(/\\ /g, ' ');
        // Strip trailing slash unless root / or C:\
        if (p.length > 1 && (p.endsWith('/') || p.endsWith('\\')) && !/^[a-zA-Z]:[/\\]$/.test(p)) {
            p = p.replace(/[/\\]+$/, '');
        }
        return p.trim();
    };

    if (currentPath !== prevCurrentPath) {
        setPrevCurrentPath(currentPath);
        lastSubmittedRef.current = currentPath;
        setPathInput(currentPath || '');
        if (inputRef.current) inputRef.current.value = currentPath || '';
    }

    const handleSubmitPath = (pathVal) => {
        const raw = pathVal !== undefined ? pathVal : (inputRef.current ? inputRef.current.value : pathInput);
        const clean = cleanUserPath(raw);
        if (!clean) return;
        setIsEditingPath(false);
        setPathInput(clean);
        if (inputRef.current) {
            inputRef.current.value = clean;
            inputRef.current.blur();
        }
        if (clean === lastSubmittedRef.current && clean === currentPath) {
            return;
        }
        lastSubmittedRef.current = clean;
        if (onNavigatePath) {
            onNavigatePath(clean);
        }
    };

    const handlePaste = (e) => {
        e.stopPropagation();
        const pasted = e.clipboardData?.getData('text');
        if (pasted && pasted.trim()) {
            const clean = cleanUserPath(pasted);
            if (clean) {
                e.preventDefault();
                setPathInput(clean);
                if (inputRef.current) inputRef.current.value = clean;
                handleSubmitPath(clean);
            }
        }
    };

    const handleKeyDown = (e) => {
        if ((e.metaKey || e.ctrlKey) && (e.key === 'v' || e.key === 'V' || e.code === 'KeyV')) {
            e.stopPropagation();
            if (e.nativeEvent?.stopImmediatePropagation) {
                e.nativeEvent.stopImmediatePropagation();
            }
            if (navigator.clipboard?.readText) {
                navigator.clipboard.readText().then(text => {
                    if (text && text.trim()) {
                        const clean = cleanUserPath(text);
                        if (clean) {
                            setPathInput(clean);
                            if (inputRef.current) inputRef.current.value = clean;
                            handleSubmitPath(clean);
                        }
                    }
                }).catch(() => {});
            }
            return;
        }

        if (e.key === 'Enter') {
            e.preventDefault();
            e.stopPropagation();
            if (e.nativeEvent?.stopImmediatePropagation) {
                e.nativeEvent.stopImmediatePropagation();
            }
            handleSubmitPath();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            if (e.nativeEvent?.stopImmediatePropagation) {
                e.nativeEvent.stopImmediatePropagation();
            }
            setIsEditingPath(false);
            setPathInput(currentPath || '');
            if (inputRef.current) {
                inputRef.current.value = currentPath || '';
                inputRef.current.blur();
            }
        }
    };

    return (
        <div
            style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                padding: '8px 12px',
                background: 'var(--bg-main)',
                borderBottom: '1px solid var(--card-border)',
                userSelect: 'none'
            }}
        >
            {/* Top Row: Path Navigation & Main Actions */}
            <div
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '8px',
                    rowGap: '6px'
                }}
            >
                {/* Left: Folder Picker & Path */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        flexWrap: 'wrap',
                        flex: '1 1 240px',
                        minWidth: 0
                    }}
                >
                    <button
                        type="button"
                        onClick={onSelectFolder}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '5px',
                            padding: '5px 10px',
                            background: 'var(--accent-color)',
                            color: '#fff',
                            border: 'none',
                            borderRadius: '6px',
                            fontSize: '11px',
                            fontWeight: 600,
                            cursor: 'pointer',
                            whiteSpace: 'nowrap',
                            boxShadow: '0 2px 6px var(--accent-glow)',
                            transition: 'all 0.15s ease',
                            flexShrink: 0
                        }}
                    >
                        <FolderOpen size={13} />
                        <span>{t('browser.selectFolder') || 'Vybrat složku'}</span>
                    </button>

                    {parentPath && (
                        <button
                            type="button"
                            onClick={onGoToParent}
                            title={t('browser.upFolder') || 'O úroveň výš'}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: '28px',
                                height: '28px',
                                background: 'var(--btn-subtle-bg)',
                                color: 'var(--text-primary)',
                                border: '1px solid var(--card-border)',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                transition: 'all 0.15s ease',
                                flexShrink: 0
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--btn-subtle-hover)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'var(--btn-subtle-bg)'}
                        >
                            <ArrowUp size={13} />
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={onRefresh}
                        title={t('browser.refresh') || 'Obnovit'}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '28px',
                            height: '28px',
                            background: 'var(--btn-subtle-bg)',
                            color: 'var(--text-primary)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            flexShrink: 0
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--btn-subtle-hover)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'var(--btn-subtle-bg)'}
                    >
                        <RotateCw size={13} />
                    </button>

                    {/* Interactive Editable Path Bar (Paste / Type path directly) */}
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            padding: '3px 8px',
                            background: 'var(--btn-subtle-bg)',
                            border: isEditingPath ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                            boxShadow: isEditingPath ? '0 0 0 2px var(--accent-glow)' : 'none',
                            borderRadius: '6px',
                            fontSize: '11px',
                            color: currentPath ? 'var(--text-primary)' : 'var(--text-secondary)',
                            flex: '1 1 180px',
                            minWidth: '130px',
                            maxWidth: '100%',
                            transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
                        }}
                        title={t('browser.folderPathHint')}
                    >
                        <Folder size={13} style={{ color: 'var(--accent-color)', flexShrink: 0 }} />
                        <input
                            ref={inputRef}
                            type="text"
                            value={pathInput}
                            onChange={e => setPathInput(e.target.value)}
                            onFocus={() => setIsEditingPath(true)}
                            onBlur={(e) => {
                                setIsEditingPath(false);
                                const val = cleanUserPath(e.target.value);
                                if (val && val !== currentPath && val !== lastSubmittedRef.current) {
                                    handleSubmitPath(val);
                                } else if (!val || val === currentPath) {
                                    setPathInput(currentPath || '');
                                    if (inputRef.current) inputRef.current.value = currentPath || '';
                                }
                            }}
                            onKeyDown={handleKeyDown}
                            onPaste={handlePaste}
                            placeholder={t('browser.pathInputPlaceholder') || 'Zadejte nebo vložte cestu ke složce...'}
                            spellCheck={false}
                            autoComplete="off"
                            style={{
                                flex: 1,
                                minWidth: 0,
                                background: 'transparent',
                                border: 'none',
                                outline: 'none',
                                color: 'var(--text-primary)',
                                fontSize: '11px',
                                fontFamily: 'inherit',
                                padding: 0,
                                textOverflow: 'ellipsis'
                            }}
                        />
                        {isEditingPath && pathInput.trim() !== currentPath && (
                            <button
                                type="button"
                                onMouseDown={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleSubmitPath();
                                }}
                                onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    handleSubmitPath();
                                }}
                                title={t('browser.goToFolderTooltip') || 'Přejít do složky (Enter)'}
                                style={{
                                    background: 'var(--accent-color)',
                                    color: '#ffffff',
                                    border: 'none',
                                    borderRadius: '4px',
                                    padding: '2px 6px',
                                    fontSize: '10px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '3px',
                                    boxShadow: '0 1px 4px var(--accent-glow)',
                                    flexShrink: 0
                                }}
                            >
                                <span>{t('browser.go') || 'Přejít'}</span>
                                <ArrowRight size={10} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Right: View Mode Toggle, Size Slider, Selection & Confirm */}
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        rowGap: '6px',
                        flexWrap: 'wrap'
                    }}
                >
                    {/* Segmented View Mode Switcher */}
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        background: 'var(--btn-subtle-bg)',
                        padding: '2px',
                        borderRadius: '6px',
                        border: '1px solid var(--card-border)',
                        gap: '2px',
                        flexShrink: 0
                    }}>
                        <button
                            type="button"
                            onClick={() => onViewModeChange && onViewModeChange('grid')}
                            title={t('browser.views.grid') || 'Mřížka fotografií'}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '4px 7px',
                                fontSize: '11px',
                                fontWeight: viewMode === 'grid' ? 600 : 400,
                                color: viewMode === 'grid' ? '#fff' : 'var(--text-secondary)',
                                background: viewMode === 'grid' ? 'var(--accent-color)' : 'transparent',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                transition: 'all 0.12s ease'
                            }}
                        >
                            <LayoutGrid size={12} />
                            <span>{t('browser.views.grid') || 'Mřížka'}</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => onViewModeChange && onViewModeChange('filmstrip')}
                            title={t('browser.views.filmstrip') || 'Filmový pás (náhled nad pásem)'}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                padding: '4px 7px',
                                fontSize: '11px',
                                fontWeight: viewMode === 'filmstrip' ? 600 : 400,
                                color: viewMode === 'filmstrip' ? '#fff' : 'var(--text-secondary)',
                                background: viewMode === 'filmstrip' ? 'var(--accent-color)' : 'transparent',
                                border: 'none',
                                borderRadius: '4px',
                                cursor: 'pointer',
                                transition: 'all 0.12s ease'
                            }}
                        >
                            <Film size={12} />
                            <span>{t('browser.views.filmstrip') || 'Filmový pás'}</span>
                        </button>
                    </div>

                    {/* Live Thumbnail Grid Size Slider */}
                    {viewMode === 'grid' && (
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '4px',
                                background: 'var(--btn-subtle-bg)',
                                padding: '3px 6px',
                                borderRadius: '6px',
                                border: '1px solid var(--card-border)',
                                flexShrink: 0
                            }}
                            title={t('browser.gridSizeSlider', { size: gridSize })}
                        >
                            <ZoomIn size={12} style={{ color: 'var(--text-secondary)' }} />
                            <input
                                type="range"
                                min={110}
                                max={440}
                                step={2}
                                value={gridSize}
                                onChange={(e) => onGridSizeChange && onGridSizeChange(Number(e.target.value))}
                                style={{
                                    width: '70px',
                                    height: '4px',
                                    accentColor: 'var(--accent-color)',
                                    cursor: 'pointer'
                                }}
                            />
                            <span style={{ fontSize: '10px', color: 'var(--text-secondary)', minWidth: '34px' }}>
                                {gridSize}px
                            </span>
                        </div>
                    )}

                    {/* Folder Tree Toggle Button */}
                    <button
                        type="button"
                        onClick={onToggleFolderTree}
                        title={isFolderTreeOpen ? (t('browser.tree.closeTooltip') || 'Skrýt strom složek') : (t('browser.tree.openTooltip') || 'Zobrazit strom složek')}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 8px',
                            background: isFolderTreeOpen ? 'rgba(58, 134, 255, 0.18)' : 'var(--btn-subtle-bg)',
                            border: isFolderTreeOpen ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                            borderRadius: '6px',
                            color: isFolderTreeOpen ? 'var(--accent-color)' : 'var(--text-secondary)',
                            fontSize: '11px',
                            fontWeight: isFolderTreeOpen ? 600 : 500,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            flexShrink: 0
                        }}
                    >
                        <FolderTree size={12} style={{ color: isFolderTreeOpen ? 'var(--accent-color)' : 'currentColor' }} />
                        <span>{t('browser.tree.title') || 'Složky'}</span>
                        <span style={{ fontSize: '9px', opacity: 0.8, background: 'var(--btn-subtle-hover)', padding: '1px 4px', borderRadius: '3px', color: 'var(--text-secondary)' }}>T</span>
                    </button>

                    {/* EXIF Toggle Button / Checkbox */}
                    <button
                        type="button"
                        onClick={onToggleExif}
                        title={t('modal.shortcuts.toggleExif')}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            padding: '4px 8px',
                            background: isExifOpen ? 'rgba(58, 134, 255, 0.18)' : 'var(--btn-subtle-bg)',
                            border: isExifOpen ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                            borderRadius: '6px',
                            color: isExifOpen ? 'var(--accent-color)' : 'var(--text-secondary)',
                            fontSize: '11px',
                            fontWeight: isExifOpen ? 600 : 500,
                            cursor: 'pointer',
                            transition: 'all 0.15s ease',
                            flexShrink: 0
                        }}
                    >
                        <Info size={12} style={{ color: isExifOpen ? 'var(--accent-color)' : 'currentColor' }} />
                        <span>EXIF</span>
                        <span style={{ fontSize: '9px', opacity: 0.8, background: 'var(--btn-subtle-hover)', padding: '1px 4px', borderRadius: '3px', color: 'var(--text-secondary)' }}>I</span>
                    </button>

                    <div
                        style={{
                            fontSize: '11px',
                            color: selectedCount > 0 ? 'var(--text-primary)' : 'var(--text-secondary)',
                            fontWeight: 500,
                            padding: '3px 6px',
                            background: selectedCount > 0 ? 'rgba(58, 134, 255, 0.15)' : 'var(--btn-subtle-bg)',
                            borderRadius: '4px',
                            border: selectedCount > 0 ? '1px solid rgba(58, 134, 255, 0.3)' : '1px solid var(--card-border)',
                            flexShrink: 0,
                            whiteSpace: 'nowrap'
                        }}
                    >
                        {selectedCount > 0 ? (
                            <span>{t('browser.counters.selected', { count: selectedCount, total: hasActiveFilters ? `${filteredFilesCount} (/ ${totalFilesCount})` : totalFilesCount })}</span>
                        ) : hasActiveFilters ? (
                            <span>{t('browser.counters.filtered', { count: filteredFilesCount, total: totalFilesCount })}</span>
                        ) : (
                            <span>{totalFilesCount === 1 ? t('browser.counters.totalSingular') : t('browser.counters.total', { count: totalFilesCount })}</span>
                        )}
                    </div>

                    {(() => {
                        const canTransfer = selectedCount > 0 || totalFilesCount > 0;
                        const countLabel = selectedCount > 0 ? selectedCount : (totalFilesCount > 0 ? 1 : 0);
                        return (
                            <button
                                type="button"
                                onClick={onConfirmSelection}
                                disabled={!canTransfer}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '5px',
                                    padding: '5px 12px',
                                    background: canTransfer ? 'linear-gradient(135deg, var(--accent-color), #3a86ff)' : 'var(--btn-subtle-bg)',
                                    color: canTransfer ? '#fff' : 'var(--text-secondary)',
                                    border: '1px solid ' + (canTransfer ? 'transparent' : 'var(--card-border)'),
                                    borderRadius: '6px',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    cursor: canTransfer ? 'pointer' : 'not-allowed',
                                    opacity: canTransfer ? 1 : 0.6,
                                    boxShadow: canTransfer ? '0 2px 8px var(--accent-glow)' : 'none',
                                    transition: 'all 0.15s ease',
                                    flexShrink: 0,
                                    whiteSpace: 'nowrap'
                                }}
                            >
                                <span>{t('browser.selection.confirmSelection', { count: countLabel }) || `Předat do Rychlé konverze (${countLabel})`}</span>
                                <ArrowRight size={13} />
                            </button>
                        );
                    })()}
                </div>
            </div>

            {/* Bottom Row: Rating Filter, Sort & Selection Tools */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', rowGap: '6px', flexWrap: 'wrap' }}>
                {/* Rating Filters */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexWrap: 'wrap', rowGap: '4px' }}>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)', marginRight: '4px' }}>
                        {t('browser.rating') || 'Hodnocení'}:
                    </span>

                    <button
                        type="button"
                        onClick={() => onRatingFilterChange('all')}
                        style={{
                            padding: '3px 8px',
                            fontSize: '11px',
                            fontWeight: ratingFilter === 'all' ? 600 : 400,
                            borderRadius: '4px',
                            border: '1px solid ' + (ratingFilter === 'all' ? 'transparent' : 'var(--card-border)'),
                            background: ratingFilter === 'all' ? 'var(--badge-active-bg)' : 'var(--badge-bg)',
                            color: ratingFilter === 'all' ? 'var(--badge-active-text)' : 'var(--text-secondary)',
                            cursor: 'pointer'
                        }}
                    >
                        {t('browser.allRatings') || 'Vše'}
                    </button>

                    {[1, 2, 3, 4, 5].map(stars => (
                        <button
                            key={stars}
                            type="button"
                            onClick={() => onRatingFilterChange(stars)}
                            title={t('browser.filterRatingExact', { stars }) || `Zobrazit pouze fotografie s ${stars} ★`}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                padding: '3px 8px',
                                fontSize: '11px',
                                fontWeight: Number(ratingFilter) === stars ? 600 : 400,
                                borderRadius: '4px',
                                border: '1px solid ' + (Number(ratingFilter) === stars ? '#f59e0b' : 'var(--card-border)'),
                                background: Number(ratingFilter) === stars ? '#f59e0b' : 'var(--badge-bg)',
                                color: Number(ratingFilter) === stars ? '#000000' : '#d97706',
                                cursor: 'pointer',
                                transition: 'all 0.12s ease'
                            }}
                        >
                            <span>{stars}</span>
                            <Star size={11} fill={Number(ratingFilter) === stars ? '#000000' : '#d97706'} strokeWidth={0} />
                        </button>
                    ))}

                    <button
                        type="button"
                        onClick={() => onRatingFilterChange('unrated')}
                        style={{
                            padding: '3px 8px',
                            fontSize: '11px',
                            fontWeight: ratingFilter === 'unrated' ? 600 : 400,
                            borderRadius: '4px',
                            border: '1px solid ' + (ratingFilter === 'unrated' ? 'transparent' : 'var(--card-border)'),
                            background: ratingFilter === 'unrated' ? 'var(--badge-active-bg)' : 'var(--badge-bg)',
                            color: ratingFilter === 'unrated' ? 'var(--badge-active-text)' : 'var(--text-secondary)',
                            cursor: 'pointer'
                        }}
                    >
                        {t('browser.unrated') || 'Bez hodnocení'}
                    </button>

                    <div style={{ width: '1px', height: '14px', background: 'var(--card-border)', margin: '0 4px' }} />

                    {/* Flag Filter Dropdown */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <select
                            value={flagFilter}
                            onChange={(e) => onFlagFilterChange && onFlagFilterChange(e.target.value)}
                            title={t('filters.flag') || 'Filtr příznaků'}
                            style={{
                                background: flagFilter !== 'all' ? 'rgba(58, 134, 255, 0.15)' : 'var(--btn-subtle-bg)',
                                color: flagFilter !== 'all' ? 'var(--accent-color)' : 'var(--text-secondary)',
                                border: flagFilter !== 'all' ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                                borderRadius: '4px',
                                padding: '3px 6px',
                                fontSize: '11px',
                                fontWeight: flagFilter !== 'all' ? 600 : 400,
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <option value="all">{t('filters.flagAll') || 'Příznak: Vše'}</option>
                            <option value="pick">✓ {t('filters.flagPick') || 'Jen vybrané'}</option>
                            <option value="unflagged">{t('filters.flagUnflagged') || 'Bez příznaku'}</option>
                            <option value="reject">✕ {t('filters.flagReject') || 'Jen odmítnuté'}</option>
                        </select>
                    </div>

                    {/* Color Label Filter Dropdown */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <select
                            value={colorFilter}
                            onChange={(e) => onColorFilterChange && onColorFilterChange(e.target.value)}
                            title={t('filters.color') || 'Filtr barevných štítků'}
                            style={{
                                background: colorFilter !== 'all' ? 'rgba(58, 134, 255, 0.15)' : 'var(--btn-subtle-bg)',
                                color: colorFilter !== 'all' ? 'var(--accent-color)' : 'var(--text-secondary)',
                                border: colorFilter !== 'all' ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                                borderRadius: '4px',
                                padding: '3px 6px',
                                fontSize: '11px',
                                fontWeight: colorFilter !== 'all' ? 600 : 400,
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <option value="all">{t('filters.colorAll') || 'Barva: Vše'}</option>
                            <option value="red">● {t('colorLabels.red') || 'Červená'}</option>
                            <option value="yellow">● {t('colorLabels.yellow') || 'Žlutá'}</option>
                            <option value="green">● {t('colorLabels.green') || 'Zelená'}</option>
                            <option value="blue">● {t('colorLabels.blue') || 'Modrá'}</option>
                            <option value="none">{t('filters.colorNone') || 'Bez barvy'}</option>
                        </select>
                    </div>

                    {/* Crop Filter Dropdown (Phase 4) */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <select
                            value={cropFilter}
                            onChange={(e) => onCropFilterChange(e.target.value)}
                            title={t('browser.filters.crop') || 'Filtr ořezu'}
                            style={{
                                background: cropFilter !== 'all' ? 'rgba(58, 134, 255, 0.15)' : 'var(--btn-subtle-bg)',
                                color: cropFilter !== 'all' ? 'var(--accent-color)' : 'var(--text-secondary)',
                                border: cropFilter !== 'all' ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                                borderRadius: '4px',
                                padding: '3px 6px',
                                fontSize: '11px',
                                fontWeight: cropFilter !== 'all' ? 600 : 400,
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <option value="all">{t('browser.filters.cropAll') || 'Ořez: Vše'}</option>
                            <option value="with_crop">{t('browser.filters.cropWith') || 'S ořezem ✂'}</option>
                            <option value="no_crop">{t('browser.filters.cropWithout') || 'Bez ořezu'}</option>
                        </select>
                    </div>

                    {/* Orientation Filter Dropdown (Phase 4) */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <select
                            value={orientationFilter}
                            onChange={(e) => onOrientationFilterChange(e.target.value)}
                            title={t('browser.filters.orientation') || 'Filtr orientace'}
                            style={{
                                background: orientationFilter !== 'all' ? 'rgba(58, 134, 255, 0.15)' : 'var(--btn-subtle-bg)',
                                color: orientationFilter !== 'all' ? 'var(--accent-color)' : 'var(--text-secondary)',
                                border: orientationFilter !== 'all' ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                                borderRadius: '4px',
                                padding: '3px 6px',
                                fontSize: '11px',
                                fontWeight: orientationFilter !== 'all' ? 600 : 400,
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <option value="all">{t('browser.filters.orientationAll') || 'Orientace: Vše'}</option>
                            <option value="landscape">{t('browser.filters.orientationLandscape') || 'Na šířku ↔'}</option>
                            <option value="portrait">{t('browser.filters.orientationPortrait') || 'Na výšku ↕'}</option>
                            <option value="square">{t('browser.filters.orientationSquare') || 'Čtverec ⏹'}</option>
                        </select>
                    </div>

                    {/* Format Filter Dropdown (Phase 4) */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <select
                            value={formatFilter}
                            onChange={(e) => onFormatFilterChange(e.target.value)}
                            title={t('browser.filters.format') || 'Filtr formátu'}
                            style={{
                                background: formatFilter !== 'all' ? 'rgba(58, 134, 255, 0.15)' : 'var(--btn-subtle-bg)',
                                color: formatFilter !== 'all' ? 'var(--accent-color)' : 'var(--text-secondary)',
                                border: formatFilter !== 'all' ? '1px solid var(--accent-color)' : '1px solid var(--card-border)',
                                borderRadius: '4px',
                                padding: '3px 6px',
                                fontSize: '11px',
                                fontWeight: formatFilter !== 'all' ? 600 : 400,
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <option value="all">{t('browser.filters.formatAll') || 'Formát: Vše'}</option>
                            <option value="jpg">JPG / JPEG</option>
                            <option value="raw">RAW (NEF, CR2, ARW...)</option>
                            <option value="png">PNG</option>
                            <option value="webp">WebP</option>
                            <option value="avif">AVIF</option>
                            <option value="other">{t('browser.formatOptionOther') || 'Ostatní'}</option>
                        </select>
                    </div>

                    {/* Clear Filters Button (shown only when any filter active) */}
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={onClearAllFilters}
                            title={t('browser.filters.clearFilters') || 'Zrušit všechny filtry'}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                padding: '2px 7px',
                                fontSize: '10.5px',
                                fontWeight: 500,
                                background: 'rgba(239, 68, 68, 0.12)',
                                border: '1px solid rgba(239, 68, 68, 0.3)',
                                borderRadius: '4px',
                                color: '#ef4444',
                                cursor: 'pointer',
                                transition: 'all 0.12s ease'
                            }}
                        >
                            <X size={11} />
                            <span>{t('browser.filters.clearFilters') || 'Zrušit filtry'}</span>
                        </button>
                    )}
                </div>

                {/* Right Group: Sorting & Quick Selection & Batch Crop */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', rowGap: '4px' }}>
                    {/* Batch Culling Controls (Pick / Reject / Colors) */}
                    {selectedCount > 0 && onBatchSetFlag && (
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '3px',
                                background: 'var(--btn-subtle-bg)',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                border: '1px solid var(--card-border)'
                            }}
                        >
                            <button
                                type="button"
                                onClick={() => onBatchSetFlag('pick')}
                                title={t('flags.batchPick') || `Označit vybrané (${selectedCount}) jako Vybrat [P]`}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '2px 6px',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    color: '#38bdf8',
                                    background: 'transparent',
                                    border: 'none',
                                    borderRadius: '3px',
                                    cursor: 'pointer'
                                }}
                            >
                                <Flag size={11} fill="#38bdf8" />
                                <span>{t('flags.pickShort') || 'Vybrat'}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => onBatchSetFlag('reject')}
                                title={t('flags.batchReject') || `Označit vybrané (${selectedCount}) jako Odmítnout [X]`}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    padding: '2px 6px',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    color: '#ef4444',
                                    background: 'transparent',
                                    border: 'none',
                                    borderRadius: '3px',
                                    cursor: 'pointer'
                                }}
                            >
                                <RejectFlagIcon size={11} fill="#ef4444" color="#ef4444" xColor="#ffffff" strokeWidth={2.3} />
                                <span>{t('flags.rejectShort') || 'Odmítnout'}</span>
                            </button>
                            <div style={{ width: '1px', height: '12px', background: 'var(--card-border)', margin: '0 2px' }} />
                            {[
                                { id: 'red', hex: '#ef4444' },
                                { id: 'yellow', hex: '#f59e0b' },
                                { id: 'green', hex: '#10b981' },
                                { id: 'blue', hex: '#3b82f6' }
                            ].map(({ id, hex }) => (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => onBatchSetColorLabel && onBatchSetColorLabel(id)}
                                    title={t('colorLabels.batchTooltip', { count: selectedCount })}
                                    style={{
                                        width: '12px',
                                        height: '12px',
                                        borderRadius: '50%',
                                        background: hex,
                                        border: 'none',
                                        padding: 0,
                                        cursor: 'pointer',
                                        transition: 'transform 0.1s ease'
                                    }}
                                    onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.2)'}
                                    onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                                />
                            ))}
                        </div>
                    )}
                    {/* Sort Dropdown */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <SlidersHorizontal size={13} style={{ color: 'var(--text-secondary)' }} />
                        <select
                            value={sortBy}
                            onChange={(e) => onSortChange(e.target.value)}
                            style={{
                                background: 'var(--btn-subtle-bg)',
                                color: 'var(--text-primary)',
                                border: '1px solid var(--card-border)',
                                borderRadius: '4px',
                                padding: '3px 8px',
                                fontSize: '11px',
                                outline: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <option value="name_asc">{t('browser.sort.nameAsc') || 'Název (A → Z)'}</option>
                            <option value="name_desc">{t('browser.sort.nameDesc') || 'Název (Z → A)'}</option>
                            <option value="rating_desc">{t('browser.sort.ratingDesc') || 'Hodnocení (nejvyšší)'}</option>
                            <option value="rating_asc">{t('browser.sort.ratingAsc') || 'Hodnocení (nejnižší)'}</option>
                            <option value="flag_desc">{t('browser.sort.flagDesc') || 'Příznak (Pick první)'}</option>
                            <option value="color_desc">{t('browser.sort.colorDesc') || 'Barevný štítek'}</option>
                            <option value="date_desc">{t('browser.sort.dateDesc') || 'Datum (nejnovější)'}</option>
                            <option value="date_asc">{t('browser.sort.dateAsc') || 'Datum (nejstarší)'}</option>
                            <option value="size_desc">{t('browser.sort.sizeDesc') || 'Velikost (největší)'}</option>
                            <option value="size_asc">{t('browser.sort.sizeAsc') || 'Velikost (nejmenší)'}</option>
                        </select>
                    </div>

                    <div style={{ width: '1px', height: '14px', background: 'var(--card-border)', margin: '0 2px' }} />

                    {/* Quick Selection Buttons */}
                    <button
                        type="button"
                        onClick={onSelectAll}
                        style={{
                            padding: '3px 8px',
                            fontSize: '11px',
                            background: 'var(--btn-subtle-bg)',
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            transition: 'all 0.12s ease'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.background = 'var(--btn-subtle-hover)'; }}
                        onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'var(--btn-subtle-bg)'; }}
                    >
                        {t('browser.selection.selectAll') || 'Vybrat vše'}
                    </button>

                    <button
                        type="button"
                        onClick={onDeselectAll}
                        style={{
                            padding: '3px 8px',
                            fontSize: '11px',
                            background: 'var(--btn-subtle-bg)',
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            transition: 'all 0.12s ease'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.background = 'var(--btn-subtle-hover)'; }}
                        onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'var(--btn-subtle-bg)'; }}
                    >
                        {t('browser.selection.deselectAll') || 'Zrušit'}
                    </button>

                    <button
                        type="button"
                        onClick={onInvertSelection}
                        style={{
                            padding: '3px 8px',
                            fontSize: '11px',
                            background: 'var(--btn-subtle-bg)',
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--card-border)',
                            borderRadius: '4px',
                            cursor: 'pointer',
                            transition: 'all 0.12s ease'
                        }}
                        onMouseEnter={e => { e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.background = 'var(--btn-subtle-hover)'; }}
                        onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.background = 'var(--btn-subtle-bg)'; }}
                    >
                        {t('browser.selection.invert') || 'Invertovat'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default BrowserToolbar;
