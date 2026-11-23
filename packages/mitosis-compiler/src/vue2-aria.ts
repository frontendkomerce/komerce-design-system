import { appendNamedImport } from './click-outside.js';

/**
 * Vue 2 removes an attribute bound to `false`, so `aria-expanded={false}` disappears instead of
 * announcing "collapsed" (a combobox without aria-expanded is invalid). Every `:aria-*` binding
 * goes through `ariaState`, which keeps `false` as the string "false" and still omits
 * `null`/`undefined`.
 */
const ARIA_BINDING_RE = /(\s:aria-[\w-]+=")([^"]*)(")/g;

export function wrapVue2AriaBindings(code: string): string {
  const end = code.lastIndexOf('</template>');
  if (end < 0) return code;
  const template = code.slice(0, end);
  const wrapped = template.replace(ARIA_BINDING_RE, '$1ariaState($2)$3');
  if (wrapped === template) return code;
  let script = appendNamedImport(code.slice(end), './utils', ['ariaState']);
  script = /data\(\)\s*\{\s*return\s*\{/.test(script)
    ? script.replace(/(data\(\)\s*\{\s*return\s*\{)/, '$1 ariaState,')
    : script.replace(/(export\s+default\s*\{)/, '$1\n  data() {\n    return { ariaState };\n  },');
  return wrapped + script;
}
