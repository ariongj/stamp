import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/inter-tight';
import '@fontsource-variable/archivo/wdth.css';
import './index.css';
import App from './App';
import { BRAND, BRAND_CHANGED } from './config/brand';
import { useDb } from './store/db';

// A personalised link was opened (config/personalise.ts): demo data that already exists takes over the new identity.
if (BRAND_CHANGED) {
  const apply = () =>
    useDb.getState().updateSettings({ companyName: BRAND.name, legalName: BRAND.name, brandColor: BRAND.color, instagram: `https://www.instagram.com/${BRAND.handle}/` });
  if (useDb.persist.hasHydrated()) apply();
  else useDb.persist.onFinishHydration(apply);
}

// A tab that was open during an update asks for page files that no longer exist: load the new version (once).
window.addEventListener('vite:preloadError', (e) => {
  try {
    if (Date.now() - Number(sessionStorage.getItem('reloaded') ?? 0) < 20_000) return;
    sessionStorage.setItem('reloaded', String(Date.now()));
  } catch {
    return;
  }
  e.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
