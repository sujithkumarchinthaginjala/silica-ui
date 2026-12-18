import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PRIMITIVES_TOKEN_BODY,
  SEMANTIC_TOKEN_BODY,
  ROOT_TOKENS_CSS
} from '../src/tokens/tokens.js';

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const srcTokensDir = resolve(rootDir, 'src', 'tokens');
const distDir = resolve(rootDir, 'dist');

mkdirSync(srcTokensDir, { recursive: true });
mkdirSync(distDir, { recursive: true });

const primitivesCss = `/* Generated from src/tokens/tokens.js — Tier 1 Primitives */\n:root {\n${PRIMITIVES_TOKEN_BODY}\n}\n`;
const semanticCss = `/* Generated from src/tokens/tokens.js — Tier 2 Semantic Tokens */\n:root {\n${SEMANTIC_TOKEN_BODY}\n}\n`;
const stylesCss = `/* Silica UI — Compiled Base Theme & Semantic Tokens */\n${ROOT_TOKENS_CSS}\n:root {\n  background-color: var(--sil-color-surface-canvas);\n  color: var(--sil-color-text-primary);\n  font-family: var(--sil-font-family-sans);\n}\n`;

writeFileSync(resolve(srcTokensDir, 'primitives.css'), primitivesCss, 'utf8');
writeFileSync(resolve(srcTokensDir, 'semantic.css'), semanticCss, 'utf8');
writeFileSync(resolve(srcTokensDir, 'styles.css'), stylesCss, 'utf8');
writeFileSync(resolve(distDir, 'tokens.css'), ROOT_TOKENS_CSS, 'utf8');
writeFileSync(resolve(distDir, 'styles.css'), stylesCss, 'utf8');

console.log('Emitted tokens.css and styles.css to src/tokens/ and dist/');
