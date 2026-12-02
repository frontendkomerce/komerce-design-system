/**
 * Vue 2 removes an attribute bound to `false`, so `aria-expanded={false}` disappears instead of
 * announcing "collapsed" (a combobox without aria-expanded is invalid). Every `:aria-*` binding
 * goes through `ariaState`, which keeps `false` as the string "false" and still omits
 * `null`/`undefined`.
 */
export function ariaState<T>(value: T): T | 'false' {
  return (value as unknown) === false ? 'false' : value;
}

const ARIA_BINDING_RE = /(\s:aria-[\w-]+=")([^"]*)(")/g;
const VUE2_ARIA_HELPER = `const ariaState = (value: any) => (value === false ? 'false' : value);\n`;

export function wrapVue2AriaBindings(code: string): string {
  const end = code.lastIndexOf('</template>');
  if (end < 0) return code;
  const template = code.slice(0, end);
  const wrapped = template.replace(ARIA_BINDING_RE, '$1ariaState($2)$3');
  if (wrapped === template) return code;
  let script = code.slice(end);
  if (!/\bconst\s+ariaState\b/.test(script)) {
    script = script.replace(/(<script[^>]*>\s*\n)/, `$1${VUE2_ARIA_HELPER}`);
  }
  script = /data\(\)\s*\{\s*return\s*\{/.test(script)
    ? script.replace(/(data\(\)\s*\{\s*return\s*\{)/, '$1 ariaState,')
    : script.replace(/(export\s+default\s*\{)/, '$1\n  data() {\n    return { ariaState };\n  },');
  return wrapped + script;
}
