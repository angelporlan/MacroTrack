# MacroTrack - Dieta & Macros (PWA)

MacroTrack es una aplicación progresiva (PWA) optimizada para smartphones, diseñada para llevar un control estricto de tus macros y calorías diarias durante la fase de definición.

Está construida de forma nativa (Vanilla JS, HTML5, CSS3) empleando `ES Modules` nativos para conseguir tiempos de carga instantáneos, persistencia local (`localStorage`) y soporte offline sin necesidad de frameworks pesados o bundlers.

## 🚀 Cómo arrancar el proyecto

Dado que la aplicación utiliza **JavaScript ES Modules** (`<script type="module">`) y **Service Workers** (PWA), por restricciones de seguridad de los navegadores no puede ejecutarse simplemente abriendo el archivo `index.html` con doble clic (protocolo `file:///`).

Para que funcione correctamente, debes servirla a través de un servidor web local (`http://localhost`).

### La forma más rápida (Usando Python - Recomendado)
Si estás en macOS o Linux, tienes Python instalado por defecto. Simplemente abre tu terminal en esta misma carpeta y ejecuta:

```bash
python3 -m http.server 8080
```

Tras ejecutarlo, abre tu navegador web y dirígete a:
👉 **http://localhost:8080**

### Otras alternativas
Si prefieres usar Node.js / NPM, puedes usar la herramienta `serve`:
```bash
npx serve .
```
*(Y entrar a la URL que te indique, generalmente `http://localhost:3000`)*

## 📦 Estructura del Proyecto

* **`/css/styles.css`**: Sistema de diseño con variables, paleta morado/verde y estilos Glassmorphism.
* **`/js/store.js`**: Almacén reactivo de datos (LocalStorage), lógica matemática y Mock Data inicial.
* **`/js/ui.js`**: Controlador de renderizado, animaciones SVG y modales de formularios.
* **`/js/app.js`**: Orquestador principal e instalador del PWA Service Worker.
* **`manifest.json` y `service-worker.js`**: Ficheros encargados de permitir la instalación nativa en tu teléfono y el uso 100% offline (Stale-While-Revalidate).
* **`/icons/`**: Vectores SVG puros, sin pixelación, para los iconos de la app.
