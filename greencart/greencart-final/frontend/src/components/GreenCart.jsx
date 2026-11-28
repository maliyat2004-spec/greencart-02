import { useEffect } from 'react';
import { loadScript } from '../loadScript.js';

// Mounts the Green Cart pages (home, shop, product, cart, checkout, payment,
// order tracking, profile, farmer and admin dashboards) into #app.
// js/app.js draws the pages and talks to the Express API (/api) for MySQL data.
let started = false;

export default function GreenCart() {
  useEffect(() => {
    if (started) return;
    started = true;
    loadScript('/js/photos.js').then(() => loadScript('/js/app.js'));
  }, []);

  return <div id="app" className="app" />;
}
