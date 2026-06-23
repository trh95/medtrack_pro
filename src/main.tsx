import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (typeof window !== 'undefined') {
  const origError = console.error;
  console.error = function(...args) {
    if (args.length > 0 && typeof args[0] === 'string' && (
      args[0].includes('[vite] failed to connect') ||
      args[0].includes('websocket') ||
      args[0].includes('WebSocket')
    )) {
      return;
    }
    origError.apply(console, args);
  };

  const origWarn = console.warn;
  console.warn = function(...args) {
    if (args.length > 0 && typeof args[0] === 'string' && (
      args[0].includes('[vite] failed to connect') ||
      args[0].includes('websocket') ||
      args[0].includes('WebSocket')
    )) {
      return;
    }
    origWarn.apply(console, args);
  };

  window.addEventListener('error', (e) => {
    if (e.message && (
      e.message.includes('websocket') ||
      e.message.includes('WebSocket') ||
      e.message.includes('vite') ||
      e.message.includes('Script error') ||
      e.message.includes('Script error.')
    )) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  }, true);
  window.addEventListener('unhandledrejection', (e) => {
    const msg = e.reason && (e.reason.message || String(e.reason));
    if (msg && (
      msg.includes('websocket') ||
      msg.includes('WebSocket') ||
      msg.includes('vite') ||
      msg.includes('Script error')
    )) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  }, true);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
