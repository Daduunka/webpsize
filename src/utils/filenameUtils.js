/**
 * Utility functions for output filename formatting, token replacement,
 * web optimization (slugify/clean), and OS-safe filename sanitization.
 */

/**
 * Remove Czech and other Unicode diacritics / accents.
 */
export function removeDiacritics(str) {
  if (!str || typeof str !== 'string') return '';
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/**
 * Sanitize filename to ensure it is valid on Windows, macOS, and Linux.
 * Removes forbidden characters: \ / : * ? " < > | and control chars.
 */
export function sanitizeFilename(str) {
  if (!str || typeof str !== 'string') return 'image';

  // Replace forbidden OS characters with a safe hyphen
  let sanitized = str.replace(/[\\/:*?"<>|]/g, '-');

  // Strip control characters
  sanitized = sanitized.replace(/[\x00-\x1f\x80-\x9f]/g, '');

  // Collapse multiple consecutive hyphens or underscores
  sanitized = sanitized.replace(/-{2,}/g, '-').replace(/_{2,}/g, '_');

  // Remove leading and trailing spaces, dots, and hyphens
  sanitized = sanitized.trim().replace(/^[.-]+|[.-]+$/g, '');

  return sanitized || 'image';
}

/**
 * Clean and optimize a filename for the web:
 * - Removes diacritics
 * - Converts to lowercase
 * - Replaces spaces and non-alphanumeric chars with hyphens
 * - Collapses consecutive hyphens
 */
export function slugifyForWeb(str) {
  if (!str || typeof str !== 'string') return 'image';

  const clean = removeDiacritics(str).toLowerCase();
  const slug = clean
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^[_-]+|[_-]+$/g, '');

  return slug || 'image';
}

export function normalizeTemplateTokens(template = '{name}') {
  if (!template || typeof template !== 'string') return '{name}';
  return template
    .replace(/\{(název|nazev)\}/gi, '{name}')
    .replace(/\{(šířka|sirka)\}/gi, '{width}')
    .replace(/\{(výška|vyska)\}/gi, '{height}')
    .replace(/\{(formát)\}/gi, '{format}')
    .replace(/\{(datum)\}/gi, '{date}')
    .replace(/\{(počítadlo|pocitadlo|číslo|cislo)\}/gi, '{counter}')
    .replace(/\{(kvalita)\}/gi, '{quality}');
}

export function localizeTemplateTokens(template = '{name}', lang = 'cs') {
  if (!template || typeof template !== 'string') return lang === 'cs' ? '{název}' : '{name}';
  if (lang === 'cs') {
    return template
      .replace(/\{name\}/gi, '{název}')
      .replace(/\{width\}/gi, '{šířka}')
      .replace(/\{height\}/gi, '{výška}')
      .replace(/\{format\}/gi, '{formát}')
      .replace(/\{date\}/gi, '{datum}')
      .replace(/\{(counter|pocitadlo|cislo|číslo)\}/gi, '{počítadlo}')
      .replace(/\{quality\}/gi, '{kvalita}');
  } else {
    return template
      .replace(/\{(název|nazev)\}/gi, '{name}')
      .replace(/\{(šířka|sirka)\}/gi, '{width}')
      .replace(/\{(výška|vyska)\}/gi, '{height}')
      .replace(/\{formát\}/gi, '{format}')
      .replace(/\{datum\}/gi, '{date}')
      .replace(/\{(počítadlo|pocitadlo|číslo|cislo)\}/gi, '{counter}')
      .replace(/\{kvalita\}/gi, '{quality}');
  }
}

/**
 * Format base filename based on template and metadata tokens.
 *
 * Supported tokens:
 * - {name}    : Original base filename (without extension)
 * - {width}   : Final target width in px
 * - {height}  : Final target height in px
 * - {format}  : Output format extension (webp, jpg, png, avif)
 * - {date}    : Current date in YYYY-MM-DD
 * - {counter} : 1-based sequential counter
 */
export function formatFilenameBase(templateOrOptions = '{name}', maybeOptions = {}) {
  let opts = {};
  if (typeof templateOrOptions === 'string') {
    opts = { ...maybeOptions, template: templateOrOptions };
  } else if (typeof templateOrOptions === 'object' && templateOrOptions !== null) {
    opts = { ...templateOrOptions };
  }

  const {
    originalName = '',
    template = '{name}',
    targetWidth,
    width,
    targetHeight,
    height,
    outExt,
    format,
    counter = 1,
    date = new Date(),
    quality = 80,
    webOptimization = false
  } = opts;

  const finalWidth = targetWidth !== undefined ? targetWidth : width;
  const finalHeight = targetHeight !== undefined ? targetHeight : height;
  const finalExt = outExt || format || 'webp';

  // Extract baseName without extension
  const cleanOriginal = String(originalName || '').trim();
  const lastDot = cleanOriginal.lastIndexOf('.');
  const baseName = lastDot > 0 ? cleanOriginal.substring(0, lastDot) : (cleanOriginal || 'image');

  // Format date as YYYY-MM-DD
  let dateStr = '';
  try {
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}/.test(date)) {
      dateStr = date.substring(0, 10);
    } else {
      const d = date instanceof Date && !isNaN(date.getTime()) ? date : new Date();
      dateStr = d.toISOString().split('T')[0];
    }
  } catch {
    dateStr = new Date().toISOString().split('T')[0];
  }

  const cleanTemplate = (template && typeof template === 'string' && template.trim()) ? template.trim() : '{name}';
  const counterStr = counter !== undefined ? String(counter).padStart(2, '0') : '01';

  // Replace tokens (both EN and CZ variants supported)
  let formatted = cleanTemplate
    .replace(/\{(name|nazev|název)\}/gi, baseName)
    .replace(/\{(width|sirka|šířka)\}/gi, finalWidth ? String(finalWidth) : '')
    .replace(/\{(height|vyska|výška)\}/gi, finalHeight ? String(finalHeight) : '')
    .replace(/\{(format|formát)\}/gi, finalExt.replace(/^\./, ''))
    .replace(/\{(date|datum)\}/gi, dateStr)
    .replace(/\{(counter|pocitadlo|počítadlo|cislo|číslo)\}/gi, counterStr)
    .replace(/\{(quality|kvalita)\}/gi, String(quality || 80));

  if (webOptimization) {
    formatted = slugifyForWeb(formatted);
  } else {
    formatted = sanitizeFilename(formatted);
  }

  return formatted || 'image';
}

