import '@komerce-design/svelte/styles.css';
import '@komerce-design/svelte/fonts.css';
import './styles/main.css';
import { mount } from 'svelte';
import App from './App.svelte';

mount(App, {
  target: document.getElementById('app')!,
});
