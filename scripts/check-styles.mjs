import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import postcss from 'postcss';

// Validate the CSS actually linked by the production HTML, not source class names.
const dist = resolve(process.argv[2] || 'dist');
const html = readFileSync(resolve(dist, 'index.html'), 'utf8');
const assets = [...html.matchAll(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/g)].map(match => match[1]);
assert.ok(assets.length, 'Production HTML must link a CSS asset');
const declarations = new Map();
for (const asset of assets) {
  const css = readFileSync(resolve(dist, asset.replace(/^\//, '')), 'utf8');
  postcss.parse(css).walkRules(rule => {
    for (const selector of rule.selectors) {
      const properties = declarations.get(selector) || new Set();
      rule.nodes.filter(node => node.type === 'decl').forEach(node => properties.add(node.prop));
      declarations.set(selector, properties);
    }
  });
}

const required = {
  '.flex': 'display',
  '.min-h-screen': 'min-height',
  '.max-w-md': 'max-width',
  '.text-3xl': 'font-size',
  '.auth-card': 'border-radius',
  '.bg-gradient-to-r': 'background-image',
  '.from-green-600': '--tw-gradient-from',
  '.auth-body': 'padding',
  '.auth-input': 'height',
  '.auth-submit': 'min-height',
  '.text-primary-600': 'color',
  '.grid': 'display',
};
const missing = Object.entries(required)
  .filter(([selector, property]) => !declarations.get(selector)?.has(property))
  .map(([selector]) => selector);
assert.equal(missing.length, 0, `Production CSS is missing required utilities: ${missing.join(', ')}. Check Tailwind source discovery and ignore rules.`);
console.log(`Production CSS verified: ${Object.keys(required).length} layout, theme and typography rules across ${assets.length} stylesheet(s).`);