/**
 * Generate full output filename including extension.
 */
export function formatOutputFilename(templateOrOptions = '{name}', maybeOptions = {}) {
  let opts = {};
  if (typeof templateOrOptions === 'string') {
    opts = { ...maybeOptions, template: templateOrOptions };
  } else if (typeof templateOrOptions === 'object' && templateOrOptions !== null) {
    opts = { ...templateOrOptions };
  }

  const base = formatFilenameBase(opts);
  const outExt = opts.outExt || opts.format || 'webp';
  const ext = outExt.replace(/^\./, '').toLowerCase();
  return `${base}.${ext}`;
}

/**
 * Generate preview of output filename for UI display.
 */
export function getFilenamePreview(templateOrOptions = '{name}', webOpt = false, fmt = 'webp') {
  let opts = {};
  if (typeof templateOrOptions === 'string') {
    opts = {
      template: templateOrOptions,
      webOptimization: webOpt,
      format: fmt
    };
  } else if (typeof templateOrOptions === 'object' && templateOrOptions !== null) {
    opts = { ...templateOrOptions };
  }

  const {
    template = '{name}',
    webOptimization = false,
    sampleName = 'Dovolena Leto 2026',
    sampleWidth = 1920,
    sampleHeight = 1080,
    format = 'webp',
    counter = 1
  } = opts;

  return formatOutputFilename({
    originalName: sampleName,
    template,
    targetWidth: sampleWidth,
    targetHeight: sampleHeight,
    outExt: format === 'jpeg' ? 'jpg' : format,
    counter,
    webOptimization
  });
}
