import Vue from 'vue';
import '@km-design-system/vue2/styles.css';
import '@km-design-system/vue2/fonts.css';
import '@km-design-system/docs-content/styles/docs.css';
import bootstrap4Css from './probe-v0/hostile/bootstrap-4.css?raw';
import tw2UtilitiesCss from './probe-v0/hostile/tailwind-v2-utilities.css?raw';
import App from './App.vue';

function setupProbeStylesheets(pathname) {
  const match = pathname.replace(/\/+$/, '').match(/^\/vue2\/probe\/(clean|hostile)$/);
  if (!match) return;
  const mode = match[1];
  document.body.setAttribute('data-v0-probe', mode);

  if (mode === 'hostile') {
    const firstStyleNode = document.head.firstChild;
    const prependStyle = (id, cssText) => {
      const style = document.createElement('style');
      style.id = id;
      style.textContent = cssText;
      document.head.insertBefore(style, firstStyleNode);
    };
    prependStyle('hostile-bootstrap-4', bootstrap4Css);
    prependStyle('hostile-tailwind-v2', tw2UtilitiesCss);
    prependStyle('hostile-html-14px', 'html { font-size: 14px; }');
  }
}

setupProbeStylesheets(window.location.pathname);

new Vue({
  render: (h) => h(App),
}).$mount('#app');
