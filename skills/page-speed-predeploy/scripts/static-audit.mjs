#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const rootArg = process.argv[2] || 'dist';
const root = path.resolve(process.cwd(), rootArg);
const reportPath = path.resolve(process.cwd(), 'page-speed-predeploy-static-report.md');

const exists = fs.existsSync(root);
const findings = [];
const pages = [];

function add(level, file, message, detail = '') {
  findings.push({ level, file, message, detail });
}

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', '.git', '.next', '.astro', '.cache'].includes(entry.name)) continue;
      files.push(...walk(full));
    } else {
      files.push(full);
    }
  }
  return files;
}

function rel(file) {
  return path.relative(process.cwd(), file).replaceAll('\\', '/');
}

function getAttr(tag, attr) {
  const re = new RegExp(`${attr}\\s*=\\s*["']([^"']+)["']`, 'i');
  const match = tag.match(re);
  return match?.[1] || '';
}

function hasAttr(tag, attr) {
  return new RegExp(`\\s${attr}(\\s|=|>)`, 'i').test(tag);
}

function extractJsonLd(html) {
  const blocks = [];
  const re = /<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = re.exec(html))) blocks.push(match[1].trim());
  return blocks;
}

function stripHtmlComments(input) {
  return input.replace(/<!--([\s\S]*?)-->/g, '');
}

