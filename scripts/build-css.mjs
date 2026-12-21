import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PRIMITIVES_TOKEN_BODY,
  SEMANTIC_TOKEN_BODY,
  ROOT_TOKENS_CSS
} from '../src/tokens/tokens.js';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcTokensDir = resolve(rootDir, 'src', 'tokens');
const srcStylesDir = resolve(rootDir, 'src', 'styles');
const distDir = resolve(rootDir, 'dist');

mkdirSync(srcTokensDir, { recursive: true });
mkdirSync(distDir, { recursive: true });

const LAYER_ORDER = '@layer silica.base, silica.layout, silica.utilities;';

const baseRule = `@layer silica.base {
  *, *::before, *::after {
    box-sizing: border-box;
  }

  :root {
    background-color: var(--sil-color-surface-canvas);
    color: var(--sil-color-text-primary);
    font-family: var(--sil-font-family-sans);
  }
}`;

const primitivesCss = `/* Generated from src/tokens/tokens.js — Tier 1 Primitives */\n:root {\n${PRIMITIVES_TOKEN_BODY}\n}\n`;
const semanticCss = `/* Generated from src/tokens/tokens.js — Tier 2 Semantic Tokens */\n:root {\n${SEMANTIC_TOKEN_BODY}\n}\n`;
const stylesCss = `/* Silica UI — Compiled Base Theme & Semantic Tokens */\n${LAYER_ORDER}\n${ROOT_TOKENS_CSS}\n${baseRule}\n`;

const layoutCss = `${LAYER_ORDER}\n\n${readFileSync(resolve(srcStylesDir, 'layout.css'), 'utf8').trim()}\n`;
const utilitiesCss = `${LAYER_ORDER}\n\n${readFileSync(resolve(srcStylesDir, 'utilities.css'), 'utf8').trim()}\n`;
const allCss = `/* Silica UI — Full Styling Bundle (tokens + base + layout + utilities) */\n${LAYER_ORDER}\n\n${ROOT_TOKENS_CSS.trim()}\n\n${baseRule}\n\n${readFileSync(resolve(srcStylesDir, 'layout.css'), 'utf8').trim()}\n\n${readFileSync(resolve(srcStylesDir, 'utilities.css'), 'utf8').trim()}\n`;

writeFileSync(resolve(srcTokensDir, 'primitives.css'), primitivesCss, 'utf8');
writeFileSync(resolve(srcTokensDir, 'semantic.css'), semanticCss, 'utf8');
writeFileSync(resolve(srcTokensDir, 'styles.css'), stylesCss, 'utf8');

writeFileSync(resolve(distDir, 'tokens.css'), ROOT_TOKENS_CSS, 'utf8');
writeFileSync(resolve(distDir, 'styles.css'), stylesCss, 'utf8');
writeFileSync(resolve(distDir, 'layout.css'), layoutCss, 'utf8');
writeFileSync(resolve(distDir, 'utilities.css'), utilitiesCss, 'utf8');
writeFileSync(resolve(distDir, 'all.css'), allCss, 'utf8');

console.log('Emitted tokens.css, styles.css, layout.css, utilities.css, and all.css to dist/');
