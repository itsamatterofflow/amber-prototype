import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { states } from './seed/index.js';
import { load, reset, save } from './utils/storage.js';
import './styles/tokens.css';
import './styles/base.css';
import './components/components.css';

if (import.meta.env.DEV) {
  // QA hook for scripts/qa/*: window.__app.seed('novel')
  window.__app = { seed: (id) => save(states[id].build()), reset, load };
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
