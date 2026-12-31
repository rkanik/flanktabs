import React from 'react';
import ReactDOM from 'react-dom/client';
import { SpaceNavigatorApp } from './components/SpaceNavigatorApp';
import { applyDocumentTheme, prefersOsDark } from './utils/shellTheme';
import './index.css';

function syncNavigatorTheme(): void
{
  const dark = prefersOsDark();
  applyDocumentTheme({
    dark,
    shellBase: dark ? '#0d1117' : '#ffffff',
    tinted: false,
  });
}

syncNavigatorTheme();
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', syncNavigatorTheme);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SpaceNavigatorApp />
  </React.StrictMode>,
);
