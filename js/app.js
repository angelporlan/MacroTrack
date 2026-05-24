/* ==========================================================================
   MacroTrack Main Entry Point | Coordinador y Enrutador Reactivo
   ========================================================================== */

import { store } from './store.js';
import { uiManager } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Inicializar el motor de renderizado de la UI
  uiManager.init();

  // 2. Vincular reactividad: cualquier cambio en el almacén (Store)
  // forzará una actualización inmediata del contenido de la pantalla activa.
  store.subscribe(() => {
    uiManager.render();
  });

  // 3. Registro del Service Worker para capacidades offline e instalación PWA
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      // Registramos el SW desde el path raíz de la aplicación
      navigator.serviceWorker.register('service-worker.js')
        .then(registration => {
          console.log('MacroTrack SW: Registrado correctamente en el ámbito:', registration.scope);
        })
        .catch(error => {
          console.log('MacroTrack SW: Registro fallido:', error);
        });
    });
  }
});