function auditHtml(file) {
  const html = fs.readFileSync(file, 'utf8');
  const clean = stripHtmlComments(html);
  const fileRel = rel(file);
  pages.push(fileRel);

  if (!/<html[^>]+lang=["'][^"']+["']/i.test(clean)) {
    add('WARN', fileRel, 'Missing lang attribute on html element.');
  }

  if (!/<meta[^>]+name=["']viewport["'][^>]+content=/i.test(clean)) {
    add('FAIL', fileRel, 'Missing viewport meta tag.');
  }

  const titleMatch = clean.match(/<title>([\s\S]*?)<\/title>/i);
  if (!titleMatch || !titleMatch[1].trim()) {
    add('FAIL', fileRel, 'Missing or empty title tag.');
  } else if (titleMatch[1].trim().length > 65) {
    add('WARN', fileRel, `Title may be too long (${titleMatch[1].trim().length} chars).`);
  }

  const descMatch = clean.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']*)["'][^>]*>/i);
  if (!descMatch || !descMatch[1].trim()) {
    add('WARN', fileRel, 'Missing or empty meta description.');
  } else if (descMatch[1].trim().length > 165) {
    add('WARN', fileRel, `Meta description may be too long (${descMatch[1].trim().length} chars).`);
  }

  if (!/<link[^>]+rel=["']canonical["'][^>]+href=/i.test(clean)) {
    add('WARN', fileRel, 'Missing canonical link.');
  }

  const noindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(clean);
  if (noindex) {
    add('FAIL', fileRel, 'Page has noindex robots meta. Confirm this is intentional before deploy.');
  }

  const h1Count = (clean.match(/<h1\b/gi) || []).length;
  if (h1Count === 0) add('WARN', fileRel, 'No H1 found.');
  if (h1Count > 1) add('WARN', fileRel, `Multiple H1 elements found (${h1Count}).`);

  const imgTags = clean.match(/<img\b[^>]*>/gi) || [];
  imgTags.forEach((tag, index) => {
    const src = getAttr(tag, 'src') || getAttr(tag, 'data-src') || `image #${index + 1}`;
    const isSvg = /\.svg(\?|$)/i.test(src);
    if (!hasAttr(tag, 'width') || !hasAttr(tag, 'height')) {
      add('WARN', fileRel, `Image missing explicit width/height: ${src}`);
    }
    if (!hasAttr(tag, 'alt')) {
      add('WARN', fileRel, `Image missing alt attribute: ${src}`);
    }
    const earlyImage = index <= 1;
    if (earlyImage && /loading=["']lazy["']/i.test(tag)) {
      add('FAIL', fileRel, `Likely above-the-fold image is lazy-loaded: ${src}`);
    }
    if (earlyImage && !/fetchpriority=["']high["']/i.test(tag) && !isSvg) {
      add('WARN', fileRel, `Likely LCP image may need fetchpriority=high: ${src}`);
    }
    if (/\.(png|jpg|jpeg)(\?|$)/i.test(src) && !isSvg) {
      add('WARN', fileRel, `Raster image may need WebP/AVIF optimization: ${src}`);
    }
  });

  const scriptTags = clean.match(/<script\b(?![^>]*application\/ld\+json)[^>]*src=[^>]*><\/script>/gi) || [];
  scriptTags.forEach((tag) => {
    const src = getAttr(tag, 'src') || 'external script';
    if (!hasAttr(tag, 'defer') && !hasAttr(tag, 'async') && !/type=["']module["']/i.test(tag)) {
      add('WARN', fileRel, `Blocking script without defer/async/module: ${src}`);
    }
  });

  const inlineStyleImports = clean.match(/<style\b[^>]*>[\s\S]*?@import[\s\S]*?<\/style>/gi) || [];
  if (inlineStyleImports.length) {
    add('WARN', fileRel, 'CSS @import found in inline style. Prefer link/preload strategy.');
  }

  const bgImages = clean.match(/background-image\s*:\s*url\(/gi) || [];
  if (bgImages.length) {
    add('WARN', fileRel, 'CSS background-image found. Confirm critical hero/LCP image is not delayed by CSS discovery.');
  }

  const jsonLdBlocks = extractJsonLd(clean);
  if (jsonLdBlocks.length === 0) {
    add('WARN', fileRel, 'No JSON-LD structured data found. Add appropriate schema when useful.');
  }
  jsonLdBlocks.forEach((block, index) => {
    try {
      const parsed = JSON.parse(block);
      const graphs = Array.isArray(parsed?.['@graph']) ? parsed['@graph'] : [parsed];
      for (const item of graphs) {
        if (item && item['@context'] && item['@context'] !== 'https://schema.org') {
          add('WARN', fileRel, `JSON-LD block ${index + 1} uses non-standard @context: ${item['@context']}`);
        }
        if (item && !item['@type'] && !item['@graph']) {
          add('WARN', fileRel, `JSON-LD block ${index + 1} missing @type.`);
        }
      }
      const text = JSON.stringify(parsed);
      if (/"image"\s*:\s*"\//.test(text)) {
        add('WARN', fileRel, `JSON-LD block ${index + 1} may use relative image URL.`);
      }
      if (/"url"\s*:\s*"\//.test(text)) {
        add('WARN', fileRel, `JSON-LD block ${index + 1} may use relative URL.`);
      }
    } catch (error) {
      add('FAIL', fileRel, `Invalid JSON-LD block ${index + 1}.`, error.message);
    }
  });
}

if (!exists) {
  console.error(`Output folder not found: ${rootArg}`);
  process.exitCode = 1;
} else {
  const files = walk(root);
  const htmlFiles = files.filter((file) => file.endsWith('.html'));
  if (htmlFiles.length === 0) {
    add('FAIL', rel(root), 'No HTML files found in output folder.');
  } else {
    htmlFiles.forEach(auditHtml);
  }

  const largeAssets = files
    .filter((file) => /\.(js|css|png|jpg|jpeg|webp|avif|gif|mp4|webm)$/i.test(file))
    .map((file) => ({ file, size: fs.statSync(file).size }))
    .filter((asset) => asset.size > 300 * 1024)
    .sort((a, b) => b.size - a.size)
    .slice(0, 25);

  for (const asset of largeAssets) {
    const kb = Math.round(asset.size / 1024);
    const ext = path.extname(asset.file).toLowerCase();
    const level = ['.mp4', '.webm'].includes(ext) && asset.size > 1024 * 1024 ? 'WARN' : 'WARN';
    add(level, rel(asset.file), `Large asset: ${kb} KB.`);
  }
}

const failCount = findings.filter((f) => f.level === 'FAIL').length;
const warnCount = findings.filter((f) => f.level === 'WARN').length;
const passStatus = failCount ? 'FAIL' : warnCount ? 'PASS WITH WARNINGS' : 'PASS';

const lines = [];
lines.push('# Page Speed Predeploy Static Report');
lines.push('');
lines.push(`Status: **${passStatus}**`);
lines.push('');
lines.push(`Audited folder: \`${rootArg}\``);
lines.push(`HTML pages found: ${pages.length}`);
lines.push(`Failures: ${failCount}`);
lines.push(`Warnings: ${warnCount}`);
lines.push('');
if (pages.length) {
  lines.push('## Pages');
  for (const page of pages) lines.push(`- ${page}`);
  lines.push('');
}
lines.push('## Findings');
if (!findings.length) {
  lines.push('- No static issues found by this script. Run Lighthouse, PageSpeed Insights, Rich Results Test, and Search Console after deploy.');
} else {
  for (const f of findings) {
    lines.push(`- [${f.level}] ${f.file}: ${f.message}${f.detail ? ` (${f.detail})` : ''}`);
  }
}
lines.push('');
lines.push('## Notes');
lines.push('- This script performs static checks only.');
lines.push('- It does not measure real Core Web Vitals, network waterfalls, CPU long tasks, or Google rich result eligibility.');
lines.push('- Validate the final public URL with PageSpeed Insights, Google Rich Results Test, Schema Markup Validator, and Search Console.');

fs.writeFileSync(reportPath, lines.join('\n'));
console.log(lines.join('\n'));
console.log(`\nReport written to: ${reportPath}`);
if (failCount) process.exitCode = 2;
