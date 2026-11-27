import '@komerce-design/svelte/styles.css';
import '@komerce-design/svelte/fonts.css';
import '@komerce-design/docs-content/styles/docs.css';
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, {
  target: document.getElementById('app')!,
});
