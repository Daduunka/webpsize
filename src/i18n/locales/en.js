export default {
    "common": {
        "cancel": "Cancel",
        "empty": "(empty)",
        "confirm": "Confirm",
        "close": "Close",
        "save": "Save",
        "enabled": "Enabled",
        "disabled": "Disabled",
        "yes": "Yes",
        "no": "No",
        "clear": "Clear",
        "delete": "Delete",
        "understood": "Got it",
        "paste": "Paste",
        "lossless": "Lossless"
    },
    "app": {
        "title": "WebPsize",
        "version": "v1.4.5",
        "description": "Save space, not quality.",
        "dragDrop": {
            "title": "Drag & Drop images or folders here",
            "subtitle": "Supported formats:",
            "formats": "JPG, PNG, WebP, AVIF • HEIC, TIFF, BMP, GIF",
            "hint": "App automatically scans folder content",
            "or": "or",
            "browse": "Select Files",
            "browseFolder": "+ Folder",
            "pasteClipboard": "Paste from Clipboard",
            "pasteShortcutHint": "Paste screenshot or image from clipboard (⌘V / Ctrl+V)",
            "scanning": "Scanning folders..."
        },
        "actions": {
            "stopConversion": "Stop conversion",
            "stoppingConversion": "Stopping – finishing photos in progress…",
            "start": "Start Conversion",
            "converting": "Working...",
            "selectOutput": "Select Output Folder",
            "openOutput": "Open folder when done",
            "clearQueue": "Clear queue when done",
            "cancel": "Cancel",
            "confirm": "Start",
            "addFiles": "Add Files",
            "remove": "Remove",
            "close": "Close",
            "formatsPerPhotoOne": "1 format / photo",
            "formatsPerPhotoFew": "{{count}} formats / photo",
            "formatsPerPhotoMany": "{{count}} formats / photo"
        },
        "status": {
            "pending": "Pending",
            "converting": "Converting...",
            "done": "Done",
            "error": "Error",
            "skipped": "Skipped"
        },
        "notifications": {
            "conversionStopped": "Conversion stopped. Converted: {{done}}, left in the queue: {{left}}.",
            "conversionComplete": "Conversion Complete",
            "filesSaved": "files saved.",
            "filesFound": "Found {{count}} supported images.",
            "filesFound1": "Loaded 1 supported image.",
            "filesFoundFew": "Loaded {{count}} supported images.",
            "filesFoundMany": "Loaded {{count}} supported images.",
            "formatsLabel": "Formats",
            "containsSubfolder": "Contains subfolder: {{name}}",
            "containsSubfoldersFew": "Contains {{count}} subfolders: {{names}}",
            "containsSubfoldersMany": "Contains {{count}} subfolders: {{names}}",
            "skippedUnsupported1": "Skipped 1 unsupported file ({{types}})",
            "skippedUnsupportedFew": "Skipped {{count}} unsupported files ({{types}})",
            "skippedUnsupportedMany": "Skipped {{count}} unsupported files ({{types}})",
            "noImagesInFolder": "No supported images found in folder.",
            "electronNotFound": "Electron Environment not found",
            "unsupportedTitle": "Unsupported Format",
            "unsupportedBody": "The following files cannot be processed",
            "andMore": "and {{count}} more",
            "duplicatesSkipped": "Skipped {{count}} duplicate files already present in queue",
            "transferredWithDuplicates": "Transferred {{count}} photos to queue ({{duplicateCount}} duplicates skipped).",
            "clipboardPasted": "📸 Screenshot pasted from clipboard ({{dims}} px) • Crop ready",
            "clipboardEmpty": "No new screenshot or image found in clipboard or on Desktop.",
            "desktopScreenshotPasted": "📸 Desktop screenshot pasted • Crop ready",
            "filePastedToQueue": "File added to queue: {{name}}",
            "exportError": "Export error: {{error}}",
            "subfolderOne": "subfolder: {{name}}",
            "subfoldersFew": "{{count}} subfolders",
            "subfoldersMany": "{{count}} subfolders"
        },
        "errors": {
            "ERR_FILE_NOT_FOUND": "Source file not found on disk (deleted or moved)",
            "ERR_UNSUPPORTED_FORMAT": "Unsupported or corrupted format",
            "ERR_SCAN_FAILED": "Folder Scan Failed",
            "ERR_ACCESS_DENIED": "Access Denied or Invalid Path",
            "ERR_PERMISSION_DENIED": "Permission denied: cannot write to target folder (insufficient permissions)",
            "ERR_UNKNOWN_TYPE": "Unknown File Type",
            "ERR_COMPOSITE_TOO_LARGE": "Watermark must be smaller than the resulting image"
        },
        "fileList": {
            "title": "Queue",
            "fromClipboard": "Pasted Screenshot",
            "pasteShort": "+ Paste (⌘V)",
            "pasteShortWin": "+ Paste (Ctrl+V)",
            "emptyTitle": "No files",
            "clear": "Clear All",
            "confirmClear": "Clear entire queue?",
            "confirmYes": "Yes",
            "confirmCancel": "Cancel",
            "removeSelected": "Remove Selected",
            "selectedCount": "selected",
            "cancelSelection": "Cancel",
            "filter": {
                "all": "All",
                "landscape": "Landscape",
                "portrait": "Portrait",
                "square": "Square"
            },
            "filterShort": {
                "all": "All",
                "landscape": "Landscape",
                "portrait": "Portrait",
                "square": "Square"
            },
            "emptyCategory": "No files in this category"
        },
        "splitter": {
            "tooltip": "Drag to resize preview and queue • Double-click to reset"
        },
        "layout": {
            "switchToHorizontal": "Switch to horizontal layout (queue below preview)",
            "switchToVertical": "Switch to vertical layout (full-height preview, queue on right)",
            "horizontal": "Horizontal",
            "vertical": "Vertical",
            "sideBySide": "Side by side",
            "stacked": "Stacked",
            "splitterVerticalTooltip": "Drag to adjust queue width • Double-click to reset (320 px)"
        }
    },
    "settings": {
        "title": "Settings",
        "presets": {
            "label": "Presets",
            "web": {
                "label": "Web",
                "desc": "Universal web image optimization with configurable parameters.\nWebP format, balanced quality and size."
            },
            "webMulti": {
                "label": "Multi-selection",
                "desc": "Complete suite of formats in a single export.\nGenerates WebP, JPG, and AVIF simultaneously with shared crop and settings."
            },
            "jpgForWeb": {
                "label": "JPG for Web",
                "desc": "JPG optimization with adjustable quality and dimensions.\nProgressive encoding, sharpening after resize.\nUniversal compatibility."
            },
            "avif": {
                "label": "AVIF",
                "desc": "Optimization for AVIF format with adjustable quality and dimensions.\nMaximum compression for modern web."
            },
            "social": {
                "label": "Social Media",
                "desc": "Preset dimensions for Facebook and Instagram.\nOpens an interactive canvas crop editor."
            },
            "custom": {
                "label": "Custom",
                "desc": "Custom settings without limits.\nFull control over format, quality, and options."
            },
            "socialMedia": {
                "title": "Social Media Formats",
                "platform": "Platform",
                "selectFormat": "Select a social media format…",
                "pickForCustom": "Choose social media format…",
                "facebook": "Facebook",
                "instagram": "Instagram",
                "fixedSizeNotice": "Fixed size: {{name}} ({{width}} × {{height}} px)",
                "cropNotice": "Canvas crop: adjust by dragging and zooming in the preview.",
                "fbPost": "Facebook Post",
                "fbLandscape": "Facebook Post (Landscape)",
                "fbSquare": "Facebook Post (1:1)",
                "fbStory": "Facebook Story",
                "igReel": "Instagram Reel",
                "igPortrait45": "Instagram Post (4:5)",
                "igPortrait34": "Instagram Post (3:4)",
                "igSquare": "Instagram Post (1:1)"
            },
            "cropEditor": {
                "badge": "Social Canvas Editor",
                "dragHint": "Drag to position photo inside canvas",
                "zoom": "Zoom",
                "resetCrop": "Reset Crop",
                "dimensions": "{{width}} × {{height}} px"
            }
        },
        "format": {
            "label": "Output Format",
            "tooltip": "WebP – modern format for web (smaller size, high quality).\nAVIF – best compression (up to 50 % smaller than WebP), requires modern browsers.\nJPG – universal standard.\nPNG – lossless.",
            "multiFormatToggle": "Export to multiple formats simultaneously",
            "multiSummary": "{{count}} files will be created per photo ({{formats}})",
            "multiSummaryFew": "{{count}} files will be created per photo ({{formats}})",
            "multiSummaryDesc": "Each image will be exported into all selected formats simultaneously with shared settings.",
            "previewBadgeActive": "● Preview",
            "previewBadgeShow": "Show preview",
            "previewStatusActive": "● Shown in preview",
            "previewStatusShow": "Click to show preview"
        },
        "quality": {
            "labelWebP": "WebP Quality",
            "labelJpg": "JPG Quality",
            "labelAvif": "AVIF Quality",
            "labelPng": "PNG Quality",
            "tooltipWebP": "Compression setting for WebP. 80% is ideal balance of quality/size.",
            "tooltipJpg": "Compression setting for JPG. Recommended 90+% for print, 80% for web.",
            "tooltipAvif": "Compression setting for AVIF. Recommended 70–80% (provides highest compression ratio).",
            "pngLosslessNotice": "PNG is a lossless format (compression level 9). Quality percentage is not adjustable.",
            "estimatedSize": "Estimated size:"
        },
        "sizeMode": {
            "title": "Size Mode",
            "settingsDesc": "Compress with a fixed quality percentage, or let the algorithm find the highest quality that fits your target file size.",
            "qualityMode": "Quality percentage",
            "targetSizeMode": "Target file size",
            "targetSizeLabel": "Target file size",
            "targetSizeTooltip": "The algorithm automatically tests and finds the highest quality matching your target file size.",
            "targetSizeWarningPng": "PNG is a lossless format without adjustable lossy quality dial. For target size control, please use WebP, JPEG or AVIF.",
            "targetSizeUnmetNotice": "Target size cannot always be guaranteed if the limit is too low for the image resolution.",
            "targetMet": "Target met",
            "targetUnmet": "Target not met",
            "targetExceededNotice": "Target limit cannot be met even at maximum compression (1% quality).",
            "targetExceededTip": "Tip: The image has a physical size limit at this resolution. To achieve a smaller size, enable resolution resizing.",
            "foundQuality": "Found quality"
        },
        "sharpening": {
            "title": "Sharpening after resize",
            "tooltip": "Subtle sharpening eliminates blur caused by downscaling. Recommended for photos.",
            "strength": "Sharpening strength",
            "strengthTooltip": "1 = gentle, 30 = aggressive. Recommended 10–18 for web photos."
        },
        "resize": {
            "title": "Resize",
            "enable": "Enable resizing",
            "tooltip": "Automatically scales down large images to specified size. Ideal for web.",
            "maxSize": "Max Long Edge",
            "maxSizeTooltip": "Image will be resized so its longest side does not exceed this pixel count.",
            "limitInfo": "Limit restricted by smallest image (no upscaling)",
            "limitInfoTooltip": "The application does not upscale images. If a photo has fewer pixels than the set limit, it will remain in its original size."
        },
        "output": {
            "label": "Export Target Folder",
            "defaultPlaceholder": "Default (beside original files)",
            "clearOutput": "Reset to default (beside original files)",
            "customFolderCheckbox": "Choose custom export path for folders",
            "customFolderCheckboxTooltip": "If checked, all exported folders will be created inside the selected folder. If unchecked, each folder will be exported beside its original folder as: [Folder Name] - WebPsize",
            "createSubfolder": "Create application subfolder inside selected folder",
            "createSubfolderTooltip": "If checked, a subfolder \"Export WebPsize\" (or \"[Name] - WebPsize\") will be created inside the target folder. If unchecked, files are exported directly into the selected folder.",
            "smartFolderDetected": "{count} folders detected – will be exported into: [Target Folder] / [Name] - WebPsize",
            "smartFolderDetectedDirect": "{count} folders detected – files will be exported directly into target folder",
            "smartFolderDefault": "{count} folders detected – each will be exported beside its original folder as: [Name] - WebPsize",
            "singleFolderDefault": "Folder will be exported beside its original folder as: [Name] - WebPsize",
            "singleFolderCustom": "Folder will be exported into: [Target Folder] / [Name] - WebPsize",
            "singleFolderCustomDirect": "Folder will be exported directly into target folder",
            "looseFilesDefault": "Files will be exported beside originals into folder: Export WebPsize",
            "looseFilesCustom": "Files will be exported into: [Target Folder] / Export WebPsize",
            "looseFilesCustomDirect": "Files will be exported directly into selected folder (no subfolder)",
            "openFolderCheckbox": "Open destination folder upon completion"
        },
        "watermark": {
            "title": "Watermark",
            "enable": "Add Watermark",
            "typeText": "Text",
            "typeImage": "Image (Logo)",
            "defaultText": "Signature",
            "textPlaceholder": "e.g. @john_doe_photo",
            "color": "Text Color",
            "fontSize": "Font Size",
            "opacity": "Opacity",
            "position": "Position & Padding",
            "upload": "Upload Logo",
            "scale": "Logo Size",
            "padding": "Edge Padding",
            "landscapeScale": "Size (Landscape)",
            "portraitScale": "Size (Portrait)",
            "landscapeImageScale": "Size (Landscape)",
            "portraitImageScale": "Size (Portrait)",
            "selectFile": "Select File (PNG/SVG)...",
            "positionTooltip": "Click grid to anchor watermark to a corner or side.",
            "xPadding": "Horizontal Padding (px)",
            "xPaddingTooltip": "Distance from left/right edge.",
            "yPadding": "Vertical Padding (px)",
            "yPaddingTooltip": "Distance from top/bottom edge.",
            "positions": {
                "topLeft": "Top left",
                "topCenter": "Top center",
                "topRight": "Top right",
                "centerLeft": "Center left",
                "center": "Center",
                "centerRight": "Center right",
                "bottomLeft": "Bottom left",
                "bottomCenter": "Bottom center",
                "bottomRight": "Bottom right"
            }
        },
        "advanced": {
            "title": "Additional Settings",
            "theme": {
                "title": "Theme",
                "auto": "Auto",
                "light": "Light",
                "dark": "Dark"
            },
            "language": "Jazyk / Language",
            "processing": "Processing",
            "limitToSmallest": "Limit max size to smallest image",
            "limitToSmallestTooltip": "If enabled, you cannot set resolution higher than the smallest image in selection. Prevents accidental upscaling.",
            "dontUpscale": "Don't upscale small images",
            "dontUpscaleTooltip": "If original is smaller than max size, it remains unchanged. Prevents upscaling blur.",
            "keepMetadata": "Keep EXIF metadata",
            "keepMetadataTooltip": "Keeps info like camera model, date, GPS. Recommended OFF for web (saves space).",
            "keepColorProfile": "Keep Color Profile (don't convert to sRGB)",
            "keepColorProfileTooltip": "Browsers prefer sRGB. If OFF, colors are converted for max compatibility.",
            "filesOutput": "Files & Output",
            "collision": {
                "label": "Filename Collision:",
                "tooltip": "What happens if a file with same name exists in output folder.",
                "rename": "Rename (_1)",
                "skip": "Skip",
                "overwrite": "Overwrite"
            },
            "preview": "Preview",
            "realWebP": "Real Compression Preview (Slower)",
            "realWebPTooltip": "If ON, preview shows actual compression artifacts. Turn OFF for faster response."
        },
        "naming": {
            "title": "Output Filename Formatting",
            "templateTitle": "Filename Template",
            "template": "Template",
            "webOptTitle": "Web Filename Optimization",
            "webOptDesc": "Lowercase, strip diacritics, dashes instead of spaces (SEO friendly)",
            "webOpt": "Web opt.",
            "preview": "Preview",
            "help": "Click chips to insert tokens. {name} = original name, {width}/{height} = dimensions, {format} = extension, {date} = date, {counter} = index.",
            "tokenName": "Name",
            "tokenWidth": "Width",
            "tokenHeight": "Height",
            "tokenFormat": "Format",
            "tokenDate": "Date",
            "tokenCounter": "Index",
            "insertToken": "Insert variable {{token}}",
            "removeToken": "Remove variable {{token}}",
            "resetTemplate": "Reset template to default ({name})",
            "sampleName": "Sample Photo Summer 2026"
        },
        "avifHint": "AVIF: best compression, slower encoding (70–80% recommended)",
        "foldersCountSingular": "1 folder",
        "foldersCountFew": "{{count}} folders",
        "foldersCountMany": "{{count}} folders"
    },
    "preview": {
        "noPreview": "No Preview",
        "corruptedTitle": "Cannot Load File",
        "corruptedDesc": "The file is corrupted, has an invalid header, or uses an unsupported format.",
        "original": "ORIGINAL",
        "exportPreview": "EXPORT PREVIEW",
        "compareHint": "Hold to compare",
        "holdOriginal": "Hold to show the original",
        "revealInFolderHint": "Click to show in file manager",
        "orientation": {
            "landscape": "Landscape",
            "portrait": "Portrait",
            "square": "Square"
        }
    },
    "crop": {
        "toolTitle": "Photo Crop",
        "button": "Crop",
        "editCrop": "Edit Crop",
        "openCrop": "Crop Photo",
        "undo": "Undo",
        "undoTooltip": "Undo (⌘Z / Ctrl+Z)",
        "back": "Back (close crop)",
        "reset": "Reset Crop",
        "remove": "Remove Crop",
        "done": "Done",
        "doneShortcut": "Confirm Crop (Enter)",
        "swapOrientation": "Toggle Orientation (Portrait ↔ Landscape)",
        "orientation": {
            "portrait": "Portrait",
            "landscape": "Landscape"
        },
        "aspect": {
            "original": "Original",
            "free": "Free",
            "custom": "Custom",
            "1_1": "1:1",
            "4_5": "4:5",
            "9_16": "9:16",
            "3_2": "3:2",
            "16_9": "16:9"
        },
        "customWidth": "Width",
        "customHeight": "Height",
        "swapDimensions": "Swap Orientation (Width ↔ Height)",
        "applyToAll": "Apply to all",
        "appliedToAll": "Crop applied to {count} photos.",
        "social": {
            "ig_post": "Instagram Post (1:1)",
            "ig_portrait": "Instagram Portrait (4:5 / 5:4)",
            "stories_reels": "Stories / Reels / TikTok (9:16)",
            "video_landscape": "YouTube / Video / FB (16:9)",
            "classic_photo": "Classic Photo (3:2)"
        }
    },
    "modal": {
        "about": {
            "title": "About",
            "desc": "WebPsize is a desktop tool for quick and easy photo optimization and export for the web and social media. Everything runs directly on your computer without uploading to the internet.",
            "featuresTitle": "Key Features",
            "features": [
                "Supports JPG, PNG, WebP, AVIF, TIFF, BMP, iPhone HEIC, and GIF",
                "Export to lightweight WebP, JPG for web, AVIF, and lossless PNG",
                "Image resizing, automatic sharpening, and optional watermarks",
                "100% privacy: photos are processed offline and never sent anywhere"
            ],
            "whatsNewTitle": "What's New in Version 1.4",
            "whatsNewList": [
                "Multi-Format Export: generate multiple output variants (WebP + JPG + AVIF + PNG) simultaneously in a single batch",
                "Independent compression and quality settings for each chosen format",
                "Consistent shared pipeline for crops, resizing, sharpening, and watermarks without re-decoding",
                "New \"Multi-selection\" preset (WebP + JPG + AVIF at once) and full export profile compatibility",
                "Detailed results summary with per-format breakdown of statistics, sizes, and error tracking",
                "Professional culling in Photo Browser (Pick / Reject flags, 4 color labels, bidirectional Adobe XMP sidecar sync)",
                "Target file size mode in KB with intelligent quality convergence",
                "First-run guide with language choice and quick app setup",
                "“Stop conversion” button – finished photos leave the queue, unconverted ones stay",
                "Reliable DNG loading (drones, phones) and full-resolution RAW conversion on Mac",
                "“Continue where you left off” option and switchable RAW display in the browser",
                "Automatic updates (1.4.5): a new version downloads in the background and installs on restart; can be turned off in Settings"
            ],
            "website": "Website",
            "mainWeb": "dakop.cz",
            "author": "Created with AI assistance by David Kopal",
            "coffee": "Buy me a coffee",
            "support": "If you like the app, thanks for support! ☕",
            "copyright": "Copyright © 2026 David Kopal (dakop.cz)",
            "securityNotice": "WebPsize processes your photos 100% offline on your device. It only goes online for the optional update check, which you can turn off in Settings › General. Original photos and disk files remain completely safe and untouched."
        },
        "help": {
            "title": "Help",
            "subtitle": "Practical guide to WebPsize features and workflow",
            "howToUse": "How to use WebPsize",
            "chapters": {
                "start": {
                    "title": "1. Getting Started",
                    "subtitle": "Adding photos, supported formats, and workspace overview",
                    "items": [
                        {
                            "title": "Adding photos and folders",
                            "text": "Simply drag and drop photos or entire folders anywhere into the app window, or use the Add Files button (or Cmd/Ctrl + O). Subfolders are scanned recursively without duplicate files."
                        },
                        {
                            "title": "Supported formats",
                            "text": "WebPsize supports reading JPG, JPEG, PNG, WebP, AVIF, TIFF, BMP, mobile HEIC/HEIF, GIF, and camera RAW files (NEF, CR2, CR3, ARW, DNG and more). System hidden files (.DS_Store, Thumbs.db) are ignored automatically."
                        },
                        {
                            "title": "Three main workspaces",
                            "text": "The app offers three equal workspaces: Quick Conversion (batch optimization and export), Photo Browser (folder navigation, rating, and selection), and Settings (global preferences for theme, language, and export rules). In-progress work is never lost when switching between workspaces."
                        }
                    ]
                },
                "fast": {
                    "title": "2. Quick Conversion",
                    "subtitle": "Presets, dimensions, sharpening, watermark, and batch export",
                    "items": [
                        {
                            "title": "Export presets",
                            "text": "Choose from ready presets (Web, JPG for Web, AVIF, and Multi-selection for exporting several formats at once) or configure custom parameters. Set target format and compression level for optimal balance between visual quality and file size."
                        },
                        {
                            "title": "Resizing & sharpening",
                            "text": "Set max long edge constraint (high-quality Lanczos3 resampling). Enable adaptive post-resize sharpening to restore crisp details."
                        },
                        {
                            "title": "Adding watermarks",
                            "text": "Insert a custom text signature or graphic logo (PNG, SVG, or JPG) with control over size, opacity, and one of 9 positions (corners, edge centers, center). Changes show up in the preview immediately."
                        },
                        {
                            "title": "Live preview & comparison",
                            "text": "View exact compression simulation and estimated output file size. Hold down the mouse button to compare side-by-side with the original anytime."
                        },
                        {
                            "title": "Batch processing & folder structure",
                            "text": "Before starting export (Cmd/Ctrl + Enter), review the parameter summary dialog. Processing runs in parallel across multiple CPU cores. Exports are organized neatly beside source folders or in a target directory."
                        },
                        {
                            "title": "Target file size in KB and compression limit",
                            "text": "In Target File Size mode, the application automatically finds the highest quality to match your target size. If you set an extremely low target (e.g. 1–10 KB) and receive a warning that the limit cannot be met even at 1% quality, the photo has reached its physical data floor for that resolution. To reduce size further, enable 'Resize Resolution' and downscale the photo dimensions."
                        }
                    ]
                },
                "browser": {
                    "title": "3. Photo Browser",
                    "subtitle": "Folder navigation, grid and filmstrip, rating, and export selection",
                    "items": [
                        {
                            "title": "Direct disk browsing",
                            "text": "Open any folder on your computer. WebPsize creates instant previews and lets you navigate subfolders without slow library imports."
                        },
                        {
                            "title": "Grid & Filmstrip views",
                            "text": "Switch between a high-density thumbnail grid (G key) with fluid size slider and filmstrip mode (E key) featuring a large live preview and horizontal strip."
                        },
                        {
                            "title": "Enlarged Lightbox & EXIF",
                            "text": "Press F (or Cmd/Ctrl + F) to open an enlarged preview; Enter in the grid opens the photo in Filmstrip view. Press I to toggle the metadata side panel displaying shutter speed, aperture, ISO, lens, and camera details."
                        },
                        {
                            "title": "Rating & photo selection",
                            "text": "Rate photos using number keys 1–5 (0 clears the rating). Press Space to select a photo for export – only photos selected this way are sent to Quick Conversion. Flags help you sort: P = Pick, X = Reject, U = unflag; keys 6–9 add a color label."
                        },
                        {
                            "title": "Transfer to Quick Conversion",
                            "text": "When done picking top photos, click \"Transfer to Quick Conversion\". Selected images immediately appear in the queue ready for batch optimization."
                        }
                    ]
                },
                "ratings": {
                    "title": "4. Ratings and Metadata",
                    "subtitle": "Internal database, XMP ratings, and original file protection",
                    "items": [
                        {
                            "title": "Local internal database",
                            "text": "All ratings assigned in WebPsize (0–5 ★) are stored safely in an internal application database in your user profile. Original disk files are never modified."
                        },
                        {
                            "title": "Passive XMP reading",
                            "text": "When browsing a folder for the first time, WebPsize can passively read existing star ratings from photo XMP metadata (e.g. from camera or Lightroom). This can be toggled off in Settings."
                        },
                        {
                            "title": "Internal rating priority",
                            "text": "Once a photo is rated inside WebPsize, this rating takes precedence and is protected against unintentional overwrites by external changes."
                        },
                        {
                            "title": "Optional saving to companion .xmp files",
                            "text": "In Settings, you can optionally enable saving ratings into companion .xmp files beside your photos. This makes your star ratings immediately accessible in Adobe Lightroom Classic and other editors without touching your original RAW or JPG files."
                        }
                    ]
                },
                "exportSafety": {
                    "title": "5. Export and Safety",
                    "subtitle": "Collision rules, destination folders, and Upscaling Guard",
                    "items": [
                        {
                            "title": "Filename collisions",
                            "text": "In Settings, define what happens if a file with the same name already exists in destination: safely rename with an index (_1), skip, or overwrite."
                        },
                        {
                            "title": "Destination folder organization",
                            "text": "When converting images from multiple folders, output is saved next to each source folder by default. If you choose a custom destination folder, a separate subfolder is created there for each source folder, so photos never get mixed up."
                        },
                        {
                            "title": "Upscaling Guard",
                            "text": "A safety check that warns you before starting conversion if any images in the queue are smaller than target resolution, You can exclude them from the export or convert them at their original resolution without enlarging."
                        },
                        {
                            "title": "Strict non-destructive design",
                            "text": "WebPsize is built around absolute data safety. The app never deletes, overwrites, or modifies your original source photos – not even with the \"Overwrite\" option (the output gets a different name instead). It writes to .xmp sidecar files only if you explicitly enable it in Settings."
                        }
                    ]
                },
                "faq": {
                    "title": "6. Frequently Asked Questions (FAQ)",
                    "subtitle": "Answers to common questions and optimization troubleshooting",
                    "items": [
                        {
                            "title": "What does 'Target limit cannot be met even at maximum compression' mean?",
                            "text": "Every photo has a physical data floor at its given pixel resolution. Even at the lowest quality setting (1% quality = maximum compression), encoding the image data requires a minimum amount of bytes (e.g. 19 KB). If you set a target size below this floor (e.g. 1–10 KB), the compressor cannot shrink the file further without resizing. Solution: In the 'Resize Resolution' section, enable resizing (e.g. set the longest edge to 1000–1200 px). Reducing the pixel count allows the image to easily meet even the strictest KB targets."
                        },
                        {
                            "title": "Why does a file exported at 100% quality become 2x-3x larger than the original?",
                            "text": "In lossy compression algorithms, 100% does not mean 'optimally compressed', but rather 'compression almost disabled'. The file size curve increases exponentially: between 80% and 90% the size increase is gentle, but between 90% and 100% the size explodes because the encoder attempts to preserve high-frequency camera noise and existing compression artifacts. Quality 100% is never used for web publishing; 75–82% provides the ideal sweet spot where the eye perceives no loss but saves 60–80% in size."
                        },
                        {
                            "title": "Why is the resulting WebP file sometimes larger than the original JPEG?",
                            "text": "If you import an already heavily compressed JPEG (e.g. from social media) and export it to WebP at high quality (e.g. 95%), the encoder will faithfully encode all existing compression artifacts, increasing file size. To reduce size, lower the quality (e.g. 75–80%) or use Target File Size mode."
                        },
                        {
                            "title": "How does Target File Size mode work?",
                            "text": "The app uses an adaptive binary search to find the highest possible quality setting (1–100%) that keeps the output file just under your specified KB limit."
                        },
                        {
                            "title": "Why is an 'Export WebPsize' subfolder created?",
                            "text": "For strict protection of your originals. WebPsize saves standalone files into a dedicated subfolder so they never get mixed with original source photos. You can change the destination folder and the subfolder option in Quick Conversion under \"Export Target Folder\"."
                        },
                        {
                            "title": "How does WebPsize work with XMP sidecars, ratings, and flags (Pick / Reject)?",
                            "text": "When 'Save ratings, flags & labels to XMP sidecar files (.xmp)' is enabled in Settings → Photo Browser & Data, star ratings (1–5 ★), color labels, and selection flags (Pick / Reject) are saved to standard Adobe XMP sidecars (.xmp), fully compatible with Lightroom, Capture One, and Bridge. Resetting the rating to 0 stars writes 0 to XMP; the flag and color label are kept. XMP files are never automatically deleted – they take only 1–2 KB and keeping them protects against accidental loss of RAW development adjustments from external editors."
                        },
                        {
                            "title": "Why does a drone DNG (e.g. DJI) show at a lower resolution in the Photo Browser?",
                            "text": "For speed, the Photo Browser shows the JPEG preview stored inside the RAW file. Cameras (Nikon, Sony, Canon) store a full-resolution preview there (24–45 MP), while drones (especially DJI) store only a small preview for the controller screen, typically 960 × 720 px. Quick Conversion, however, develops such files at full resolution for both the preview and the export: on a Mac with the system RAW engine, on Windows with the Raw Image Extension (preinstalled on Windows 11, free in the Microsoft Store for Windows 10). If the extension is missing on Windows, only the small embedded preview is exported."
                        },
                        {
                            "title": "How does pasting images and paths from the clipboard work (Cmd+V / Ctrl+V)?",
                            "text": "In Quick Conversion, you can paste a screenshot or image from the clipboard by pressing Cmd+V (macOS) or Ctrl+V (Windows). In Photo Browser, click into the address bar at the top and use the same shortcut to paste a copied folder path – the folder opens right away."
                        },
                        {
                            "title": "What is the Thumbnail Cache and how does it keep the app smooth?",
                            "text": "WebPsize automatically generates lightweight WebP thumbnails (a few KB each) into a cache directory for each file. This saves gigabytes of RAM and keeps the application silky smooth even with hundreds of 24MP photos. In Settings → Photo Browser & Data, you can view disk usage, open the cache directory, clear it with one click, or enable automatic clearing when exiting the app."
                        },
                        {
                            "title": "How to resize panels and layouts (splitters)?",
                            "text": "You can resize the queue column width, preview height, folder tree width, and filmstrip height by smoothly dragging the divider bar. Double-clicking any divider bar resets it immediately to its default ideal size."
                        },
                        {
                            "title": "How to switch Quick Conversion layouts (stacked vs side-by-side)?",
                            "text": "In Quick Conversion, you can use the layout toggle button above the queue (top-right) to switch between horizontal layout (queue below preview) and 3-column vertical layout (full-height preview with queue on the right)."
                        }
                    ]
                }
            }
        },
        "shortcuts": {
            "title": "Keyboard Shortcuts & Controls",
            "note": "The Cmd key on macOS corresponds to Ctrl on Windows. The panel splitter can be dragged or double-clicked to reset.",
            "generalTitle": "General Keyboard Shortcuts",
            "fastTitle": "Quick Conversion",
            "browserTitle": "Photo Browser – Controls and Ratings",
            "addFiles": "Open files / folders",
            "start": "Start conversion (Summary dialog)",
            "selectAll": "Select all items in queue",
            "remove": "Remove selected from queue (with confirmation)",
            "multiSelect": "Multi-select individual photos",
            "rangeSelect": "Select continuous range of photos",
            "mouseZoom": "Smooth preview / crop zoom",
            "closeModal": "Close active window / dialog",
            "fullscreen": "Full screen / large preview",
            "keyClick": "Click",
            "keyWheel": "Wheel",
            "keySpace": "Space",
            "zoomIn": "Zoom in preview",
            "zoomOut": "Zoom out preview",
            "reset": "Reset preview",
            "rate1to5": "Star rating (★ 1 to 5)",
            "rate0": "Clear rating (0 ★)",
            "toggleSelect": "Select / deselect photo for export",
            "pick": "Flag photo as Pick",
            "reject": "Flag photo as Reject",
            "unpick": "Remove flag (Unflag)",
            "navArrows": "Previous / next photo",
            "gridArrows": "Move across rows in grid",
            "lightbox": "Enlarged preview (Lightbox)",
            "viewGrid": "Switch to Grid view",
            "viewFilmstrip": "Switch to Filmstrip view",
            "toggleExif": "Toggle EXIF metadata panel",
            "openFolder": "Open folder",
            "paste": "Paste image from clipboard",
            "cropToggle": "Open / close crop editor",
            "cropConfirm": "Confirm crop (in crop editor)",
            "colorLabels": "Color label: red, yellow, green, blue",
            "browserSelectAll": "Select all / deselect all",
            "browserRange": "Select a range of photos",
            "openFilmstrip": "Open photo in Filmstrip view (from grid)",
            "toggleTree": "Toggle folder tree",
            "gridSize": "Larger / smaller / default grid thumbnails"
        },
        "summary": {
            "title": "Start Conversion?",
            "fileCount": "File Count",
            "images": "images",
            "image1": "image",
            "imagesFew": "images",
            "outputFiles": "output files",
            "outputFiles1": "output file",
            "outputFiles24": "output files",
            "multiFormatTag": "Multi-format ({count} formats)",
            "outputSettings": "Output Settings",
            "resolution": "Resolution",
            "originalSize": "Original Size",
            "sharpening": "Sharpening after resize",
            "sharpeningOn": "Enabled · strength {strength}",
            "watermark": "Watermark",
            "textSign": "Text Signature",
            "logo": "Logo",
            "logoMissing": "No logo selected – no watermark will be added to the photos.",
            "off": "Off",
            "estSizePerFile": "Estimate per file · based on active photo",
            "estSizePerFileMulti": "Estimate per file · preview ({format})",
            "estSizeTotal": "Estimated Total Size",
            "estSizeTotalMulti": "Estimated Total Size ({count} files)",
            "estSizeNote": "Actual size varies per image content.",
            "estSizeNoteMulti": "Estimate based on {format} preview across all {count} output files.",
            "outputMode": "Output Folder",
            "outputSmartMultiBeside": "Beside original folders ({count} folders) as [Name] - WebPsize",
            "outputSmartMultiCustom": "Into target folder ({count} folders) as [Name] - WebPsize",
            "outputSmartMultiCustomDirect": "Directly into target folder ({count} folders)",
            "outputBesideOriginal": "Beside original files / Export WebPsize",
            "outputBesideOriginalFolder": "Beside original folder as [Name] - WebPsize",
            "outputDirect": "Directly into selected folder",
            "targetSize": "target {{size}} KB",
            "folderNamePlaceholder": "[Name]",
            "openFolderYes": "Upon completion: folder will open automatically",
            "openFolderNo": "Upon completion: folder will not open"
        },
        "folderImport": {
            "title": "Folder Import",
            "subtitle": "Overview of loaded content",
            "subfolderLabel": "Folder structure",
            "unsupportedTitle": "Unsupported / skipped files ({count}):",
            "unsupportedReason": "Unsupported format",
            "confirm": "Got it"
        },
        "exportStats": {
            "title": "Export Complete",
            "titleCancelled": "Conversion stopped",
            "notStarted1": "{{count}} photo was not converted and stays in the queue.",
            "notStarted24": "{{count}} photos were not converted and stay in the queue.",
            "notStarted": "{{count}} photos were not converted and stay in the queue.",
            "photos": "photos",
            "photo1": "photo",
            "photos24": "photos",
            "outputFiles": "output files",
            "baselineMultiHint": "original counted once per output file",
            "outputsDone1": "{{count}} output done",
            "outputsDone24": "{{count}} outputs done",
            "outputsDone": "{{count}} outputs done",
            "outputFilesN1": "{{count}} output file",
            "outputFilesN24": "{{count}} output files",
            "outputFilesN": "{{count}} output files",
            "targetAllMetOne": "the output is within {{size}} KB.",
            "targetAllMet": "all {{count}} outputs are within {{size}} KB.",
            "targetUnmet1": "{{count}} output exceeded the {{size}} KB target",
            "targetUnmet24": "{{count}} outputs exceeded the {{size}} KB target",
            "targetUnmet": "{{count}} outputs exceeded the {{size}} KB target",
            "formatsBreakdown": "Format breakdown:",
            "successShort": "files",
            "inQueue": "in queue",
            "successCount": "successful",
            "skippedCount": "skipped",
            "errorCount": "error",
            "errorsCount": "errors",
            "errorsCount24": "errors",
            "failedPhotos1": "{{count}} photo failed",
            "failedPhotos24": "{{count}} photos failed",
            "failedPhotos": "{{count}} photos failed",
            "failedOutputs1": "{{count}} output",
            "failedOutputs24": "{{count}} outputs",
            "failedOutputs": "{{count}} outputs",
            "errors24": "errors",
            "originalSize": "Original size",
            "outputSize": "Result size",
            "sizeFlow": "Original → Result size",
            "savedSize": "Saved",
            "savings": "Savings",
            "sizeIncreased": "Size increased by {{percent}}%",
            "sizeIncreaseLabel": "Size increase",
            "processingTime": "Processing time",
            "openFolder": "Open export folder",
            "openAllFolders": "Open all folders ({{count}})",
            "openSpecificFolder": "Or open a specific folder:",
            "openFolderBtn": "Open",
            "failedFilesTitle": "Failed to convert:",
            "autoOpened": "Folders were opened automatically",
            "autoOpenedSingular": "Folder was opened automatically",
            "autoOpenedBadge": "Folders were opened automatically",
            "autoOpenedBadgeSingular": "Folder was opened automatically",
            "close": "Close"
        },
        "upscale": {
            "title": "Lower Resolution Warning",
            "subtitle": "{{count}} files have smaller dimensions than target size",
            "desc": "The app prevents artificial enlarging (upscaling) to avoid blurriness and quality degradation. These files will be converted at their original maximum resolution without enlargement.",
            "warning": "Some files have smaller dimensions than target size. To maintain maximum quality, they will not be artificially enlarged (upscaled).",
            "affectedFiles": "Affected files:",
            "continue": "Proceed with Export",
            "proceed": "Proceed with Export",
            "exclude": "Exclude from Export ({{count}})",
            "cancel": "Cancel"
        },
        "deleteConfirm": {
            "title": "Remove photo from queue",
            "titleMultiple": "Remove selected from queue",
            "questionSingle": "Are you sure you want to remove this photo from the queue?",
            "questionMultiple": "Are you sure you want to remove {count} selected photos from the queue?",
            "countBadge": "Total selected for removal: {count} photos",
            "safeNote": "The original file on your disk remains untouched, it will only be removed from the queue.",
            "confirmBtn": "Remove from Queue",
            "cancelBtn": "Cancel"
        }
    },
    "updateModal": {
        "availableTitle": "WebPsize {{version}} is available",
        "availableDesc": "You have version {{current}}. Do you want to download and install the new version? Your settings, profiles and ratings stay as they are.",
        "whatsNew": "What's new",
        "updateNow": "Download and install",
        "decline": "Decline",
        "openWeb": "Download from website",
        "later": "Later",
        "skip": "Skip this version",
        "hide": "Hide (keeps downloading)",
        "downloading": "Downloading update…",
        "preparing": "Verifying and preparing installation…",
        "readyTitle": "WebPsize {{version}} is ready to install",
        "readyDesc": "The download finished and the file checksum matches.",
        "readyHint": "The app will close, install the new version and start again. If you choose “Later”, the new version installs when you quit the app.",
        "restart": "Restart to install",
        "installLater": "Later",
        "installing": "Installing…",
        "installingDesc": "The app will close in a moment and the new version will start.",
        "failedTitle": "Update failed",
        "failedDesc": "The new version could not be downloaded or verified. Nothing has changed. Try again, or download it from the website.",
        "retry": "Try again",
        "updatedTitle": "WebPsize has been updated to {{version}}",
        "updatedDesc": "Everything went fine. Your settings, profiles and ratings were kept.",
        "ok": "Got it",
        "close": "Close",
        "manual": {
            "portable": "The portable version cannot update itself. Please download it again from the website.",
            "not-installed": "This copy was not installed with the installer, so please update it by downloading from the website.",
            "readonly-location": "The app is running straight from the disk image or a temporary location. Move it to the Applications folder and it will update itself.",
            "no-permission": "The app folder is not writable, so please download the new version from the website.",
            "no-file": "Automatic installation is not ready for this version yet. Please download it from the website.",
            "other": "Please download the new version from the website."
        }
    },
    "footer": {
        "about": "About",
        "aboutApp": "About WebPsize",
        "donate": "Donate",
        "updateAvailable": "New version {{version}}",
        "updateDownload": "Download",
        "updateDismiss": "Hide this notice for this version",
        "updateInstall": "Update",
        "updateDownloading": "Downloading {{version}} · {{percent}} %",
        "updateReady": "Version {{version}} is ready",
        "updateRestart": "Restart to install",
        "updateReadyHint": "The new version will also install on its own when you quit the app.",
        "updateInstalling": "Installing update…",
        "updateFailed": "Update failed",
        "updateDownloadManually": "Download from website",
        "created": "Created with AI assistance by"
    },
    "modes": {
        "fast": "Quick Conversion",
        "browser": "Photo Browser",
        "settings": "Settings",
        "fastDesc": "Batch optimization and export",
        "browserDesc": "Browse, rate and select photos",
        "settingsDesc": "Global preferences, export rules and help"
    },
    "settingsView": {
        "title": "Application Settings",
        "subtitle": "Global preferences, export rules and system behavior",
        "savedBadge": "Saved",
        "nav": {
            "general": "General & Appearance",
            "generalDesc": "Language, theme and notifications",
            "export": "Export & Rules",
            "exportDesc": "Name collisions and post-export actions",
            "browser": "Photo Browser & Data",
            "browserDesc": "XMP metadata, database and reset",
            "about": "About",
            "aboutDesc": "Version, shortcuts and help guide"
        },
        "general": {
            "title": "General & Appearance",
            "languageTitle": "Application Language",
            "languageDesc": "Choose user interface language.",
            "themeTitle": "Color Theme",
            "themeDesc": "Adapt application appearance to system settings or pick a fixed theme.",
            "themeSystem": "System",
            "themeLight": "Light",
            "themeDark": "Dark",
            "startupTitle": "Startup Mode",
            "startupDesc": "Choose which workspace opens when WebPsize starts.",
            "restoreSessionTitle": "Continue where you left off",
            "restoreSessionDesc": "When WebPsize starts, the Photo Browser reopens the folder you had open last. Only the folder path is stored in the app settings; your photos are never copied anywhere. When turned off, the browser always starts empty and the stored path is forgotten immediately. Thumbnail size and open panels are always remembered.",
            "startupFast": "Quick Conversion (Batch processing)",
            "startupBrowser": "Photo Browser (Viewer and rating)",
            "notificationsTitle": "System Notifications",
            "notificationsDesc": "Show OS notifications after batch export completes.",
            "updatesTitle": "Check for new versions",
            "updatesDesc": "After startup, the app checks webpsize.eu once for a newer version and, if there is one, shows a window with what is new. No photos, paths or personal data are sent. When turned off, the app never goes online on its own.",
            "autoUpdateTitle": "Download new versions automatically, without asking",
            "autoUpdateDesc": "Off (recommended): when a new version is out, the app asks whether you want to download it. On: it downloads in the background and then only asks to restart. The download is always verified with a SHA-512 checksum, and your settings, profiles and ratings are kept. The portable Windows version and a copy run straight from the DMG are updated manually from the website.",
            "updatesCheckNow": "Check now",
            "updatesChecking": "Checking…",
            "updatesUpToDate": "You have the latest version ({{version}}).",
            "updatesNewer": "New version {{version}} is available.",
            "updatesFailed": "The check failed. Please check your internet connection.",
            "onboardingTitle": "Show Welcome Guide on Next Startup",
            "onboardingDesc": "The feature walkthrough guide will be shown upon next application launch. Will not interrupt your current work.",
            "onboardingScheduled": "Scheduled for next launch"
        },
        "export": {
            "title": "Export & Rules",
            "collisionTitle": "Filename Collision Behavior",
            "collisionDesc": "Determines what happens if a file with the same name already exists in destination.",
            "collisionRename": "Rename (_1)",
            "collisionSkip": "Skip",
            "collisionOverwrite": "Overwrite",
            "openFolderTitle": "Open Destination Folder After Export",
            "openFolderDesc": "Automatically open export folder in Finder / Explorer when finished (applies to single folder exports).",
            "clearQueueTitle": "Clear Queue When Done",
            "clearQueueDesc": "Automatically empty the Quick Conversion file queue after successful batch conversion.",
            "upscaleTitle": "Upscaling Guard – Small Image Warning",
            "upscaleDesc": "Show safety warning dialog before export if images are smaller than target resolution.",
            "active": "Active",
            "sharpeningStrength": "Sharpening {{strength}}%"
        },
        "browser": {
            "title": "Photo Browser & Data",
            "xmpTitle": "Read Rating, Flags & Color Labels from XMP Metadata",
            "xmpDesc": "Passively read existing star ratings, Pick/Reject flags, and color labels from photo metadata and companion XMP files created by other programs. Never writes to original photo files.",
            "writeXmpTitle": "Save ratings, flags & labels to XMP sidecar files (.xmp)",
            "writeXmpDesc": "When changing photo rating (1–5 ★), flags (Pick/Reject) or color labels, creates or updates a companion .xmp file beside the photo for compatibility with Lightroom and other photo editors. Original photos are never modified.",
            "showRawTitle": "Display Camera RAW Photos (.NEF, .CR2, .CR3, .ARW, .DNG...)",
            "showRawDesc": "Show RAW images from cameras, drones and phones when browsing folders. The preview is loaded quickly from the JPEG embedded in the RAW file; ratings, flags and XMP work just like with JPG. When turned off, RAW files are only hidden in the browser and stay untouched on disk.",
            "ratingsDbTitle": "Internal Ratings Database",
            "ratingsDbDesc": "Photo ratings, flags and color labels are stored safely in your application profile. Original files on disk remain 100% untouched.",
            "ratingsCountPrefix": "Stored ratings:",
            "ratingsCountUnit": "photos",
            "ratingsCountUnit1": "photo",
            "ratingsCountUnit24": "photos",
            "thumbCacheTitle": "Photo Thumbnail Cache",
            "thumbCacheDesc": "The app generates ultra-lightweight WebP thumbnails into a cache directory for lightning-fast browsing without overloading memory with full-size 24MP files.",
            "clearThumbOnQuit": "Automatically clear thumbnail cache when exiting the app",
            "openCacheFolder": "Open Folder",
            "clearCacheBtn": "Clear Cache",
            "thumbCount1": "{{count}} thumbnail",
            "thumbCount24": "{{count}} thumbnails",
            "thumbCount": "{{count}} thumbnails",
            "thumbCalculating": "Calculating size...",
            "cacheCleared": "Cleared!",
            "openCacheFolderTitle": "Open the thumbnail folder in your file manager",
            "resetTitle": "Restore Default Settings",
            "resetDesc": "Restore appearance, language and export rules to defaults. Your photo ratings, queue and disk files remain completely untouched.",
            "resetButton": "Restore Default Settings...",
            "loading": "Loading database status..."
        },
        "confirmReset": {
            "title": "Restore Default Settings?",
            "desc": "This action will selectively restore application preferences back to factory defaults.",
            "willResetTitle": "What will be restored to defaults:",
            "willResetList": [
                "Interface language (Czech)",
                "Color theme (System)",
                "Startup mode (Quick Conversion)",
                "Export rules (Collision: Rename, Auto-open: On)"
            ],
            "willKeepTitle": "What will remain 100% preserved:",
            "willKeepList": [
                "All photo ratings (internal database remains intact)",
                "Active file queue in Quick Conversion",
                "Last opened folder and selections in Photo Browser",
                "All original photos and exported files on your disk"
            ],
            "confirmBtn": "Restore Settings",
            "cancelBtn": "Cancel",
            "successToast": "Default settings were successfully restored."
        }
    },
    "browser": {
        "title": "Photo Browser",
        "errors": {
            "folderNotFound": "The specified folder does not exist or was not found.",
            "permissionDenied": "You do not have sufficient permissions to access this folder.",
            "notADirectory": "The specified path is not a directory.",
            "cannotOpen": "Failed to open folder."
        },
        "tree": {
            "title": "Folders",
            "openTooltip": "Show folder tree (Lightroom style)",
            "closeTooltip": "Hide folder tree",
            "favorites": "Favorites & Drives",
            "noSubfolders": "No subfolders",
            "loading": "Loading...",
            "localDiskC": "Local Disk (C:)",
            "refreshTooltip": "Refresh folder tree",
            "openDialogTooltip": "Choose another folder via dialog...",
            "searchPlaceholder": "Filter folders...",
            "splitterTooltip": "Drag to resize folder tree • Double-click to reset"
        },
        "goToFolderTooltip": "Go to folder (Enter)",
        "go": "Go",
        "selectFolder": "Select Folder",
        "changeFolder": "Change Folder",
        "upFolder": "Up One Level",
        "refresh": "Refresh",
        "noFolderSelected": "No folder selected",
        "selectFolderHint": "Choose a folder on disk to browse and rate photos.",
        "emptyFolder": "This folder contains no supported photos.",
        "loadingFolder": "Loading folder...",
        "folderCount": "{{count}} photos",
        "folderCountSingular": "1 photo",
        "subfolders": "Subfolders",
        "views": {
            "grid": "Grid",
            "filmstrip": "Filmstrip"
        },
        "gridSize": "Size",
        "rating": "Rating",
        "allRatings": "All ratings",
        "starsFilter": "★ {{count}}+",
        "starsExact": "★ {{count}}",
        "filterRatingExact": "Show only photos rated {{stars}} ★",
        "unrated": "Unrated",
        "ratePhoto": "Rate (0–5 stars)",
        "sort": {
            "label": "Sort by",
            "nameAsc": "Name (A → Z)",
            "nameDesc": "Name (Z → A)",
            "ratingDesc": "Rating (highest)",
            "ratingAsc": "Rating (lowest)",
            "flagDesc": "Flag (Pick first)",
            "colorDesc": "Color Label (Red → Blue)",
            "dateDesc": "Date (newest)",
            "dateAsc": "Date (oldest)",
            "sizeDesc": "Size (largest)",
            "sizeAsc": "Size (smallest)"
        },
        "selection": {
            "selectedCount": "Selected: {{count}} / {{total}} ({{size}})",
            "selectAll": "Select All",
            "deselectAll": "Deselect All",
            "invert": "Invert Selection",
            "selectByRating": "Select with ★ {{count}}+",
            "confirmSelection": "Transfer to Quick Conversion ({{count}})",
            "confirmEmpty": "Please select at least one photo first.",
            "selectionTransferred": "Transferred {{count}} photos to Quick Conversion queue.",
            "selectionAlreadyQueued": "The selected photos ({{count}}) are already in the queue – their crop was updated.",
            "selectionTransferredPartly": "Transferred {{count}} photos to Quick Conversion queue, {{existing}} were already queued."
        },
        "preview": {
            "dimensions": "Dimensions:",
            "fileSize": "File size:",
            "format": "Format:",
            "date": "Date modified:",
            "close": "Close (Esc)",
            "prev": "Previous (←)",
            "next": "Next (→)",
            "zoomIn": "Zoom in (+)",
            "zoomOut": "Zoom out (-)",
            "zoomFit": "Fit to screen",
            "zoom100": "100% original size",
            "toggleSelect": "Select / Deselect (Space)",
            "selectedBadge": "Selected",
            "selectAction": "Select (Space)",
            "cropActive": "Crop active",
            "cropRatio": "Crop ({{ratio}})",
            "cropAction": "Crop (C)",
            "cropTooltip": "Crop photo (C) • Esc to exit",
            "fullscreenTooltip": "Open large preview / full screen ({{shortcut}})",
            "fullscreenShortcut": "Full screen ({{shortcut}})",
            "exitFullscreenShortcut": "Exit full screen ({{shortcut}})",
            "loadingPreview": "Loading preview...",
            "loadingFullRes": "Loading high-resolution photo...",
            "cannotGenerate": "Cannot generate preview",
            "cannotLoad": "Cannot load",
            "shortcutsBar": "P Pick • X Reject • U Unflag • 6–9 Color • 0–5 Rating • Arrows ← → • Esc close",
            "clearRatingTooltip": "Clear rating (0)",
            "indexCounter": "({{current}} of {{total}})"
        },
        "exif": {
            "toggle": "EXIF",
            "title": "EXIF & Metadata",
            "copy": "Copy",
            "copied": "Copied",
            "camera": "Camera",
            "lens": "Lens",
            "triangle": "Exposure Triangle",
            "shutter": "Shutter",
            "aperture": "Aperture",
            "iso": "ISO",
            "focalLength": "Focal Length",
            "noExif": "This file contains no embedded EXIF metadata.",
            "openPanelTooltip": "Show photo EXIF metadata (I)",
            "closePanelTooltip": "Close EXIF panel (I)",
            "copyTooltip": "Copy metadata to clipboard",
            "showInFolderTooltip": "Show file in Finder / Explorer",
            "selectPrompt": "Select a photo to view EXIF metadata.",
            "reading": "Reading EXIF from disk...",
            "dimensions": "Dimensions",
            "fileSize": "File Size",
            "modified": "Modified",
            "captured": "Captured",
            "exposureMode": "Exposure Program",
            "meteringMode": "Metering Mode",
            "exposureBias": "Exposure Bias",
            "whiteBalance": "White Balance",
            "flash": "Flash",
            "flashFired": "Fired",
            "flashNotFired": "Did not fire",
            "colorSpace": "Color Space",
            "pathLabel": "Path:",
            "copyLines": {
                "file": "File:",
                "path": "Path:",
                "size": "Size:",
                "dimensions": "Dimensions:",
                "camera": "Camera:",
                "lens": "Lens:",
                "time": "Shutter:",
                "aperture": "Aperture:",
                "focal": "Focal Length:",
                "date": "Date Captured:"
            },
            "programs": {
                "1": "Manual (M)",
                "2": "Program AE (P)",
                "3": "Aperture Priority (A / Av)",
                "4": "Shutter Priority (S / Tv)",
                "5": "Creative Mode",
                "6": "Action / Sport",
                "7": "Portrait",
                "8": "Landscape"
            },
            "metering": {
                "1": "Average",
                "2": "Center-weighted Average",
                "3": "Spot",
                "4": "Multi-spot",
                "5": "Multi-segment / Pattern",
                "6": "Partial"
            },
            "wb": {
                "auto": "Auto (AWB)",
                "manual": "Manual"
            }
        },
        "filters": {
            "title": "Filtering",
            "flag": "Flag filter",
            "flagAll": "Flag: All",
            "flagPick": "Pick only",
            "flagUnflagged": "Unflagged",
            "flagReject": "Rejected",
            "color": "Color label filter",
            "colorAll": "Color: All",
            "colorNone": "No Color",
            "crop": "Crop",
            "cropAll": "Crop: All",
            "cropWith": "With Crop ✂",
            "cropWithout": "Without Crop",
            "orientation": "Orientation",
            "orientationAll": "Orientation: All",
            "orientationLandscape": "Landscape ↔",
            "orientationPortrait": "Portrait ↕",
            "orientationSquare": "Square ⏹",
            "format": "Format",
            "formatAll": "Format: All",
            "filteredCount": "Showing {{count}} of {{total}} photos",
            "clearFilters": "Clear Filters",
            "activeFiltersBadge": "Active Filters"
        },
        "folderPathHint": "Click to enter or paste folder path (Enter to load)",
        "pathInputPlaceholder": "Enter or paste folder path...",
        "gridSizeSlider": "Live grid size ({{size}}px) • Ctrl / ⌘ + mouse wheel",
        "formatOptionOther": "Other",
        "dividerTitle": "Drag to adjust filmstrip height • Double-click to reset",
        "noFilterMatch": "No photos match the selected filters.",
        "showAll": "Show all",
        "selectOtherFolder": "Choose another folder",
        "subfoldersMore": "+ {{count}} more",
        "subfoldersLess": "Less",
        "subfoldersShowMore": "Show {{count}} more subfolders",
        "subfoldersHideMore": "Hide extra subfolders",
        "counters": {
            "selected": "Selected: {{count}} / {{total}}",
            "filtered": "Filtered: {{count}} of {{total}} photos",
            "total": "Total: {{count}} photos",
            "totalSingular": "Total: 1 photo"
        },
        "toasts": {
            "xmpWriteFailed": "Could not write the rating to the .xmp file for “{{name}}” ({{error}}). The rating is still saved in the app; check that the folder is writable.",
            "folderOpened": "Folder opened: {{name}}",
            "selectAtLeastOne": "Please select at least one photo first.",
            "folderReadError": "Error reading folder"
        },
        "hud": {
            "ratingNone": "Unrated",
            "ratingNoneMultiple": "Unrated ({{count}} photos)",
            "ratingMultiple": "{{stars}} ({{count}} photos)",
            "flagExportMarked": "✓ Marked for export",
            "flagExportUnmarked": "Unmarked from export",
            "colorLabel": "● Label {{color}}",
            "colorLabelMultiple": "Label {{color}} ({{count}} photos)",
            "colorLabelRemoved": "Label removed",
            "colorLabelRemovedMultiple": "Label removed ({{count}} photos)",
            "flagCount": "{{flag}} ({{count}} photos)"
        },
        "cards": {
            "doubleClickHint": "Double-click for large preview",
            "checkboxTooltip": "Select for export • Ctrl / ⌘ + click to select • Shift + click for range",
            "colorLabel": "Color label: {{label}}",
            "crop": "Crop: {{ratio}}",
            "cropDefault": "Custom",
            "pickToggleTooltip": "Picked photo (Pick) – click to toggle",
            "rejectToggleTooltip": "Rejected photo (Reject) – click to toggle"
        }
    },
    "onboarding": {
        "step1": {
            "badge": "Welcome",
            "title": "Welcome to WebPsize",
            "desc": "Preparation, compression, and optimization of photos and images for web and social media. Photos are never sent to the cloud; the app processes them offline.",
            "points": [
                "Original files on disk remain untouched",
                "Offline processing, photos are never sent anywhere",
                "Compression reduces file size by up to 80%"
            ]
        },
        "step2": {
            "badge": "Quick Conversion",
            "title": "Batch Optimization and Export",
            "desc": "Drag & drop photos or entire folders to optimize hundreds of images for the web with a single click.",
            "points": [
                "Simultaneous multi-format export (WebP, AVIF, JPG, PNG) and target file size compression in KB",
                "Paste images directly from the clipboard with keyboard shortcuts (Cmd+V on Mac / Ctrl+V on Windows)",
                "Interactive preview with zoom loupe, before/after comparison, and estimated savings"
            ]
        },
        "step3": {
            "badge": "Photo Browser",
            "title": "Sorting, Star Rating, and Selection",
            "desc": "Blazing-fast browser for thousands of images with star ratings and metadata support.",
            "points": [
                "Instant star rating 1–5 ★ using number keys 1 to 5 (0 = unrate)",
                "Passive reading and optional saving of ratings into sidecar .xmp files",
                "Select photos with Spacebar and send them to Quick Conversion with one click"
            ]
        },
        "language": {
            "badge": "Language",
            "title": "Choose your language · Vyberte jazyk",
            "desc": "You can change the language at any time in Settings."
        },
        "setup": {
            "badge": "Setup",
            "title": "Make WebPsize yours",
            "desc": "Choose how the app should work. Everything is saved right away and you can change it later in Settings.",
            "theme": "Appearance",
            "startMode": "Open on startup",
            "layout": "Quick Conversion layout",
            "showRaw": "Show RAW photos in the browser",
            "showRawHint": "NEF, CR2, CR3, ARW, DNG and other raw files from cameras, drones and phones",
            "restore": "Continue where you left off",
            "restoreHint": "The browser reopens the folder you had open last",
            "writeXmp": "Save ratings to .xmp files",
            "writeXmpHint": "For Lightroom and other programs. Small .xmp files are created next to your photos; the photos themselves are not changed."
        },
        "actions": {
            "start": "Get started",
            "skipToSetup": "Skip to setup",
            "dontShowAgain": "Don't show again",
            "skip": "Skip",
            "back": "Back",
            "next": "Next",
            "done": "Got it",
            "startFast": "Quick Conversion",
            "startBrowser": "Photo Browser",
            "close": "Close (Esc)"
        },
        "layoutChoice": {
            "title": "Default Fast Mode layout:",
            "sideBySide": "Side by side (3 columns)",
            "sideBySideDesc": "Full-height preview, queue on right. Ideal for portraits and widescreen monitors.",
            "stacked": "Stacked (classic)",
            "stackedDesc": "Preview on top with adjustable height, file queue below."
        }
    },
    "profiles": {
        "title": "Custom Export Profiles",
        "subtitle": "Save your preferred combination of settings and apply it with a single click.",
        "createTitle": "Save as Export Profile",
        "editTitle": "Edit Export Profile",
        "nameLabel": "Profile Name",
        "namePlaceholder": "e.g. E-shop Products 1200px",
        "enableSocialTemplate": "Adapt for Social Media (Canvas Crop)",
        "enableSocialTemplateDesc": "Optional: sets fixed canvas ratio and resolution for Instagram or Facebook",
        "settingsSummary": "Settings that will be saved:",
        "saveAsNew": "Save as Profile…",
        "saveChanges": "Save Changes",
        "selected": "Active profile",
        "unsavedChanges": "Unsaved changes",
        "savedBadge": "Saved",
        "revert": "Revert",
        "revertTooltip": "Revert settings back to the saved profile values",
        "unsavedModalTitle": "Unsaved Profile Changes",
        "unsavedModalDesc": "You have unsaved changes in profile \"{{name}}\".",
        "unsavedModalHelp": "Would you like to save changes to this profile before switching, or discard them?",
        "changedSettings": "Changed settings",
        "discardChanges": "Discard Changes",
        "saveAndContinue": "Save and Continue",
        "duplicate": "Duplicate Profile",
        "copyName": "{{name}} (copy)",
        "duplicateTitle": "Cannot create duplicate profile",
        "duplicateDesc": "The settings you are attempting to save are 100% identical to the existing profile \"{{name}}\".",
        "duplicateHelp": "Creating duplicate profiles with identical parameters is not permitted. You can use the existing profile or modify some of the settings (format, dimensions, quality, sharpening, or watermark).",
        "storageLabel": "Profile storage",
        "storageHint": "application user data",
        "delete": "Delete Profile",
        "deleteConfirm": "Are you sure you want to delete profile \"{{name}}\"?",
        "deleteDesc": "This profile will be permanently removed from your saved profiles.",
        "empty": "No custom profiles created yet.",
        "apply": "Apply Profile",
        "applied": "Selected",
        "import": "Import",
        "export": "Export",
        "importTooltip": "Import profiles from a backup JSON file",
        "exportTooltip": "Export all profiles to a backup JSON file",
        "importSuccess": "Successfully imported {{count}} profiles.",
        "importEmpty": "No profiles found to import.",
        "importAllSkipped": "All profiles ({{skipped}}) already exist in the application.",
        "exportSuccess": "Profiles exported successfully.",
        "exportEmpty": "No profiles to export.",
        "exportError": "Export error: {{message}}",
        "savedToast": "Profile \"{{name}}\" saved successfully.",
        "createdToast": "Profile \"{{name}}\" created successfully.",
        "updatedToast": "Changes saved to profile \"{{name}}\".",
        "appliedToast": "Profile \"{{name}}\" applied.",
        "deletedToast": "Profile deleted.",
        "errors": {
            "nameRequired": "Please enter a profile name.",
            "nameExists": "A profile named \"{{name}}\" already exists. Please choose a different name."
        },
        "targetBadge": "target {{size}} KB"
    },
    "crops": {
        "copy": "Copy Crop",
        "copied": "Crop copied to clipboard",
        "copyNone": "The selected photo does not have a crop to copy.",
        "paste": "Paste Crop to Selected",
        "pasteNone": "No crop copied in clipboard.",
        "pasteConfirmTitle": "Overwrite Existing Crops?",
        "pasteConfirmDesc": "{{count}} of the selected photos already have a crop configured. Overwrite with the copied crop?",
        "pasteConfirmBtn": "Overwrite Crops",
        "batchSuccess": "Crop successfully applied to {{count}} photos.",
        "batchNoneSelected": "Please select at least one photo first."
    },
    "flags": {
        "title": "Culling Flag",
        "pick": "Pick [P]",
        "unflag": "Unflagged [U]",
        "reject": "Reject [X]",
        "pickShort": "Pick",
        "rejectShort": "Reject",
        "unflagShort": "Unflagged",
        "batchPick": "Mark selected as Pick [P]",
        "batchReject": "Mark selected as Reject [X]",
        "badgePick": "Pick (flagged)",
        "badgeReject": "Rejected"
    },
    "colorLabels": {
        "title": "Color Label",
        "red": "Red [6]",
        "yellow": "Yellow [7]",
        "green": "Green [8]",
        "blue": "Blue [9]",
        "none": "No Label",
        "redName": "Red",
        "yellowName": "Yellow",
        "greenName": "Green",
        "blueName": "Blue",
        "batchTooltip": "Set color label for selected ({{count}})"
    },
    "filters": {
        "flag": "Flag filter",
        "flagAll": "Flag: All",
        "flagPick": "Pick only",
        "flagUnflagged": "Unflagged",
        "flagReject": "Rejected",
        "color": "Color label filter",
        "colorAll": "Color: All",
        "colorNone": "No Color"
    },
    "fileList": {
        "skipped": "skipped",
        "targetMet": "Target met (quality {{quality}}%)",
        "limitExceeded": "Limit exceeded: {{newSize}} KB > {{targetSize}} KB",
        "targetBadge": "target",
        "limitBadge": "limit",
        "contextMenu": {
            "showInFinder": "Show in Finder",
            "showInExplorer": "Show in Explorer",
            "removeFromQueue": "Remove from Queue"
        }
    }
};
