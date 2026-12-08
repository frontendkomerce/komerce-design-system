import '@km-design-system/svelte/styles.css';
import '@km-design-system/svelte/fonts.css';
import '@km-design-system/docs-content/styles/docs.css';
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, {
  target: document.getElementById('app')!,
});
