import Vue from 'vue';
import './styles/main.css';
import v0StylesCss from '@komerce-design/vue2/styles.css?raw';
import bootstrap4Css from './probe-v0/hostile/bootstrap-4.css?raw';
import tw2UtilitiesCss from './probe-v0/hostile/tailwind-v2-utilities.css?raw';
import App from './App.vue';

function setupProbeStylesheets(pathname) {
  const match = pathname.replace(/\/+$/, '').match(/^\/vue2\/probe\/(clean|hostile)$/);
  if (!match) return;
  const mode = match[1];

  // Remove the docs app's global Tailwind v4 stylesheet so only V0 contract CSS (+ hostile CSS in hostile mode) applies
  document.querySelectorAll('link[rel="stylesheet"], style').forEach((el) => el.remove());

  const inject = (id, cssText) => {
    const style = document.createElement('style');
    style.id = id;
    style.textContent = cssText;
    document.head.appendChild(style);
  };

  if (mode === 'hostile') {
    inject('hostile-bootstrap-4', bootstrap4Css);
    inject('hostile-tailwind-v2', tw2UtilitiesCss);
    inject('hostile-html-14px', 'html { font-size: 14px; }');
  }

  inject('kd-v0-styles', v0StylesCss);
}

setupProbeStylesheets(window.location.pathname);

new Vue({
  render: (h) => h(App),
}).$mount('#app');
