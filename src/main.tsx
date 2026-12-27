import '@fontsource/jetbrains-mono/latin-500.css';
import '@fontsource/jetbrains-mono/latin-700.css';
import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-500.css';
import '@fontsource/inter/latin-600.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-800.css';
import '@fontsource/hind-siliguri/bengali-400.css';
import '@fontsource/hind-siliguri/bengali-500.css';
import '@fontsource/hind-siliguri/bengali-600.css';
import '@fontsource/hind-siliguri/bengali-700.css';
import '@fontsource/plus-jakarta-sans/latin-500.css';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-700.css';
import '@fontsource/plus-jakarta-sans/latin-800.css';
import '@fontsource/tiro-bangla/bengali-400.css';
import '@fontsource/playfair-display/latin-700.css';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

// Register offline Service Worker only on HTTP(S) origins with a PWA manifest (skip in standalone/WebIntoApp builds)
if (
  (window.location.protocol === 'http:' || window.location.protocol === 'https:') &&
  document.querySelector('link[rel="manifest"]')
) {
  registerSW({ immediate: true });
}

// Rely on CSS overscroll-behavior-y: none without non-passive touchmove preventDefault()
// so Android WebView never drops native scroll streams to a parent SwipeRefreshLayout.

createRoot(document.getElementById('root')!).render(<App />);
