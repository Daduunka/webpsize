export default {
    "common": {
        "cancel": "Zrušit",
        "empty": "(prázdný)",
        "confirm": "Potvrdit",
        "close": "Zavřít",
        "save": "Uložit",
        "enabled": "Zapnuto",
        "disabled": "Vypnuto",
        "yes": "Ano",
        "no": "Ne",
        "clear": "Vymazat",
        "delete": "Smazat",
        "understood": "Rozumím",
        "paste": "Vložit",
        "lossless": "Bezeztrátově"
    },
    "app": {
        "title": "WebPsize",
        "version": "v1.4.5",
        "description": "Ušetřete místo, ne kvalitu.",
        "dragDrop": {
            "title": "Přetáhněte obrázky nebo složky",
            "subtitle": "Podporované formáty:",
            "formats": "JPG, PNG, WebP, AVIF • HEIC, TIFF, BMP, GIF",
            "hint": "Aplikace automaticky prohledá obsah složek",
            "or": "nebo",
            "browse": "Vybrat soubory",
            "browseFolder": "+ Složka",
            "pasteClipboard": "Vložit ze schránky",
            "pasteShortcutHint": "Vložit snímek nebo obrázek ze schránky (⌘V / Ctrl+V)",
            "scanning": "Prohledávám složky..."
        },
        "actions": {
            "stopConversion": "Zastavit převod",
            "stoppingConversion": "Zastavuji – dokončuji rozpracované fotky…",
            "start": "Spustit konverzi",
            "converting": "Pracuji...",
            "selectOutput": "Vybrat cílovou složku",
            "openOutput": "Otevřít složku po dokončení",
            "clearQueue": "Vyčistit frontu po dokončení",
            "cancel": "Zrušit",
            "confirm": "Spustit",
            "addFiles": "Přidat soubory",
            "remove": "Odstranit",
            "close": "Zavřít",
            "formatsPerPhotoOne": "1 formát / foto",
            "formatsPerPhotoFew": "{{count}} formáty / foto",
            "formatsPerPhotoMany": "{{count}} formátů / foto"
        },
        "status": {
            "pending": "Čeká",
            "converting": "Převádím...",
            "done": "Hotovo",
            "error": "Chyba",
            "skipped": "Přeskočeno"
        },
        "notifications": {
            "conversionStopped": "Převod zastaven. Převedeno: {{done}}, ve frontě zůstává: {{left}}.",
            "conversionComplete": "Konverze dokončena",
            "filesSaved": "souborů uloženo.",
            "filesFound": "Nalezeno {{count}} podporovaných obrázků.",
            "filesFound1": "Načten 1 podporovaný obrázek.",
            "filesFoundFew": "Načteny {{count}} podporované obrázky.",
            "filesFoundMany": "Načteno {{count}} podporovaných obrázků.",
            "formatsLabel": "Formáty",
            "containsSubfolder": "Obsahuje podsložku: {{name}}",
            "containsSubfoldersFew": "Obsahuje {{count}} podsložky: {{names}}",
            "containsSubfoldersMany": "Obsahuje {{count}} podsložek: {{names}}",
            "skippedUnsupported1": "Přeskočen 1 nepodporovaný soubor ({{types}})",
            "skippedUnsupportedFew": "Přeskočeny {{count}} nepodporované soubory ({{types}})",
            "skippedUnsupportedMany": "Přeskočeno {{count}} nepodporovaných souborů ({{types}})",
            "noImagesInFolder": "Ve složce nebyly nalezeny podporované obrázky.",
            "electronNotFound": "Prostředí Electron nenalezeno",
            "unsupportedTitle": "Nepodporovaný formát",
            "unsupportedBody": "Následující soubory nelze zpracovat",
            "andMore": "a {{count}} dalších",
            "duplicatesSkipped": "Přeskočeno {{count}} duplicitních souborů již přítomných ve frontě",
            "transferredWithDuplicates": "Do fronty převedeno fotografií: {{count}} (přeskočené duplicity: {{duplicateCount}}).",
            "clipboardPasted": "📸 Snímek vložen ze schránky ({{dims}} px) • Ořez připraven",
            "clipboardEmpty": "Ve schránce ani na ploše nebyl nalezen žádný nový snímek ani obrázek.",
            "desktopScreenshotPasted": "📸 Snímek z plochy vložen • Ořez připraven",
            "filePastedToQueue": "Soubor vložen do fronty: {{name}}",
            "exportError": "Chyba při exportu: {{error}}",
            "subfolderOne": "podsložka: {{name}}",
            "subfoldersFew": "{{count}} podsložky",
            "subfoldersMany": "{{count}} podsložek"
        },
        "errors": {
            "ERR_FILE_NOT_FOUND": "Zdrojový soubor nebyl nalezen na disku (smazán či přesunut)",
            "ERR_UNSUPPORTED_FORMAT": "Nepodporovaný nebo poškozený formát",
            "ERR_SCAN_FAILED": "Chyba skenování složky",
            "ERR_ACCESS_DENIED": "Přístup odepřen nebo neplatná cesta",
            "ERR_PERMISSION_DENIED": "Přístup odepřen: do vybrané složky nelze zapisovat (chybí oprávnění)",
            "ERR_UNKNOWN_TYPE": "Neznámý typ souboru",
            "ERR_COMPOSITE_TOO_LARGE": "Vodoznak musí být menší než výsledný obrázek"
        },
        "fileList": {
            "title": "Fronta",
            "fromClipboard": "Snímek ze schránky",
            "pasteShort": "+ Vložit (⌘V)",
            "pasteShortWin": "+ Vložit (Ctrl+V)",
            "emptyTitle": "Fronta je prázdná",
            "clear": "Vyčistit vše",
            "confirmClear": "Vymazat celou frontu?",
            "confirmYes": "Ano",
            "confirmCancel": "Zrušit",
            "removeSelected": "Odstranit vybrané",
            "selectedCount": "vybráno",
            "cancelSelection": "Zrušit",
            "filter": {
                "all": "Vše",
                "landscape": "Na šířku",
                "portrait": "Na výšku",
                "square": "Čtvercové"
            },
            "filterShort": {
                "all": "Vše",
                "landscape": "Šířka",
                "portrait": "Výška",
                "square": "Čtverec"
            },
            "emptyCategory": "Žádné soubory v této kategorii"
        },
        "splitter": {
            "tooltip": "Tažením myši upravte poměr oken • Dvojklik pro reset"
        },
        "layout": {
            "switchToHorizontal": "Přepnout na horizontální rozložení (fronta pod náhledem)",
            "switchToVertical": "Přepnout na vertikální rozložení (náhled na celou výšku, fronta vpravo)",
            "horizontal": "Horizontální",
            "vertical": "Vertikální",
            "sideBySide": "Vedle sebe",
            "stacked": "Pod sebou",
            "splitterVerticalTooltip": "Tažením myši upravte šířku fronty • Dvojklik pro reset (320 px)"
        }
    },
    "settings": {
        "title": "Nastavení",
        "presets": {
            "label": "Presety",
            "web": {
                "label": "Web",
                "desc": "Univerzální optimalizace webových obrázků s nastavitelnými parametry.\nWebP formát, vyvážený poměr kvality a velikosti."
            },
            "webMulti": {
                "label": "Multi-výběr",
                "desc": "Kompletní sada formátů v jednom exportu.\nGeneruje WebP, JPG i AVIF současně se sdíleným ořezem a parametry."
            },
            "jpgForWeb": {
                "label": "JPG pro web",
                "desc": "Optimalizace do JPG s nastavitelnou kvalitou a rozměry.\nProgresivní kódování, ostření po zmenšení.\nUniverzální kompatibilita."
            },
            "avif": {
                "label": "AVIF",
                "desc": "Optimalizace do formátu AVIF s nastavitelnou kvalitou a rozměry.\nMaximální komprese pro moderní web."
            },
            "social": {
                "label": "Sociální sítě",
                "desc": "Přednastavené rozměry pro Facebook a Instagram.\nOtevře interaktivní editor ořezu s pevným plátnem."
            },
            "custom": {
                "label": "Vlastní",
                "desc": "Vlastní nastavení bez omezení.\nPlná kontrola nad formátem, kvalitou a dalšími volbami."
            },
            "socialMedia": {
                "title": "Formáty pro sociální sítě",
                "platform": "Platforma",
                "selectFormat": "Vyberte formát pro sociální sítě…",
                "pickForCustom": "Zvolit formát pro sociální sítě…",
                "facebook": "Facebook",
                "instagram": "Instagram",
                "fixedSizeNotice": "Pevný formát: {{name}} ({{width}} × {{height}} px)",
                "cropNotice": "Ořez plátna: upravte tažením myši a lupou v náhledu.",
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
                "badge": "Editor plátna pro sítě",
                "dragHint": "Tažením myši posouvejte fotografii v plátnu",
                "zoom": "Lupa",
                "resetCrop": "Reset ořezu",
                "dimensions": "{{width}} × {{height}} px"
            }
        },
        "format": {
            "label": "Výstupní formát",
            "tooltip": "WebP – moderní formát pro web (menší velikost, vysoká kvalita).\nAVIF – nejlepší komprese (až 50 % menší než WebP), vyžaduje moderní prohlížeče.\nJPG – univerzální standard.\nPNG – bezeztrátový.",
            "multiFormatToggle": "Exportovat do více formátů současně",
            "multiSummary": "Z každé fotografie bude vytvořeno {{count}} souborů ({{formats}})",
            "multiSummaryFew": "Z každé fotografie budou vytvořeny {{count}} soubory ({{formats}})",
            "multiSummaryDesc": "Každý snímek se vyexportuje do všech vybraných formátů současně se sdíleným nastavením.",
            "previewBadgeActive": "● Náhled",
            "previewBadgeShow": "Zobrazit náhled",
            "previewStatusActive": "● Zobrazuje se v náhledu",
            "previewStatusShow": "Kliknutím zobrazit náhled"
        },
        "quality": {
            "labelWebP": "Kvalita WebP",
            "labelJpg": "Kvalita JPG",
            "labelAvif": "Kvalita AVIF",
            "labelPng": "Kvalita PNG",
            "tooltipWebP": "Nastavení komprese pro WebP. 80 % je ideální poměr kvalita/velikost.",
            "tooltipJpg": "Nastavení komprese pro JPG. Pro tisk doporučujeme 90+ %, pro web 80 %.",
            "tooltipAvif": "Nastavení komprese pro AVIF. Doporučujeme 70–80 % (poskytuje extrémní kompresi).",
            "pngLosslessNotice": "Formát PNG je bezztrátový (úroveň komprese 9). Není třeba nastavovat procenta kvality.",
            "estimatedSize": "Odhadovaná velikost:"
        },
        "sizeMode": {
            "title": "Režim velikosti",
            "settingsDesc": "Komprimovat pevnou kvalitou v procentech, nebo nechat algoritmus najít nejvyšší kvalitu, která se vejde do zadané velikosti souboru.",
            "qualityMode": "Kvalita v procentech",
            "targetSizeMode": "Cílová velikost souboru",
            "targetSizeLabel": "Cílová velikost souboru",
            "targetSizeTooltip": "Algoritmus vyhledá nejvyšší kvalitu, která se vejde do požadované velikosti souboru.",
            "targetSizeWarningPng": "Formát PNG je bezztrátový a neumožňuje plynulé řízení velikosti kompresí. Pro cílovou velikost doporučujeme WebP, JPEG nebo AVIF.",
            "targetSizeUnmetNotice": "Cílovou velikost nelze vždy garantovat, pokud je limit příliš nízký vzhledem k rozlišení fotografie.",
            "targetMet": "Cíl splněn",
            "targetUnmet": "Cíl nesplněn",
            "targetExceededNotice": "Limit nelze splnit ani při maximální kompresi (1% kvalitě).",
            "targetExceededTip": "Tip: Fotka má při tomto rozlišení své fyzikální minimum. Pro dosažení menší velikosti zapněte v sekci Změna rozlišení zmenšení rozměrů.",
            "foundQuality": "Nalezená kvalita"
        },
        "sharpening": {
            "title": "Ostření po zmenšení",
            "tooltip": "Jemné ostření eliminuje rozmazání způsobené zmenšením obrázku. Doporučeno pro fotky.",
            "strength": "Síla ostření",
            "strengthTooltip": "1 = jemné, 30 = agresivní. Pro webové fotky doporučujeme 10–18."
        },
        "resize": {
            "title": "Změna rozlišení",
            "enable": "Povolit změnu rozlišení",
            "tooltip": "Automaticky zmenší příliš velké obrázky na zadanou velikost. Ideální pro web.",
            "maxSize": "Max. delší strana",
            "maxSizeTooltip": "Obrázek bude zmenšen tak, aby jeho delší strana neměla více než tento počet pixelů.",
            "limitInfo": "Limit omezen nejmenší fotkou (zákaz zvětšování)",
            "limitInfoTooltip": "Aplikace soubory nezvětšuje. Pokud má fotka méně pixelů než je nastavený limit, zůstane v původní velikosti."
        },
        "output": {
            "label": "Cílová složka pro export",
            "defaultPlaceholder": "Výchozí (vedle původních souborů)",
            "clearOutput": "Obnovit výchozí (vedle původních souborů)",
            "customFolderCheckbox": "Zvolit vlastní složku pro export",
            "customFolderCheckboxTooltip": "Pokud je zaškrtnuto, všechny vyexportované složky se vytvoří ve vybrané cílové složce. Pokud není zaškrtnuto, každá složka se vytvoří vedle své původní složky jako: [Název složky] - WebPsize",
            "createSubfolder": "Vytvořit ve vybrané složce podsložku aplikace",
            "createSubfolderTooltip": "Při zaškrtnutí se v cílové složce vytvoří podsložka „Export WebPsize“ (nebo „[Název] - WebPsize“). Pokud je vypnuto, soubory se uloží přímo do vybrané složky.",
            "smartFolderDetected": "Počet zdrojových složek: {count} – vyexportují se do: [Cílová složka] / [Název] - WebPsize",
            "smartFolderDetectedDirect": "Počet zdrojových složek: {count} – soubory se vyexportují přímo do: [Cílová složka]",
            "smartFolderDefault": "Počet zdrojových složek: {count} – každá se vyexportuje vedle své původní složky jako: [Název] - WebPsize",
            "singleFolderDefault": "Složka se vyexportuje vedle své původní složky jako: [Název] - WebPsize",
            "singleFolderCustom": "Složka se vyexportuje do: [Cílová složka] / [Název] - WebPsize",
            "singleFolderCustomDirect": "Soubory se vyexportují přímo do vybrané cílové složky",
            "looseFilesDefault": "Soubory se vyexportují vedle původních do složky: Export WebPsize",
            "looseFilesCustom": "Soubory se vyexportují do: [Cílová složka] / Export WebPsize",
            "looseFilesCustomDirect": "Soubory se vyexportují přímo do vybrané složky (bez podsložky)",
            "openFolderCheckbox": "Otevřít cílovou složku po dokončení"
        },
        "watermark": {
            "title": "Podpis / Watermark",
            "enable": "Vložit do fotky podpis (watermark)",
            "typeText": "Text",
            "typeImage": "Obrázek (Logo)",
            "defaultText": "Můj Podpis",
            "textPlaceholder": "Např. @jan_novak_photo",
            "color": "Barva textu",
            "fontSize": "Velikost písma",
            "opacity": "Průhlednost",
            "position": "Pozice a odsazení",
            "upload": "Nahrát logo",
            "scale": "Velikost loga",
            "padding": "Odsazení od kraje",
            "landscapeScale": "Velikost (na šířku)",
            "portraitScale": "Velikost (na výšku)",
            "landscapeImageScale": "Velikost (na šířku)",
            "portraitImageScale": "Velikost (na výšku)",
            "selectFile": "Vybrat soubor (PNG/SVG)...",
            "positionTooltip": "Kliknutím do mřížky vyberte, ke kterému rohu nebo straně se má podpis ukotvit.",
            "xPadding": "Horizontální okraj (px)",
            "xPaddingTooltip": "Určuje vzdálenost podpisu od levého nebo pravého okraje obrázku.",
            "yPadding": "Vertikální okraj (px)",
            "yPaddingTooltip": "Určuje vzdálenost podpisu od horního nebo spodního okraje obrázku.",
            "positions": {
                "topLeft": "Vlevo nahoře",
                "topCenter": "Nahoře uprostřed",
                "topRight": "Vpravo nahoře",
                "centerLeft": "Uprostřed vlevo",
                "center": "Uprostřed",
                "centerRight": "Uprostřed vpravo",
                "bottomLeft": "Vlevo dole",
                "bottomCenter": "Dole uprostřed",
                "bottomRight": "Vpravo dole"
            }
        },
        "advanced": {
            "title": "Další nastavení",
            "theme": {
                "title": "Vzhled / Theme",
                "auto": "Auto",
                "light": "Světlý",
                "dark": "Tmavý"
            },
            "language": "Jazyk / Language",
            "processing": "Zpracování",
            "limitToSmallest": "Omezit max. velikost dle nejmenšího obrázku",
            "limitToSmallestTooltip": "Pokud zapnuto, nelze nastavit větší rozlišení než má nejmenší obrázek ve výběru. Chrání před nechtěným zvětšením.",
            "dontUpscale": "Nezvětšovat malé obrázky",
            "dontUpscaleTooltip": "Pokud je originál menší než nastavená maximální velikost, zůstane nezměněn. Zabrání rozmazání zvětšením.",
            "keepMetadata": "Zachovat EXIF metadata",
            "keepMetadataTooltip": "Ponechá v souboru informace jako datum pořízení, model fotoaparátu nebo GPS. Pro web doporučujeme vypnout (úspora místa).",
            "keepColorProfile": "Zachovat barevný profil (nepřevádět na sRGB)",
            "keepColorProfileTooltip": "Běžné prohlížeče preferují sRGB. Pokud vypnuto, barvy se převedou pro maximální kompatibilitu.",
            "filesOutput": "Soubory & Výstup",
            "collision": {
                "label": "Při kolizi názvů:",
                "tooltip": "Určuje, co se stane, pokud ve výstupní složce už existuje soubor se stejným názvem.",
                "rename": "Přejmenovat (_1)",
                "skip": "Přeskočit",
                "overwrite": "Přepsat"
            },
            "preview": "Náhled",
            "realWebP": "Reálný náhled komprese (pomalejší)",
            "realWebPTooltip": "Pokud zapnuto, v náhledu vidíte skutečný výsledek komprese kvality včetně artefaktů. Vypněte pro rychlejší odezvu."
        },
        "naming": {
            "title": "Pojmenování výstupních souborů",
            "templateTitle": "Šablona názvu souboru",
            "template": "Šablona",
            "webOptTitle": "Optimalizace názvů pro web",
            "webOptDesc": "Malá písmena, bez diakritiky, pomlčky místo mezer (SEO friendly)",
            "webOpt": "Web opt.",
            "preview": "Náhled",
            "help": "Kliknutím na štítky vložíte proměnné do šablony. {název} = původní název, {šířka}/{výška} = rozměry, {formát} = přípona, {datum} = datum, {počítadlo} = číslo.",
            "tokenName": "Název",
            "tokenWidth": "Šířka",
            "tokenHeight": "Výška",
            "tokenFormat": "Formát",
            "tokenDate": "Datum",
            "tokenCounter": "Počítadlo",
            "insertToken": "Vložit proměnnou {{token}}",
            "removeToken": "Odebrat proměnnou {{token}}",
            "resetTemplate": "Resetovat šablonu na výchozí ({název})",
            "sampleName": "Ukázková Fotka Léto 2026"
        },
        "avifHint": "AVIF: nejlepší komprese, pomalejší encoding (doporučeno 70–80 %)",
        "foldersCountSingular": "1 složka",
        "foldersCountFew": "{{count}} složky",
        "foldersCountMany": "{{count}} složek"
    },
    "preview": {
        "noPreview": "Žádný náhled",
        "corruptedTitle": "Soubor nelze načíst",
        "corruptedDesc": "Soubor je poškozený, má neplatnou hlavičku nebo nepodporovaný formát obrazu.",
        "original": "ORIGINÁL",
        "exportPreview": "NÁHLED EXPORTU",
        "compareHint": "Podržte pro porovnání",
        "holdOriginal": "Podržet pro zobrazení originálu",
        "revealInFolderHint": "Kliknutím zobrazíte ve správci souborů",
        "orientation": {
            "landscape": "Na šířku",
            "portrait": "Na výšku",
            "square": "Čtverec"
        }
    },
    "crop": {
        "toolTitle": "Ořez fotografie",
        "button": "Ořez",
        "editCrop": "Upravit ořez",
        "openCrop": "Ořez fotografie",
        "undo": "Zpět",
        "undoTooltip": "Vrátit zpět (⌘Z / Ctrl+Z)",
        "back": "Zpět (zavřít ořez)",
        "reset": "Reset ořezu",
        "remove": "Zrušit ořez",
        "done": "Hotovo",
        "doneShortcut": "Potvrdit ořez (Enter)",
        "swapOrientation": "Přepnout orientaci (Výška ↔ Šířka)",
        "orientation": {
            "portrait": "Na výšku",
            "landscape": "Na šířku"
        },
        "aspect": {
            "original": "Originál",
            "free": "Volný",
            "custom": "Vlastní",
            "1_1": "1:1",
            "4_5": "4:5",
            "9_16": "9:16",
            "3_2": "3:2",
            "16_9": "16:9"
        },
        "customWidth": "Šířka",
        "customHeight": "Výška",
        "swapDimensions": "Otočit orientaci (Šířka ↔ Výška)",
        "applyToAll": "Použít pro všechny",
        "appliedToAll": "Ořez byl aplikován na všechny fotografie (počet: {count}).",
        "social": {
            "ig_post": "Instagram Příspěvek (1:1)",
            "ig_portrait": "Instagram Portrét (4:5 / 5:4)",
            "stories_reels": "Stories / Reels / TikTok (9:16)",
            "video_landscape": "YouTube / Video / FB (16:9)",
            "classic_photo": "Klasická fotografie (3:2)"
        }
    },
    "modal": {
        "about": {
            "title": "O aplikaci",
            "desc": "WebPsize je profesionální desktopový nástroj pro snadnou a rychlou optimalizaci i přípravu fotografií pro web a sociální sítě. Vše probíhá přímo ve vašem počítači bez nahrávání na internet.",
            "featuresTitle": "Klíčové vlastnosti",
            "features": [
                "Podpora formátů JPG, PNG, WebP, AVIF, TIFF, BMP, mobilního HEIC i GIF",
                "Export do úsporného WebP, JPG pro web, moderního AVIF i bezeztrátového PNG",
                "Prohlížeč fotografií s hodnocením hvězdičkami (0–5 ★), výběrem snímků a EXIF metadaty",
                "Změna rozlišení, adaptivní doostření hran a vkládání vodoznaku (text / logo)",
                "Upscaling Guard – bezpečnostní ochrana před nechtěným zvětšením menších fotografií",
                "100% soukromí: fotky se zpracují offline a nikam se neodesílají"
            ],
            "whatsNewTitle": "Novinky ve verzi 1.4",
            "whatsNewList": [
                "Vícenásobný export: současné generování více výstupních variant (WebP + JPG + AVIF + PNG) v jedné dávce",
                "Nezávislé nastavení kvality a komprese pro jednotlivé výstupní formáty",
                "Konzistentní sdílená pipeline pro ořezy, změnu rozměrů, doostření i vodoznaky bez opakovaného dekódování",
                "Nový preset „Multi-výběr“ (WebP + JPG + AVIF najednou) a plná podpora profilů",
                "Detailní výsledkový souhrn s rozpadem statistik, velikostí a chybových stavů per formát",
                "Profesionální cullingový systém v Prohlížeči (vlaječky Pick / Reject, 4 barevné štítky a Adobe XMP synchronizace)",
                "Režim cílové velikosti souboru v KB s inteligentním vyhledáváním optimální komprese",
                "Úvodní průvodce s volbou jazyka a rychlým nastavením aplikace",
                "Tlačítko „Zastavit převod“ – hotové fotky zmizí z fronty, nepřevedené v ní zůstanou",
                "Spolehlivé načítání DNG (drony, mobily) a na Macu převod RAW v plném rozlišení",
                "Volba „Po spuštění pokračovat tam, kde jste skončili“ a vypínatelné zobrazení RAW v prohlížeči",
                "Automatické aktualizace (1.4.5): nová verze se stáhne na pozadí a nainstaluje po restartu, lze vypnout v Nastavení"
            ],
            "website": "Web",
            "mainWeb": "dakop.cz",
            "author": "Za pomoci AI vytvořil David Kopal",
            "coffee": "Pozvi mě na kafe",
            "support": "Pokud se ti aplikace líbí, díky za podporu! ☕",
            "copyright": "Copyright © 2026 David Kopal (dakop.cz)",
            "securityNotice": "WebPsize zpracovává fotografie 100% offline ve vašem počítači. Na internet se připojí jen kvůli volitelné kontrole nových verzí, kterou lze vypnout v Nastavení › Obecné. Originální fotografie i soubory na disku zůstávají vždy v naprostém bezpečí."
        },
        "help": {
            "title": "Nápověda",
            "subtitle": "Praktický průvodce funkcemi a ovládáním WebPsize",
            "howToUse": "Jak používat aplikaci",
            "chapters": {
                "start": {
                    "title": "1. Začínáme",
                    "subtitle": "Přidání fotografií, formáty a základní orientace",
                    "items": [
                        {
                            "title": "Přidání fotografií a složek",
                            "text": "Fotografie nebo celé složky jednoduše přetáhněte myší (drag & drop) kamkoliv do okna aplikace, nebo použijte tlačítko či klávesovou zkratku Cmd/Ctrl + O. Podsložky se procházejí rekurzivně a duplicitní soubory se automaticky filtrují."
                        },
                        {
                            "title": "Podporované formáty",
                            "text": "WebPsize podporuje čtení formátů JPG, JPEG, PNG, WebP, AVIF, TIFF, BMP, mobilní HEIC/HEIF, GIF i RAW snímků z fotoaparátů (NEF, CR2, CR3, ARW, DNG a další). Systémové soubory (.DS_Store, Thumbs.db) se automaticky ignorují."
                        },
                        {
                            "title": "Tři hlavní sekce aplikace",
                            "text": "Aplikace nabízí tři rovnocenné pracovní sekce: Rychlá konverze (hromadná optimalizace a export), Prohlížeč fotografií (procházení složek, hodnocení a výběr) a Nastavení (globální konfigurace vzhledu, jazyka a pravidel exportu). Stav rozpracované práce se při přepínání mezi sekcemi nikdy neztrácí."
                        }
                    ]
                },
                "fast": {
                    "title": "2. Rychlá konverze",
                    "subtitle": "Předvolby, rozlišení, ostření, vodoznak a spuštění dávky",
                    "items": [
                        {
                            "title": "Předvolby exportu",
                            "text": "Využijte připravené presety (Web, JPG pro web, AVIF a Multi-výběr pro export do více formátů najednou) nebo si nastavte vlastní parametry. Zvolte formát a úroveň komprese pro ideální poměr mezi vizuální kvalitou a velikostí souboru."
                        },
                        {
                            "title": "Změna rozlišení a doostření",
                            "text": "Zadejte maximální délku delší strany (kvalitní převzorkování Lanczos3). Při zmenšení můžete aktivovat adaptivní doostření, které fotografiím vrátí křišťálově čisté detaily."
                        },
                        {
                            "title": "Vkládání vodoznaku",
                            "text": "Do fotografií můžete vložit textový podpis nebo grafické logo (PNG, SVG nebo JPG) s nastavením velikosti, průhlednosti a umístění do jedné z 9 pozic (rohy, středy okrajů, střed). Změny se okamžitě promítnou do náhledu."
                        },
                        {
                            "title": "Živý náhled komprese a porovnání",
                            "text": "V náhledovém panelu vidíte přesnou simulaci komprese i odhad velikosti výsledného souboru. Podržením myši můžete upravený náhled kdykoliv okamžitě porovnat s původním originálem."
                        },
                        {
                            "title": "Spuštění konverze a organizace výstupu",
                            "text": "Před zahájením exportu (Cmd/Ctrl + Enter) se zobrazí souhrnný dialog parametrů. Konverze probíhá paralelně na více jádrech procesoru. Výstup se ukládá vedle původních složek nebo do vybrané centrální složky."
                        },
                        {
                            "title": "Cílová velikost v KB a limity komprese",
                            "text": "V režimu Cílová velikost souboru aplikace automaticky hledá nejvyšší kvalitu pro dosažení limitu. Každá fotka má však při svém rozlišení fyzikální limit. Pokud nastavíte příliš nízkou hodnotu (např. 1–10 KB) a zobrazí se upozornění na limit, zapněte v sekci Změna rozlišení zmenšení rozměrů fotky."
                        }
                    ]
                },
                "browser": {
                    "title": "3. Prohlížeč fotografií",
                    "subtitle": "Procházení složek, zobrazení, hodnocení a výběr pro export",
                    "items": [
                        {
                            "title": "Procházení složek na disku",
                            "text": "Otevřete libovolnou složku v počítači. WebPsize bleskově vytvoří náhledy a umožní vám procházet vnořené podsložky bez nutnosti zdlouhavého importu do knihovny."
                        },
                        {
                            "title": "Mřížka a Filmový pás",
                            "text": "Přepínejte mezi přehlednou mřížkou miniatur (klávesa G) s plynule nastavitelnou velikostí a filmovým pásem (klávesa E) s velkým živým náhledem a horizontálním páskem fotografií."
                        },
                        {
                            "title": "Zvětšený náhled (Lightbox) a EXIF",
                            "text": "Klávesou F (nebo Cmd/Ctrl + F) otevřete zvětšený náhled fotografie, Enter v mřížce otevře fotku ve Filmovém pásu. Klávesa I zapíná postranní panel s podrobnými expozičními informacemi (čas, clona, ISO, ohnisko, fotoaparát)."
                        },
                        {
                            "title": "Hodnocení a výběr snímků",
                            "text": "Hodnoťte fotografie čísly 1–5 (klávesa 0 hodnocení smaže). Mezerníkem fotku vyberete pro export – do Rychlé konverze se předávají právě takto vybrané fotky. Příznaky slouží k třídění: P = Vybrat (Pick), X = Odmítnout (Reject), U = bez příznaku; klávesy 6–9 přidají barevný štítek."
                        },
                        {
                            "title": "Předání do Rychlé konverze",
                            "text": "Jakmile máte vybrané nejlepší fotografie, klikněte na tlačítko „Předat do Rychlé konverze“. Vybrané snímky se okamžitě přenesou do fronty, kde nastavíte parametry a spustíte export."
                        }
                    ]
                },
                "ratings": {
                    "title": "4. Hodnocení a metadata",
                    "subtitle": "Interní databáze, XMP rating a ochrana originálů",
                    "items": [
                        {
                            "title": "Ukládání do interní databáze",
                            "text": "Veškerá hodnocení zadaná ve WebPsize (0–5 ★) se ukládají do lokální interní databáze v profilu aplikace. Původní soubory na disku se nikdy nemění."
                        },
                        {
                            "title": "Pasivní čtení existujícího XMP ratingu",
                            "text": "Při prvním načtení složky umí WebPsize pasivně převzít existující hodnocení z XMP metadat fotografií (např. z fotoaparátu či Lightroomu). Tuto funkci lze v Nastavení kdykoliv vypnout."
                        },
                        {
                            "title": "Přednost interního hodnocení",
                            "text": "Pokud fotografii ohodnotíte ve WebPsize, má toto interní hodnocení vždy přednost a automaticky se nepřepisuje externími změnami v souborech."
                        },
                        {
                            "title": "Volitelný zápis do doprovodných souborů .xmp",
                            "text": "V Nastavení můžete volitelně zapnout ukládání hodnocení do .xmp souborů vedle fotografií. Tím se vaše hodnocení okamžitě zpřístupní pro Adobe Lightroom Classic a další editory, aniž by se jakkoliv zasahovalo do původních RAW nebo JPG snímků."
                        }
                    ]
                },
                "exportSafety": {
                    "title": "5. Export a ochrana souborů",
                    "subtitle": "Pravidla kolize, výstupní složky a Upscaling Guard",
                    "items": [
                        {
                            "title": "Chování při kolizi názvů",
                            "text": "V Nastavení lze určit postup, pokud soubor stejného jména v cílové složce již existuje: bezpečně přejmenovat přidáním indexu (_1), přeskočit, nebo přepsat."
                        },
                        {
                            "title": "Organizace výstupních složek",
                            "text": "Při konverzi fotografií z více složek se ve výchozím stavu exportuje vedle každé původní složky. Pokud zvolíte vlastní cílovou složku, vytvoří se v ní pro každou zdrojovou složku samostatná podsložka, takže se snímky nepomíchají."
                        },
                        {
                            "title": "Upscaling Guard",
                            "text": "Bezpečnostní pojistka, která vás před spuštěním konverze varuje, pokud jsou ve frontě fotky s menším rozlišením než nastavený cílový limit. Můžete je vyjmout z exportu, nebo je převést v původním rozlišení bez zvětšení."
                        },
                        {
                            "title": "Striktní nedestruktivnost",
                            "text": "WebPsize je navržen s důrazem na absolutní bezpečí vašich dat. Aplikace nikdy nemaže, nepřepisuje ani neupravuje původní zdrojové fotografie – ani při volbě „Přepsat“ (výstup by v takovém případě dostal jiný název). Do doprovodných souborů .xmp zapisuje jen tehdy, když to v Nastavení výslovně zapnete."
                        }
                    ]
                },
                "faq": {
                    "title": "6. Časté dotazy (FAQ)",
                    "subtitle": "Odpovědi na nejčastější dotazy a řešení situací při optimalizaci",
                    "items": [
                        {
                            "title": "Co znamená „Limit nelze splnit ani při maximální kompresi“?",
                            "text": "Každá fotografie má při daném rozlišení (počtu pixelů) své fyzikální datové minimum. I při nejnižší možné kvalitě (1 % kvalita = maximální možná komprese) vyžaduje kódování obrazu určitý objem dat (např. 19 KB). Pokud nastavíte cílový limit nižší (např. 1–10 KB), algoritmus nemůže velikost více snížit bez změny rozměrů. Řešení: V sekci „Změna rozlišení“ zapněte zmenšení rozměrů (např. delší stranu na 1000–1200 px). Snížením počtu pixelů snadno dosáhnete i extrémně malé velikosti v KB."
                        },
                        {
                            "title": "Proč má soubor při nastavení 100% kvality klidně 2× až 3× větší velikost než originál?",
                            "text": "Nastavení 100 % v kompresních formátech neznamená „maximálně zoptimalizovaný“, ale naopak „téměř vypnutá komprese“. Křivka velikosti stoupá exponenciálně – mezi 80 % a 90 % je nárůst mírný, ale mezi 90 % a 100 % velikost doslova exploduje, protože kodér se snaží bezeztrátově reprodukovat i digitální šum snímače a artefakty předchozí komprese. Pro web se 100 % nikdy nepoužívá; ideální poměr nabízí 75–82 %, kde lidské oko nepozná rozdíl, ale ušetří se 60–80 % místa."
                        },
                        {
                            "title": "Proč je výsledný WebP soubor někdy větší než původní JPEG?",
                            "text": "Pokud do aplikace vložíte již silně komprimovaný malý JPEG (např. z webu či sociálních sítí) a exportujete jej do WebP s vysokou kvalitou (např. 95 %), kodér se pokusí exaktně zakódovat i kompresní šum a artefakty, což zabere více bajtů. Pro zmenšení nastavte kvalitu adekvátně (např. 75–80 %) nebo použijte režim Cílová velikost v KB."
                        },
                        {
                            "title": "Jak funguje režim Cílová velikost souboru?",
                            "text": "Aplikace pomocí inteligentního binárního vyhledávání testuje a nachází nejvyšší možnou kvalitu (1–100 %), při které se soubor ještě spolehlivě vejde pod zadaný limit v KB. Výsledná velikost se tak drží těsně pod stanovenou hranicí."
                        },
                        {
                            "title": "Proč se vytváří podsložka „Export WebPsize“?",
                            "text": "Z důvodu striktní ochrany vašich originálů. WebPsize ukládá samostatné soubory do oddělené složky, aby nedošlo k jejich nechtěnému promíchání nebo přepsání. Cílovou složku i vytváření podsložky změníte v Rychlé konverzi v části „Cílová složka pro export“."
                        },
                        {
                            "title": "Jak WebPsize pracuje s XMP soubory, hodnocením a příznaky (Pick / Reject)?",
                            "text": "Při zapnuté volbě „Ukládat hodnocení a příznaky do XMP souborů (.xmp)“ v Nastavení → Prohlížeč a data se hodnocení (1–5 ★), barevné štítky i příznaky výběru (Pick / Reject) zapisují do standardního formátu Adobe XMP sidecar (.xmp), plně kompatibilního s Lightroomem, Capture One i Bridge. Při vrácení hodnocení na 0 hvězdiček se do XMP zapíše hodnota 0, příznak a barevný štítek zůstanou zachované. XMP soubory se automaticky nemažou – zabírají pouhých 1–2 KB a jejich zachování chrání uživatele před nechtěnou ztrátou vyvolávacích úprav z externích RAW editorů."
                        },
                        {
                            "title": "Proč se DNG soubor z dronu (např. DJI) v Prohlížeči zobrazuje v menším rozlišení?",
                            "text": "Prohlížeč fotografií kvůli rychlosti ukazuje náhled JPEG, který je uložený přímo v souboru RAW. Fotoaparáty (Nikon, Sony, Canon) do něj ukládají náhled v plném rozlišení (24 až 45 MPx), drony (hlavně DJI) jen malý náhled pro displej ovladače, typicky 960 × 720 px. Rychlá konverze ale takové soubory pro náhled i export vyvolá v plném rozlišení: na Macu systémovým modulem pro RAW, ve Windows rozšířením Raw Image Extension (ve Windows 11 je předinstalované, pro Windows 10 je zdarma v Microsoft Store). Pokud rozšíření ve Windows chybí, exportuje se jen vestavěný malý náhled."
                        },
                        {
                            "title": "Jak funguje vkládání obrázků a cest ze schránky (Cmd+V / Ctrl+V)?",
                            "text": "Do Rychlé konverze můžete vložit snímek obrazovky či zkopírovaný obrázek ze schránky stisknutím Cmd+V (na Macu) nebo Ctrl+V (na Windows). V Prohlížeči fotografií klikněte do adresního řádku nahoře a stejnou zkratkou vložte zkopírovanou cestu ke složce – složka se rovnou otevře."
                        },
                        {
                            "title": "Co je Mezipaměť náhledů (Thumbnail Cache) a jak udržuje aplikaci plynulou?",
                            "text": "WebPsize pro každý procházený i přidaný soubor automaticky vytváří odlehčenou WebP miniaturu (jednotky KB), která se ukládá do mezipaměti. Tím se šetří gigabajty operační paměti a aplikace zůstává bleskově plynulá i při stovkách velkých 24MP fotografií. V Nastavení → Prohlížeč a data můžete vidět obsazené místo na disku, otevřít složku s náhledy, vymazat ji jedním kliknutím nebo zapnout automatické promazávání při ukončení aplikace."
                        },
                        {
                            "title": "Jak přizpůsobit velikost oken a rozložení (táhla / splittery)?",
                            "text": "Šířku fronty, výšku náhledu, šířku stromu složek i výšku filmového pásu můžete libovolně měnit plynulým tažením myši za dělicí táhlo. Dvojklikem na libovolné táhlo kdykoliv okamžitě obnovíte výchozí ideální rozměr."
                        },
                        {
                            "title": "Jak přepnout rozložení Rychlé konverze (fronta pod sebou vs. vedle sebe)?",
                            "text": "V Rychlé konverzi můžete vpravo nahoře nad frontou přepínat tlačítkem mezi horizontálním zobrazením (fronta pod náhledem) a vertikálním třísloupcovým rozložením (náhled na celou výšku a fronta v pravém sloupci)."
                        }
                    ]
                }
            }
        },
        "shortcuts": {
            "title": "Klávesové zkratky a ovládání",
            "note": "Klávesa Cmd na macOS odpovídá Ctrl na Windows. Táhlo mezi panely lze táhnout nebo resetovat dvojklikem.",
            "generalTitle": "Obecné klávesové zkratky",
            "fastTitle": "Rychlá konverze",
            "browserTitle": "Prohlížeč fotografií – ovládání a hodnocení",
            "addFiles": "Přidat soubory / složky",
            "start": "Spustit konverzi (souhrnný dialog)",
            "selectAll": "Označit všechny položky ve frontě",
            "remove": "Odebrat vybrané z fronty (s dialogem)",
            "multiSelect": "Vícenásobný výběr jednotlivých fotek",
            "rangeSelect": "Výběr souvislého rozsahu fotek",
            "mouseZoom": "Plynulý zoom náhledu / ořezu",
            "closeModal": "Zavřít otevřené okno / dialog",
            "fullscreen": "Celá obrazovka / velký náhled",
            "keyClick": "Klik",
            "keyWheel": "Kolečko",
            "keySpace": "Mezerník",
            "zoomIn": "Přiblížit náhled",
            "zoomOut": "Oddálit náhled",
            "reset": "Reset náhledu",
            "rate1to5": "Hodnocení hvězdičkami (★ 1 až 5)",
            "rate0": "Smazat hodnocení snímku (0 ★)",
            "toggleSelect": "Vybrat / zrušit výběr fotografie pro export",
            "pick": "Označit fotografii příznakem Vybrat (Pick)",
            "reject": "Označit fotografii příznakem Odmítnout (Reject)",
            "unpick": "Zrušit příznak fotografie (Unflag)",
            "navArrows": "Předchozí / následující fotografie",
            "gridArrows": "Pohyb po řádcích v mřížce",
            "lightbox": "Zvětšený náhled fotografie (Lightbox)",
            "viewGrid": "Přepnout do zobrazení Mřížka",
            "viewFilmstrip": "Přepnout do zobrazení Filmový pás",
            "toggleExif": "Zobrazit / skrýt panel EXIF informací",
            "openFolder": "Otevřít složku",
            "paste": "Vložit obrázek ze schránky",
            "cropToggle": "Otevřít / zavřít editor ořezu",
            "cropConfirm": "Potvrdit ořez (v editoru ořezu)",
            "colorLabels": "Barevný štítek: červená, žlutá, zelená, modrá",
            "browserSelectAll": "Vybrat vše / zrušit výběr",
            "browserRange": "Výběr rozsahu fotek",
            "openFilmstrip": "Otevřít fotku ve Filmovém pásu (z mřížky)",
            "toggleTree": "Zobrazit / skrýt strom složek",
            "gridSize": "Větší / menší / výchozí náhledy v mřížce"
        },
        "summary": {
            "title": "Zahájit konverzi?",
            "fileCount": "Počet souborů",
            "images": "obrázků",
            "image1": "obrázek",
            "imagesFew": "obrázky",
            "outputFiles": "výstupních souborů",
            "outputFiles1": "výstupní soubor",
            "outputFiles24": "výstupní soubory",
            "multiFormatTag": "Multi-výběr ({count} formáty)",
            "outputSettings": "Nastavení výstupu",
            "resolution": "Rozlišení",
            "originalSize": "Původní velikost",
            "sharpening": "Ostření po zmenšení",
            "sharpeningOn": "Zapnuto · síla {strength}",
            "watermark": "Vodoznak",
            "textSign": "Textový podpis",
            "logo": "Logo",
            "logoMissing": "Logo není vybrané – vodoznak se do fotek nevloží.",
            "off": "Vypnuto",
            "estSizePerFile": "Odhad na soubor · podle aktivní fotky",
            "estSizePerFileMulti": "Odhad na soubor · náhled ({format})",
            "estSizeTotal": "Odhadovaná celková velikost",
            "estSizeTotalMulti": "Odhadovaná celková velikost (počet souborů: {count})",
            "estSizeNote": "Skutečná velikost se liší dle obsahu každé fotky.",
            "estSizeNoteMulti": "Odhad vychází z náhledu ({format}) pro všech {count} výstupních souborů.",
            "outputMode": "Výstupní složka",
            "outputSmartMultiBeside": "Vedle původních složek (počet složek: {count}) jako [Název] - WebPsize",
            "outputSmartMultiCustom": "Do cílové složky (počet zdrojových složek: {count}) jako [Název] - WebPsize",
            "outputSmartMultiCustomDirect": "Přímo do cílové složky (počet zdrojových složek: {count})",
            "outputBesideOriginal": "Vedle původních souborů / Export WebPsize",
            "outputBesideOriginalFolder": "Vedle původní složky jako [Název] - WebPsize",
            "outputDirect": "Přímo do vybrané složky",
            "targetSize": "cíl {{size}} KB",
            "folderNamePlaceholder": "[Název]",
            "openFolderYes": "Po dokončení: složka se automaticky otevře",
            "openFolderNo": "Po dokončení: složka se neotevře"
        },
        "folderImport": {
            "title": "Import složky",
            "subtitle": "Přehled načteného obsahu",
            "subfolderLabel": "Struktura složky",
            "unsupportedTitle": "Nepodporované / přeskočené soubory ({count}):",
            "unsupportedReason": "Nepodporovaný formát",
            "confirm": "Rozumím"
        },
        "exportStats": {
            "title": "Export dokončen",
            "titleCancelled": "Převod zastaven",
            "notStarted1": "{{count}} fotka se nestihla převést a zůstala ve frontě.",
            "notStarted24": "{{count}} fotky se nestihly převést a zůstaly ve frontě.",
            "notStarted": "{{count}} fotek se nestihlo převést a zůstalo ve frontě.",
            "photos": "fotografií",
            "photo1": "fotografie",
            "photos24": "fotografie",
            "outputFiles": "výstupních souborů",
            "baselineMultiHint": "originál započten za každý výstupní soubor",
            "outputsDone1": "{{count}} výstup úspěšně",
            "outputsDone24": "{{count}} výstupy úspěšně",
            "outputsDone": "{{count}} výstupů úspěšně",
            "outputFilesN1": "{{count}} výstupní soubor",
            "outputFilesN24": "{{count}} výstupní soubory",
            "outputFilesN": "{{count}} výstupních souborů",
            "targetAllMetOne": "výstup je v limitu do {{size}} KB.",
            "targetAllMet": "všechny výstupy ({{count}}) jsou v limitu do {{size}} KB.",
            "targetUnmet1": "{{count}} výstup překročil cílový limit {{size}} KB",
            "targetUnmet24": "{{count}} výstupy překročily cílový limit {{size}} KB",
            "targetUnmet": "{{count}} výstupů překročilo cílový limit {{size}} KB",
            "formatsBreakdown": "Rozpad podle formátů:",
            "successShort": "soub.",
            "inQueue": "ve frontě",
            "successCount": "úspěšně",
            "skippedCount": "přeskočeno",
            "errorCount": "chyba",
            "errorsCount": "chyb",
            "errorsCount24": "chyby",
            "failedPhotos1": "{{count}} fotografie selhala",
            "failedPhotos24": "{{count}} fotografie selhaly",
            "failedPhotos": "{{count}} fotografií selhalo",
            "failedOutputs1": "{{count}} výstup",
            "failedOutputs24": "{{count}} výstupy",
            "failedOutputs": "{{count}} výstupů",
            "errors24": "chyby",
            "originalSize": "Původní velikost",
            "outputSize": "Výsledná velikost",
            "sizeFlow": "Původní → Výsledná velikost",
            "savedSize": "Ušetřeno",
            "savings": "Úspora",
            "sizeIncreased": "Velikost zvýšena o {{percent}} %",
            "sizeIncreaseLabel": "Zvýšení velikosti",
            "processingTime": "Čas zpracování",
            "openFolder": "Otevřít exportní složku",
            "openAllFolders": "Otevřít všechny složky ({{count}})",
            "openSpecificFolder": "Nebo otevřít konkrétní složku:",
            "openFolderBtn": "Otevřít",
            "failedFilesTitle": "Nepodařilo se převést:",
            "autoOpened": "Složky byly automaticky otevřeny",
            "autoOpenedSingular": "Složka byla automaticky otevřena",
            "autoOpenedBadge": "Složky byly automaticky otevřeny",
            "autoOpenedBadgeSingular": "Složka byla automaticky otevřena",
            "close": "Zavřít"
        },
        "upscale": {
            "title": "Upozornění na menší rozlišení",
            "subtitle": "{{count}} souborů má menší rozlišení než cílová hodnota",
            "desc": "Aplikace zabraňuje umělému zvětšování (upscalingu), aby nedošlo k rozostření a degradaci kvality. Tyto soubory budou zkonvertovány v původním maximálním rozlišení bez zvětšení.",
            "warning": "Některé soubory mají menší rozlišení než cílová hodnota. Pro zachování maximální kvality nebudou uměle zvětšovány (upscalovány).",
            "affectedFiles": "Dotčené soubory:",
            "continue": "Pokračovat v exportu",
            "proceed": "Pokračovat v exportu",
            "exclude": "Vyjmout z exportu ({{count}})",
            "cancel": "Zrušit"
        },
        "deleteConfirm": {
            "title": "Odebrat fotografii z fronty",
            "titleMultiple": "Odebrat vybrané z fronty",
            "questionSingle": "Opravdu chcete odebrat tuto fotografii z fronty?",
            "questionMultiple": "Opravdu chcete z fronty odebrat vybrané fotografie (počet: {count})?",
            "countBadge": "Počet fotografií k odebrání: {count}",
            "safeNote": "Původní soubor na vašem disku zůstane nedotčen, bude pouze odebrán z fronty.",
            "confirmBtn": "Odebrat z fronty",
            "cancelBtn": "Zrušit"
        }
    },
    "updateModal": {
        "availableTitle": "Je k dispozici WebPsize {{version}}",
        "availableDesc": "Máte verzi {{current}}. Chcete novou verzi stáhnout a nainstalovat? Nastavení, profily ani hodnocení se nezmění.",
        "whatsNew": "Co je nového",
        "updateNow": "Stáhnout a nainstalovat",
        "decline": "Odmítnout",
        "openWeb": "Stáhnout z webu",
        "later": "Později",
        "skip": "Přeskočit tuto verzi",
        "hide": "Skrýt (stahuje se dál)",
        "downloading": "Stahuji aktualizaci…",
        "preparing": "Ověřuji a připravuji instalaci…",
        "readyTitle": "WebPsize {{version}} je připraven k instalaci",
        "readyDesc": "Stažení proběhlo a otisk souboru souhlasí.",
        "readyHint": "Aplikace se zavře, nainstaluje novou verzi a sama se znovu spustí. Když zvolíte „Později“, nová verze se nainstaluje při zavření aplikace.",
        "restart": "Restartovat a nainstalovat",
        "installLater": "Později",
        "installing": "Instaluji…",
        "installingDesc": "Aplikace se za okamžik zavře a spustí se nová verze.",
        "failedTitle": "Aktualizace se nepovedla",
        "failedDesc": "Novou verzi se nepodařilo stáhnout nebo ověřit. Nic se nezměnilo. Zkuste to znovu, nebo ji stáhněte z webu.",
        "retry": "Zkusit znovu",
        "updatedTitle": "WebPsize byl aktualizován na verzi {{version}}",
        "updatedDesc": "Vše proběhlo v pořádku. Nastavení, profily i hodnocení zůstaly zachované.",
        "ok": "Rozumím",
        "close": "Zavřít",
        "manual": {
            "portable": "Přenosnou verzi nejde aktualizovat automaticky. Stáhněte si ji znovu z webu.",
            "not-installed": "Tato kopie není nainstalovaná instalátorem, proto ji aktualizujte stažením z webu.",
            "readonly-location": "Aplikace běží přímo z instalačního obrazu nebo z dočasného umístění. Přesuňte ji do složky Aplikace, pak se bude aktualizovat sama.",
            "no-permission": "Do složky s aplikací nejde zapisovat, proto novou verzi stáhněte z webu.",
            "no-file": "Pro tuto verzi zatím není připravená automatická instalace. Stáhněte ji z webu.",
            "other": "Novou verzi si stáhněte z webu."
        }
    },
    "footer": {
        "about": "O aplikaci",
        "aboutApp": "O aplikaci WebPsize",
        "donate": "Podpořit vývoj",
        "updateAvailable": "Nová verze {{version}}",
        "updateDownload": "Stáhnout",
        "updateDismiss": "Skrýt toto upozornění pro tuto verzi",
        "updateInstall": "Aktualizovat",
        "updateDownloading": "Stahuji verzi {{version}} · {{percent}} %",
        "updateReady": "Verze {{version}} je připravena",
        "updateRestart": "Restartovat a nainstalovat",
        "updateReadyHint": "Nová verze se nainstaluje i sama, až aplikaci zavřete.",
        "updateInstalling": "Instaluji aktualizaci…",
        "updateFailed": "Aktualizace se nepovedla",
        "updateDownloadManually": "Stáhnout z webu",
        "created": "Za pomoci AI vytvořil"
    },
    "modes": {
        "fast": "Rychlá konverze",
        "browser": "Prohlížeč fotografií",
        "settings": "Nastavení",
        "fastDesc": "Hromadná optimalizace a export fotografií",
        "browserDesc": "Procházení složek, hodnocení a výběr fotografií",
        "settingsDesc": "Globální předvolby, pravidla exportu a nápověda"
    },
    "settingsView": {
        "title": "Nastavení aplikace",
        "subtitle": "Globální předvolby, pravidla exportu a systémové chování",
        "savedBadge": "Uloženo",
        "nav": {
            "general": "Obecné a vzhled",
            "generalDesc": "Jazyk, motiv a oznámení",
            "export": "Export a pravidla",
            "exportDesc": "Kolize názvů a akce po dokončení",
            "browser": "Prohlížeč a data",
            "browserDesc": "XMP metadata, databáze a reset",
            "about": "O aplikaci",
            "aboutDesc": "Informace, zkratky a nápověda"
        },
        "general": {
            "title": "Obecné a vzhled",
            "languageTitle": "Jazyk aplikace",
            "languageDesc": "Zvolte jazyk uživatelského rozhraní.",
            "themeTitle": "Barevné téma",
            "themeDesc": "Přizpůsobte vzhled aplikace systémovému nastavení nebo zvolte pevný režim.",
            "themeSystem": "Systémové",
            "themeLight": "Světlé",
            "themeDark": "Tmavé",
            "startupTitle": "Výchozí režim při spuštění",
            "startupDesc": "Vyberte, v jakém režimu má WebPsize naskočit po startu.",
            "restoreSessionTitle": "Po spuštění pokračovat tam, kde jste skončili",
            "restoreSessionDesc": "Prohlížeč fotografií po spuštění znovu otevře naposledy otevřenou složku. Ukládá se jen cesta ke složce v nastavení aplikace, fotky ani jejich obsah se nikam nekopírují. Po vypnutí začne prohlížeč vždy prázdný a uložená cesta se hned zapomene. Velikost miniatur a otevřené panely si aplikace pamatuje vždy.",
            "startupFast": "Rychlá konverze (Hromadný export)",
            "startupBrowser": "Prohlížeč fotografií (Prohlížení a hodnocení)",
            "notificationsTitle": "Systémová oznámení",
            "notificationsDesc": "Zobrazit oznámení operačního systému po dokončení exportu dávky.",
            "updatesTitle": "Kontrolovat nové verze",
            "updatesDesc": "Po spuštění se aplikace jednou podívá na webpsize.eu, jestli nevyšla novější verze, a pokud ano, ukáže okno s novinkami. Neodesílají se žádné fotky, cesty ani osobní údaje. Po vypnutí aplikace sama na internet nepřistupuje.",
            "autoUpdateTitle": "Stahovat nové verze automaticky, bez dotazu",
            "autoUpdateDesc": "Vypnuto (doporučeno): když vyjde nová verze, aplikace se zeptá, jestli ji chcete stáhnout. Zapnuto: stáhne se sama na pozadí a pak se jen zeptá na restart. Stažený soubor se vždy ověří otiskem SHA-512 a nastavení, profily ani hodnocení se nemění. Přenosná verze pro Windows a kopie spuštěná přímo z DMG se aktualizují ručně z webu.",
            "updatesCheckNow": "Zkontrolovat nyní",
            "updatesChecking": "Kontroluji…",
            "updatesUpToDate": "Máte nejnovější verzi ({{version}}).",
            "updatesNewer": "Je k dispozici nová verze {{version}}.",
            "updatesFailed": "Kontrola se nepovedla. Zkontrolujte připojení k internetu.",
            "onboardingTitle": "Zobrazit úvodního průvodce při příštím spuštění",
            "onboardingDesc": "Při následujícím spuštění aplikace WebPsize otevře úvodní představení hlavních funkcí. Neovlivní aktuální práci.",
            "onboardingScheduled": "Bude zobrazeno při startu"
        },
        "export": {
            "title": "Export a pravidla",
            "collisionTitle": "Při kolizi názvů souborů",
            "collisionDesc": "Určuje postup, pokud v cílové složce již existuje soubor se stejným názvem.",
            "collisionRename": "Přejmenovat (_1)",
            "collisionSkip": "Přeskočit",
            "collisionOverwrite": "Přepsat",
            "openFolderTitle": "Otevřít cílovou složku po exportu",
            "openFolderDesc": "Po dokončení otevře výstupní složku ve Finderu / Průzkumníku (platí pro 1 exportní složku).",
            "clearQueueTitle": "Vyčistit frontu po dokončení",
            "clearQueueDesc": "Automaticky vyprázdnit seznam souborů v Rychlé konverzi po úspěšném dokončení dávky.",
            "upscaleTitle": "Upscaling Guard – Upozornění před zvětšováním",
            "upscaleDesc": "Zobrazit bezpečnostní dialog před exportem, pokud jsou ve frontě fotky s menším rozlišením než cílový limit.",
            "active": "Aktivní",
            "sharpeningStrength": "Doostření {{strength}}%"
        },
        "browser": {
            "title": "Prohlížeč fotografií a data",
            "xmpTitle": "Čtení hodnocení, příznaků a barev z XMP metadat",
            "xmpDesc": "Při procházení složky pasivně načítat existující hodnocení, příznaky Pick/Reject a barevné štítky z metadat fotografií a doprovodných XMP souborů z jiných programů. Do originálních souborů se nikdy nezapisuje.",
            "writeXmpTitle": "Ukládat hodnocení a příznaky do XMP souborů (.xmp)",
            "writeXmpDesc": "Při změně hodnocení (1–5 ★), příznaku (Pick / Reject) nebo barevného štítku vytvoří nebo aktualizuje doprovodný soubor .xmp vedle originálu pro kompatibilitu s ostatními programy (Lightroom, Capture One, Bridge apod.). Původní fotografie se nikdy nemění.",
            "showRawTitle": "Zobrazovat RAW fotografie (.NEF, .CR2, .CR3, .ARW, .DNG...)",
            "showRawDesc": "Při procházení složek zobrazovat i surové RAW snímky z fotoaparátů, dronů a mobilů. Náhled se rychle načte z JPEG vloženého v RAW souboru; hodnocení, příznaky a XMP fungují stejně jako u JPG. Po vypnutí se RAW soubory v prohlížeči jen skryjí, na disku zůstanou beze změny.",
            "ratingsDbTitle": "Interní databáze hodnocení",
            "ratingsDbDesc": "Hodnocení fotografií, příznaky Pick/Reject a barevné štítky jsou bezpečně uloženy v profilu aplikace. Originální soubory na disku zůstávají 100% nedotčeny.",
            "ratingsCountPrefix": "Uloženo hodnocení:",
            "ratingsCountUnit": "fotografií",
            "ratingsCountUnit1": "fotografie",
            "ratingsCountUnit24": "fotografie",
            "thumbCacheTitle": "Mezipaměť náhledů fotografií (Thumbnail Cache)",
            "thumbCacheDesc": "Aplikace generuje ultra-lehké zmenšeniny (WebP) do mezipaměti pro bleskové procházení bez přetěžování paměti velkými 24MP soubory.",
            "clearThumbOnQuit": "Automaticky promazat náhledy při ukončení aplikace",
            "openCacheFolder": "Otevřít složku",
            "clearCacheBtn": "Promazat náhledy",
            "thumbCount1": "{{count}} náhled",
            "thumbCount24": "{{count}} náhledy",
            "thumbCount": "{{count}} náhledů",
            "thumbCalculating": "Zjišťuji velikost...",
            "cacheCleared": "Promazáno!",
            "openCacheFolderTitle": "Otevřít složku s náhledy ve správci souborů",
            "resetTitle": "Obnovit výchozí nastavení",
            "resetDesc": "Vrátí předvolby vzhledu, jazyka a exportních pravidel do továrního stavu. Vaše hodnocení fotografií, fronta i soubory na disku zůstanou nedotčeny.",
            "resetButton": "Obnovit výchozí nastavení...",
            "loading": "Načítám stav databáze..."
        },
        "confirmReset": {
            "title": "Obnovit výchozí nastavení?",
            "desc": "Tato akce selektivně obnoví globální předvolby aplikace do továrního stavu.",
            "willResetTitle": "Co bude obnoveno do výchozího stavu:",
            "willResetList": [
                "Jazyk rozhraní (Čeština)",
                "Barevné téma (Systémové)",
                "Výchozí režim při spuštění (Rychlá konverze)",
                "Pravidla exportu (Kolize: Přejmenovat, Otevírání složky: Zapnuto)"
            ],
            "willKeepTitle": "Co zůstane 100% zachováno:",
            "willKeepList": [
                "Veškerá hodnocení fotografií (databáze zůstává nedotčena)",
                "Rozpracovaná fronta souborů v Rychlé konverzi",
                "Poslední otevřená složka i výběry v Prohlížeči fotografií",
                "Všechny vaše fotografie a exportované soubory na disku"
            ],
            "confirmBtn": "Obnovit nastavení",
            "cancelBtn": "Zrušit",
            "successToast": "Výchozí nastavení bylo úspěšně obnoveno."
        }
    },
    "browser": {
        "title": "Prohlížeč fotografií",
        "errors": {
            "folderNotFound": "Zadaná složka neexistuje nebo nebyla nalezena.",
            "permissionDenied": "K této složce nemáte dostatečná přístupová oprávnění.",
            "notADirectory": "Zadaná cesta není složka.",
            "cannotOpen": "Složku se nepodařilo otevřít."
        },
        "tree": {
            "title": "Složky",
            "openTooltip": "Zobrazit strom složek (Lightroom styl)",
            "closeTooltip": "Skrýt strom složek",
            "favorites": "Oblíbená místa & Disky",
            "noSubfolders": "Žádné podsložky",
            "loading": "Načítám...",
            "localDiskC": "Místní disk (C:)",
            "refreshTooltip": "Obnovit strom složek",
            "openDialogTooltip": "Vybrat jinou složku dialogem...",
            "searchPlaceholder": "Hledat složku...",
            "splitterTooltip": "Tažením myši upravte šířku stromu složek • Dvojklik pro reset"
        },
        "goToFolderTooltip": "Přejít do složky (Enter)",
        "go": "Přejít",
        "selectFolder": "Vybrat složku",
        "changeFolder": "Změnit složku",
        "upFolder": "O úroveň výš",
        "refresh": "Obnovit",
        "noFolderSelected": "Není vybrána žádná složka",
        "selectFolderHint": "Zvolte složku na disku pro prohlížení a hodnocení fotografií.",
        "emptyFolder": "Tato složka neobsahuje žádné podporované fotografie.",
        "loadingFolder": "Načítám složku...",
        "folderCount": "{{count}} fotografií",
        "folderCountSingular": "1 fotografie",
        "subfolders": "Podsložky",
        "views": {
            "grid": "Mřížka",
            "filmstrip": "Filmový pás"
        },
        "gridSize": "Velikost",
        "rating": "Hodnocení",
        "allRatings": "Všechna hodnocení",
        "starsFilter": "★ {{count}}+",
        "starsExact": "★ {{count}}",
        "filterRatingExact": "Zobrazit pouze fotografie s {{stars}} ★",
        "unrated": "Bez hodnocení",
        "ratePhoto": "Ohodnotit (0–5 hvězdiček)",
        "sort": {
            "label": "Řadit podle",
            "nameAsc": "Název (A → Z)",
            "nameDesc": "Název (Z → A)",
            "ratingDesc": "Hodnocení (nejvyšší)",
            "ratingAsc": "Hodnocení (nejnižší)",
            "flagDesc": "Příznak (Vybrat první)",
            "colorDesc": "Barevný štítek (Červená → Modrá)",
            "dateDesc": "Datum (nejnovější)",
            "dateAsc": "Datum (nejstarší)",
            "sizeDesc": "Velikost (největší)",
            "sizeAsc": "Velikost (nejmenší)"
        },
        "selection": {
            "selectedCount": "Vybráno: {{count}} / {{total}} ({{size}})",
            "selectAll": "Vybrat vše",
            "deselectAll": "Zrušit výběr",
            "invert": "Invertovat výběr",
            "selectByRating": "Vybrat s ★ {{count}}+",
            "confirmSelection": "Předat do Rychlé konverze ({{count}})",
            "confirmEmpty": "Nejprve označte alespoň jednu fotografii k exportu.",
            "selectionTransferred": "Do Rychlé konverze převedeno fotografií: {{count}}.",
            "selectionAlreadyQueued": "Vybrané fotografie už ve frontě jsou ({{count}}) – aktualizován jejich ořez.",
            "selectionTransferredPartly": "Do Rychlé konverze převedeno fotografií: {{count}} (už ve frontě: {{existing}})."
        },
        "preview": {
            "dimensions": "Rozlišení:",
            "fileSize": "Velikost:",
            "format": "Formát:",
            "date": "Datum:",
            "close": "Zavřít (Esc)",
            "prev": "Předchozí (←)",
            "next": "Následující (→)",
            "zoomIn": "Přiblížit (+)",
            "zoomOut": "Oddálit (-)",
            "zoomFit": "Přizpůsobit oknu",
            "zoom100": "100% velikost",
            "toggleSelect": "Vybrat / Odebrat (Mezerník)",
            "selectedBadge": "Vybráno",
            "selectAction": "Vybrat (Mezerník)",
            "cropActive": "Ořez aktivní",
            "cropRatio": "Ořez ({{ratio}})",
            "cropAction": "Ořez (C)",
            "cropTooltip": "Ořez fotografie (C) • Esc pro ukončení",
            "fullscreenTooltip": "Otevřít velký náhled / celá obrazovka ({{shortcut}})",
            "fullscreenShortcut": "Celá obrazovka ({{shortcut}})",
            "exitFullscreenShortcut": "Ukončit celou obrazovku ({{shortcut}})",
            "loadingPreview": "Načítám náhled...",
            "loadingFullRes": "Načítám fotografii ve vysokém rozlišení...",
            "cannotGenerate": "Náhled nelze vygenerovat",
            "cannotLoad": "Nelze načíst",
            "shortcutsBar": "P Vybrat • X Odmítnout • U Bez příznaku • 6–9 Barvy • 0–5 Hodnocení • Šipky ← → • Esc zavřít",
            "clearRatingTooltip": "Zrušit hodnocení (0)",
            "indexCounter": "({{current}} z {{total}})"
        },
        "exif": {
            "toggle": "EXIF",
            "title": "EXIF & Metadata",
            "copy": "Kopírovat",
            "copied": "Zkopírováno",
            "camera": "Fotoaparát",
            "lens": "Objektiv",
            "triangle": "Expoziční trojúhelník",
            "shutter": "Čas",
            "aperture": "Clona",
            "iso": "Citlivost",
            "focalLength": "Ohnisko",
            "noExif": "Tento soubor neobsahuje vložená EXIF metadata.",
            "openPanelTooltip": "Zobrazit EXIF metadata fotografie (I)",
            "closePanelTooltip": "Zavřít panel EXIF (I)",
            "copyTooltip": "Kopírovat metadata do schránky",
            "showInFolderTooltip": "Zobrazit soubor v Finderu / Průzkumníku",
            "selectPrompt": "Vyberte fotografii pro zobrazení EXIF metadat.",
            "reading": "Čtu EXIF z disku...",
            "dimensions": "Rozměry",
            "fileSize": "Velikost na disku",
            "modified": "Změněno",
            "captured": "Pořízeno",
            "exposureMode": "Režim expozice",
            "meteringMode": "Měření expozice",
            "exposureBias": "Korekce expozice",
            "whiteBalance": "Vyvážení bílé",
            "flash": "Blesk",
            "flashFired": "Vystřelil",
            "flashNotFired": "Nevystřelil",
            "colorSpace": "Barevný prostor",
            "pathLabel": "Cesta:",
            "copyLines": {
                "file": "Soubor:",
                "path": "Cesta:",
                "size": "Velikost:",
                "dimensions": "Rozměry:",
                "camera": "Fotoaparát:",
                "lens": "Objektiv:",
                "time": "Čas:",
                "aperture": "Clona:",
                "focal": "Ohnisko:",
                "date": "Datum pořízení:"
            },
            "programs": {
                "1": "Manuální (M)",
                "2": "Programová automatika (P)",
                "3": "Priorita clony (A / Av)",
                "4": "Priorita času (S / Tv)",
                "5": "Kreativní režim",
                "6": "Akční / Sport",
                "7": "Portrét",
                "8": "Krajina"
            },
            "metering": {
                "1": "Průměrové",
                "2": "Se zdůrazněným středem",
                "3": "Bodové (Spot)",
                "4": "Vícebodové (Multi-spot)",
                "5": "Maticové (Pattern / Matrix)",
                "6": "Částečné (Partial)"
            },
            "wb": {
                "auto": "Automatické (AWB)",
                "manual": "Manuální"
            }
        },
        "filters": {
            "title": "Filtrování",
            "flag": "Filtr příznaků",
            "flagAll": "Příznak: Vše",
            "flagPick": "Jen vybrané",
            "flagUnflagged": "Bez příznaku",
            "flagReject": "Jen odmítnuté",
            "color": "Filtr barevných štítků",
            "colorAll": "Barva: Vše",
            "colorNone": "Bez barvy",
            "crop": "Ořez",
            "cropAll": "Ořez: Vše",
            "cropWith": "S ořezem ✂",
            "cropWithout": "Bez ořezu",
            "orientation": "Orientace",
            "orientationAll": "Orientace: Vše",
            "orientationLandscape": "Na šířku ↔",
            "orientationPortrait": "Na výšku ↕",
            "orientationSquare": "Čtverec ⏹",
            "format": "Formát",
            "formatAll": "Formát: Vše",
            "filteredCount": "Zobrazeno {{count}} z {{total}} fotek",
            "clearFilters": "Zrušit filtry",
            "activeFiltersBadge": "Aktivní filtry"
        },
        "folderPathHint": "Klikněte pro zadání nebo vložení cesty ke složce (Enter pro načtení)",
        "pathInputPlaceholder": "Zadejte nebo vložte cestu ke složce...",
        "gridSizeSlider": "Živá velikost mřížky ({{size}}px) • Ctrl / ⌘ + kolečko myši",
        "formatOptionOther": "Ostatní",
        "dividerTitle": "Tažením myši upravte výšku filmového pásu • Dvojklik pro reset",
        "noFilterMatch": "Žádné fotografie neodpovídají zvoleným filtrům.",
        "showAll": "Zobrazit všechny",
        "selectOtherFolder": "Vybrat jinou složku",
        "subfoldersMore": "+ dalších {{count}}",
        "subfoldersLess": "Méně",
        "subfoldersShowMore": "Zobrazit dalších {{count}} podsložek",
        "subfoldersHideMore": "Skrýt další podsložky",
        "counters": {
            "selected": "Vybráno: {{count}} / {{total}}",
            "filtered": "Zobrazeno fotek: {{count}} / {{total}}",
            "total": "Celkem fotek: {{count}}",
            "totalSingular": "Celkem: 1 fotka"
        },
        "toasts": {
            "xmpWriteFailed": "Nepodařilo se zapsat hodnocení do souboru .xmp u „{{name}}“ ({{error}}). Hodnocení zůstává uložené v aplikaci; zkontrolujte, zda lze do složky zapisovat.",
            "folderOpened": "Otevřena složka: {{name}}",
            "selectAtLeastOne": "Nejprve vyberte alespoň jednu fotografii.",
            "folderReadError": "Chyba při čtení složky"
        },
        "hud": {
            "ratingNone": "Bez hodnocení",
            "ratingNoneMultiple": "Bez hodnocení (fotek: {{count}})",
            "ratingMultiple": "{{stars}} (fotek: {{count}})",
            "flagExportMarked": "✓ Označeno pro export",
            "flagExportUnmarked": "Odznačeno z exportu",
            "colorLabel": "● Štítek {{color}}",
            "colorLabelMultiple": "Štítek {{color}} (fotek: {{count}})",
            "colorLabelRemoved": "Štítek odstraněn",
            "colorLabelRemovedMultiple": "Štítek odstraněn (fotek: {{count}})",
            "flagCount": "{{flag}} (fotek: {{count}})"
        },
        "cards": {
            "doubleClickHint": "Dvojklik pro velký náhled",
            "checkboxTooltip": "Výběr pro export • Ctrl / ⌘ + klik pro výběr • Shift + klik pro rozsah",
            "colorLabel": "Barevný štítek: {{label}}",
            "crop": "Ořez: {{ratio}}",
            "cropDefault": "Vlastní",
            "pickToggleTooltip": "Vybraná fotografie (Vybrat) – kliknutím zrušíte",
            "rejectToggleTooltip": "Odmítnutá fotografie (Odmítnout) – kliknutím zrušíte"
        }
    },
    "onboarding": {
        "step1": {
            "badge": "Úvod",
            "title": "Vítejte ve WebPsize",
            "desc": "Příprava, komprese a optimalizace fotografií a obrázků pro web i sociální sítě. Fotky se neodesílají na cloud, aplikace je zpracuje offline.",
            "points": [
                "Původní soubory na disku zůstávají nedotčeny",
                "Offline zpracování, fotky se nikam neodesílají",
                "Komprese zmenší datový objem až o 80 %"
            ]
        },
        "step2": {
            "badge": "Rychlá konverze",
            "title": "Dávková optimalizace a export",
            "desc": "Přetáhněte fotografie nebo celé složky a jedním kliknutím připravte stovky snímků pro web.",
            "points": [
                "Export do více formátů najednou (WebP, AVIF, JPG, PNG) i komprese na cílovou velikost souboru v KB",
                "Vkládání snímků přímo ze schránky přes klávesovou zkratku (Cmd+V na Macu / Ctrl+V na Windows)",
                "Interaktivní náhled s lupou, porovnání před/po a odhadem úspory"
            ]
        },
        "step3": {
            "badge": "Prohlížeč fotografií",
            "title": "Třídění, hodnocení a výběr",
            "desc": "Bleskový prohlížeč tisíců snímků s hodnocením hvězdičkami a podporou metadat.",
            "points": [
                "Hodnocení 1–5 ★ okamžitě z klávesnice číslicemi 1 až 5 (0 = zrušit)",
                "Pasivní čtení i volitelný zápis hodnocení do doprovodných souborů .xmp",
                "Mezerníkem označte fotografie a tlačítkem „Předat do Rychlé konverze“ je pošlete k exportu"
            ]
        },
        "language": {
            "badge": "Jazyk",
            "title": "Vyberte jazyk · Choose your language",
            "desc": "Jazyk můžete kdykoliv změnit v Nastavení."
        },
        "setup": {
            "badge": "Nastavení",
            "title": "Nastavte si WebPsize podle sebe",
            "desc": "Vyberte, jak má aplikace fungovat. Vše se uloží hned a později to můžete změnit v Nastavení.",
            "theme": "Vzhled",
            "startMode": "Po spuštění otevřít",
            "layout": "Rozložení Rychlé konverze",
            "showRaw": "Zobrazovat RAW fotografie v prohlížeči",
            "showRawHint": "NEF, CR2, CR3, ARW, DNG a další surové snímky z fotoaparátů, dronů a mobilů",
            "restore": "Pokračovat tam, kde jste skončili",
            "restoreHint": "Prohlížeč po spuštění znovu otevře naposledy otevřenou složku",
            "writeXmp": "Ukládat hodnocení do souborů .xmp",
            "writeXmpHint": "Pro Lightroom a další programy. Vedle fotek vznikají malé soubory .xmp, fotky samotné se nemění."
        },
        "actions": {
            "start": "Začít",
            "skipToSetup": "Přeskočit k nastavení",
            "dontShowAgain": "Příště nezobrazovat",
            "skip": "Přeskočit",
            "back": "Zpět",
            "next": "Další",
            "done": "Rozumím",
            "startFast": "Rychlá konverze",
            "startBrowser": "Prohlížeč fotografií",
            "close": "Zavřít (Esc)"
        },
        "layoutChoice": {
            "title": "Výchozí rozložení Rychlé konverze:",
            "sideBySide": "Vedle sebe (3 sloupce)",
            "sideBySideDesc": "Náhled na celou výšku okna, fronta vpravo. Ideální pro portréty a širokoúhlé monitory.",
            "stacked": "Pod sebou (klasické)",
            "stackedDesc": "Náhled nahoře s nastavitelnou výškou, fronta souborů pod ním."
        }
    },
    "profiles": {
        "title": "Vlastní exportní profily",
        "subtitle": "Uložte si své oblíbené kombinace nastavení a aplikujte je jedním kliknutím.",
        "createTitle": "Uložit jako exportní profil",
        "editTitle": "Upravit exportní profil",
        "nameLabel": "Název profilu",
        "namePlaceholder": "např. E-shop produktovky 1200px",
        "enableSocialTemplate": "Přizpůsobit pro sociální sítě (ořez na plátno)",
        "enableSocialTemplateDesc": "Volitelné: nastaví pevný poměr plátna a rozlišení pro Instagram či Facebook",
        "settingsSummary": "Nastavení, která budou uložena:",
        "saveAsNew": "Uložit jako profil…",
        "saveChanges": "Uložit změny",
        "selected": "Aktivní profil",
        "unsavedChanges": "Neuložené změny",
        "savedBadge": "Uloženo",
        "revert": "Vrátit",
        "revertTooltip": "Vrátit nastavení zpět na původní hodnoty tohoto profilu",
        "unsavedModalTitle": "Neuložené změny v profilu",
        "unsavedModalDesc": "V profilu „{{name}}“ máte neuložené změny nastavení.",
        "unsavedModalHelp": "Přejete si provést uložení aktuálních změn do tohoto profilu před přepnutím, nebo změny zahodit?",
        "changedSettings": "Provedené změny",
        "discardChanges": "Zahodit změny",
        "saveAndContinue": "Uložit a pokračovat",
        "duplicate": "Duplikovat profil",
        "copyName": "{{name}} (kopie)",
        "duplicateTitle": "Duplikát profilu nelze vytvořit",
        "duplicateDesc": "Nastavení, které se pokoušíte uložit, je na 100 % totožné s již existujícím profilem „{{name}}“.",
        "duplicateHelp": "Vytváření duplicitních profilů se shodnými parametry není povoleno. Můžete použít stávající profil nebo upravit některé z nastavení (formát, rozměry, kvalitu, doostření či vodoznak).",
        "storageLabel": "Úložiště profilů",
        "storageHint": "uživatelská data aplikace",
        "delete": "Smazat profil",
        "deleteConfirm": "Opravdu chcete smazat profil „{{name}}“?",
        "deleteDesc": "Tento profil bude trvale odstraněn z nabídky uložených profilů.",
        "empty": "Zatím nemáte vytvořen žádný vlastní profil.",
        "apply": "Použít profil",
        "applied": "Vybráno",
        "import": "Importovat",
        "export": "Exportovat",
        "importTooltip": "Importovat profily ze záložního JSON souboru",
        "exportTooltip": "Exportovat všechny profily do záložního JSON souboru",
        "importSuccess": "Úspěšně importováno {{count}} profilů.",
        "importEmpty": "Nebyly nalezeny žádné profily k importu.",
        "importAllSkipped": "Všechny profily ({{skipped}}) již v aplikaci existují.",
        "exportSuccess": "Profily byly úspěšně exportovány.",
        "exportEmpty": "Nemáte žádné profily k exportu.",
        "exportError": "Chyba při exportu: {{message}}",
        "savedToast": "Profil „{{name}}“ byl úspěšně uložen.",
        "createdToast": "Profil „{{name}}“ byl úspěšně vytvořen.",
        "updatedToast": "Změny byly uloženy do profilu „{{name}}“.",
        "appliedToast": "Profil „{{name}}“ byl aktivován.",
        "deletedToast": "Profil byl smazán.",
        "errors": {
            "nameRequired": "Zadejte prosím název profilu.",
            "nameExists": "Profil s názvem „{{name}}“ již existuje. Zvolte prosím jiný název."
        },
        "targetBadge": "cíl {{size}} KB"
    },
    "crops": {
        "copy": "Kopírovat ořez",
        "copied": "Ořez zkopírován do schránky",
        "copyNone": "Vybraná fotografie nemá žádný ořez ke zkopírování.",
        "paste": "Vložit ořez na vybrané",
        "pasteNone": "Ve schránce není žádný zkopírovaný ořez.",
        "pasteConfirmTitle": "Přepsat existující ořezy?",
        "pasteConfirmDesc": "{{count}} z vybraných fotografií již má nastavený individuální výřez. Chcete jej přepsat zkopírovaným ořezem?",
        "pasteConfirmBtn": "Přepsat ořezy",
        "batchSuccess": "Ořez byl úspěšně aplikován (počet fotografií: {{count}}).",
        "batchNoneSelected": "Nejprve vyberte alespoň jednu fotografii."
    },
    "flags": {
        "title": "Příznak výběru",
        "pick": "Vybrat [P]",
        "unflag": "Bez příznaku [U]",
        "reject": "Odmítnout [X]",
        "pickShort": "Vybrat",
        "rejectShort": "Odmítnout",
        "unflagShort": "Bez příznaku",
        "batchPick": "Označit vybrané jako Vybrat [P]",
        "batchReject": "Označit vybrané jako Odmítnout [X]",
        "badgePick": "Vybraná fotografie (Vybrat)",
        "badgeReject": "Odmítnutá fotografie (Odmítnout)"
    },
    "colorLabels": {
        "title": "Barevný štítek",
        "red": "Červená [6]",
        "yellow": "Žlutá [7]",
        "green": "Zelená [8]",
        "blue": "Modrá [9]",
        "none": "Bez štítku",
        "redName": "Červená",
        "yellowName": "Žlutá",
        "greenName": "Zelená",
        "blueName": "Modrá",
        "batchTooltip": "Nastavit barevný štítek pro vybrané ({{count}})"
    },
    "filters": {
        "flag": "Filtr příznaků",
        "flagAll": "Příznak: Vše",
        "flagPick": "Jen vybrané",
        "flagUnflagged": "Bez příznaku",
        "flagReject": "Jen odmítnuté",
        "color": "Filtr barevných štítků",
        "colorAll": "Barva: Vše",
        "colorNone": "Bez barvy"
    },
    "fileList": {
        "skipped": "přeskočeno",
        "targetMet": "Cíl splněn (kvalita {{quality}}%)",
        "limitExceeded": "Limit překročen: {{newSize}} KB > {{targetSize}} KB",
        "targetBadge": "cíl",
        "limitBadge": "limit",
        "contextMenu": {
            "showInFinder": "Zobrazit ve Finderu",
            "showInExplorer": "Zobrazit v Průzkumníku",
            "removeFromQueue": "Odstranit z fronty"
        }
    }
};
