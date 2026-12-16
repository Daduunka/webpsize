# WebPsize

**[Česky](#česky) · [English](#english)**

---

## Česky

Instalátory, aktualizace a zdrojový kód aplikace **WebPsize**.

- Web, stažení a nápověda: **https://webpsize.eu**
- Zpětná vazba (formulář): **https://forms.gle/XDEfeMZXMDMqc1k28**

### Funguje WebPsize offline?

**Ano.** Všechny fotky se zpracovávají jen ve vašem počítači a nikam se neodesílají.

Aplikace se k internetu připojí jen kvůli novým verzím:

- **Kontrola nové verze:** krátce po spuštění se aplikace jednou zeptá na soubor `https://webpsize.eu/verze.json`, jestli nevyšla novější verze. Nic se přitom neodesílá: žádné fotky, cesty k souborům ani osobní údaje. Kontrolu lze vypnout v *Nastavení → Obecné a vzhled → Kontrolovat nové verze*. Potom se aplikace k internetu nepřipojí vůbec.
- **Stažení aktualizace:** proběhne, jen když v okně s novou verzí kliknete na „Stáhnout a nainstalovat“. Instalátor se stáhne odsud z GitHubu a před instalací se ověří jeho kontrolní součet (SHA-512).
- **Odkazy** na web nebo podporu autora se otevřou v prohlížeči, jen když na ně kliknete.

**Jak si to ověřit:**

- Bez znalosti programování: vypněte internet a používejte aplikaci. Bude fungovat celá, jen nezjistí, jestli vyšla nová verze.
- V kódu: celé spojení s internetem je v souboru [`electron/updater.cjs`](electron/updater.cjs) (dvě volání `net.fetch`, řádky 103 a 136). Jinde v kódu žádné síťové spojení není.

### Zdrojový kód

Tento repozitář obsahuje zdrojový kód **verze 1.4.5**, tedy přesně ten, ze kterého jsou sestavené instalátory 1.4.5 pro macOS i Windows. Soubory ve složce `electron/` jsou bajt po bajtu stejné jako v instalátorech (uvnitř souboru `resources/app.asar`):

| Soubor | SHA-256 |
|---|---|
| `electron/main.cjs` | `5e4b5a0f586888caf5b19c4b1ebc5cf01d06bc7c082ae89d41f3d5cb8520194d` |
| `electron/preload.cjs` | `bd150be52bdac172139fe556e184625797e0b4b61631af05528413bc3146bdb8` |
| `electron/updater.cjs` | `c3af5b3f6a95b72edd7a1df2c6d294d61004be0e73fa27fb426c7f4365b17bf7` |
| `electron/filenameUtils.cjs` | `7c113e2b642a2c40029077e7a5a28fcf1e9bade8f24130857db51a519192dd24` |

**Kód je zveřejněný pouze k nahlédnutí.** Kopírovat, upravovat, šířit nebo z něj vytvářet vlastní aplikace je zakázáno, viz [LICENSE](LICENSE). Samotnou aplikaci WebPsize můžete zdarma používat.

Komentáře, issues ani pull requesty tu nejsou zapnuté. Připomínky a chyby prosím posílejte přes formulář.

---

## English

Installers, updates and source code of the **WebPsize** app.

- Website, downloads and help: **https://webpsize.eu/en/**
- Feedback (form): **https://forms.gle/XDEfeMZXMDMqc1k28**

### Does WebPsize work offline?

**Yes.** All photos are processed only on your computer and are never sent anywhere.

The app goes online only to check for and download new versions:

- **Checking for a new version:** shortly after startup, the app requests `https://webpsize.eu/verze.json` once to see whether a newer version is available. Nothing is sent: no photos, file paths or personal data. You can turn this off in *Settings → General & Appearance → Check for new versions*. The app then never goes online at all.
- **Downloading an update:** happens only if you click “Download and install” in the new-version window. The installer is downloaded from this GitHub repository, and its checksum (SHA-512) is verified before installation.
- **Links** to the website or to support the author open in your browser only when you click them.

**How to check this yourself:**

- No programming needed: turn off your internet connection and use the app. Everything works; it just cannot find out whether a new version is out.
- In the code: all network access is in [`electron/updater.cjs`](electron/updater.cjs) (two `net.fetch` calls, lines 103 and 136). There is no other network access anywhere in the code.

### Source code

This repository contains the source code of **version 1.4.5**, exactly the code the 1.4.5 installers for macOS and Windows were built from. The files in `electron/` are byte-for-byte identical to those inside the installers (in `resources/app.asar`); see the SHA-256 table in the Czech section above.

**The code is published for viewing only.** Copying, modifying, distributing it or building your own apps from it is prohibited; see [LICENSE](LICENSE). You are free to use the WebPsize app itself at no cost.

Comments, issues and pull requests are turned off. Please send suggestions and bug reports via the form.
