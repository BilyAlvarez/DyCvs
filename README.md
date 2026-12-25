# DyCvs

Generador de hojas de vida con vista previa en vivo, nueve plantillas profesionales y exportación a PDF y Word. Funciona en móvil, tablet y escritorio, en español e inglés, con modo claro y oscuro.

## Demo

[https://bilyalvarez.github.io/DyCVs/](https://bilyalvarez.github.io/DyCvs/)

La demo es estática: guarda los borradores en el navegador y exporta con la impresión del navegador o en JSON. El PDF y el Word del servidor están disponibles al ejecutar el backend.

## Funciones

- **Pantalla de inicio:** crear un CV nuevo, partir de un ejemplo, importar un JSON (subiendo el archivo o pegando el contenido), ver las plantillas y seguir con los borradores. El buscador de borradores está en la barra superior.
- **Borradores con nombre** guardados en el navegador, con buscador (ignora mayúsculas y acentos), miniatura, renombrar, duplicar y eliminar. Se muestran cinco y el resto con «Ver más».
- **Preferencias** de idioma y tema guardadas en el navegador.
- **Vista previa en vivo** en formato A4, con zoom y ajuste automático al ancho disponible.
- **Nueve plantillas:** Moderno, Elegante, Clásico (blanco y negro, apta para ATS), Minimalista, Ejecutivo, Compacto, Creativo, Técnico y Cronológico. Todas comparten el mismo marcado y se definen en `frontend/src/templates.ts` y `backend/services/templates.js`.
- **Datos de ejemplo** siempre con marcadores estándar (`Bily Álvarez`, `000 000 0000`, `000-0000000-0`, `Empleo 1`, `Empresa 1`), nunca datos reales ni aleatorios.
- **Ocho paletas** y colores personalizados, con aviso de contraste según WCAG (4.5:1).
- **Tres tipografías:** sans serif, serif y monoespaciada.
- **Creación paso a paso** con campos obligatorios por paso, y **edición por pestañas** con flechas cuando no caben en pantalla.
- **Máscaras** para teléfono, documento de identidad, años, correo y direcciones web, con ejemplos en cada campo.
- **Invertir colores** principal y acento con un botón.
- **Avisos y confirmaciones** en notificaciones y ventanas modales.
- **Progreso del CV:** porcentaje de completitud y marca en cada sección terminada.
- **Listas ordenables:** experiencia, formación, habilidades, idiomas y certificaciones se pueden subir, bajar y eliminar.
- **Validación** de correo, teléfono y direcciones web al salir del campo.
- **Deshacer y rehacer** (datos y diseño) con los botones o con Ctrl+Z y Ctrl+Y (o Ctrl+Shift+Z).
- **Guardado automático** en el navegador, con indicador de estado.
- **Importar y exportar** los datos en JSON, para hacer copias o pasar el CV a otro equipo.
- **CV de ejemplo** para empezar rápido.
- **Exportación:**
  - impresión del navegador o guardar como PDF, sin servidor;
  - PDF generado en el servidor, idéntico a la vista previa;
  - Word (.docx) editable.
- **Iconos** de Bootstrap Icons.
- **Metadatos** para buscadores y redes sociales (Open Graph, Twitter, JSON-LD), manifiesto web e iconos para instalar en el móvil.
- **Accesibilidad:** navegación por teclado, etiquetas ARIA, foco visible, enlace para saltar al contenido y respeto de `prefers-reduced-motion`.

## Diseño adaptable

| Ancho | Distribución |
|---|---|
| Menos de 1024 px (móvil y tablet) | Una columna y barra inferior con **Editar**, **Diseño** y **Vista previa** |
| De 1024 a 1319 px | Editor y vista previa fija lado a lado |
| 1320 px o más | Índice de secciones con progreso, editor y vista previa |

La interfaz usa unidades `dvh` y respeta las zonas seguras de los móviles (`env(safe-area-inset-bottom)`).

## Estructura

```
DynamicCVs/
├── frontend/                React 18 + Vite 5 + TypeScript
│   ├── public/              favicon
│   ├── src/
│   │   ├── components/
│   │   │   ├── design/      panel de plantilla, tipografía y paleta
│   │   │   ├── editor/      formulario, asistente y campos de cada sección
│   │   │   ├── layout/      barra superior, índice y pestañas
│   │   │   ├── preview/     CV y panel de vista previa con zoom
│   │   │   └── ui/          campo, menú, avisos, iconos y listas
│   │   ├── i18n/            textos en español e inglés
│   │   ├── state/           historial (deshacer) y media queries
│   │   ├── styles/          tokens, interfaz y estilos del CV
│   │   └── utils/           API, almacenamiento, formato y completitud
│   └── tests/               unitarias e integración (Vitest)
├── backend/                 Express + Puppeteer + docx
│   ├── services/            PDF, Word, normalización y etiquetas
│   ├── src/                 app y servidor
│   └── tests/               API y renderizado (node:test)
└── .github/workflows/ci.yml
```

El PDF del servidor usa la misma hoja de estilos que la vista previa (`frontend/src/styles/cv.css`), así que lo que se ve es lo que se descarga.

## Requisitos

- Node.js 20 o superior.
- Para el PDF del servidor, Chrome o Chromium. Puppeteer descarga el suyo al instalar; si la instalación bloquea ese paso, indica uno ya instalado con `PUPPETEER_EXECUTABLE_PATH`.

## Inicio rápido

Backend (puerto 3000):

```bash
cd backend
npm install
npm start
```

Frontend (puerto 5173):

```bash
cd frontend
npm install
npm run dev
```

Abre http://localhost:5173. En desarrollo, Vite redirige `/api` al backend, así que no hace falta configurar CORS. Para verlo en el móvil dentro de la misma red, usa la dirección «Network» que muestra Vite.

## Variables de entorno

| Variable | Dónde | Uso | Por defecto |
|---|---|---|---|
| `VITE_API_URL` | frontend | URL base del backend; vacía, se ocultan PDF y Word del servidor | `/api` |
| `VITE_BASE` | frontend | Ruta base del sitio (`/DynamicCVs/` en GitHub Pages) | `/` |
| `BACKEND_URL` | frontend (Vite) | Destino del proxy `/api` | `http://localhost:3000` |
| `PORT` | backend | Puerto del servidor | `3000` |
| `CORS_ORIGIN` | backend | Orígenes permitidos, separados por comas | todos |
| `PUPPETEER_EXECUTABLE_PATH` | backend | Navegador para generar el PDF | el de Puppeteer |
| `CV_CSS_PATH` | backend | Ruta alternativa a `cv.css` | `../frontend/src/styles/cv.css` |

Hay ejemplos en `frontend/.env.example` y `backend/.env.example`.

## Scripts

| Carpeta | Comando | Qué hace |
|---|---|---|
| frontend | `npm run dev` | Servidor de desarrollo |
| frontend | `npm run build` | Comprueba tipos y genera `dist/` |
| frontend | `npm run typecheck` | Solo comprueba tipos |
| frontend | `npm test` | Pruebas con Vitest |
| backend | `npm start` | Inicia la API |
| backend | `npm test` | Pruebas con node:test y supertest |

## API

| Método | Ruta | Cuerpo | Respuesta |
|---|---|---|---|
| GET | `/health` | | `{ "status": "ok" }` |
| POST | `/generate/pdf` | `{ data, paleta, settings }` | `application/pdf` |
| POST | `/generate/word` | `{ data, paleta, settings }` | `.docx` |

`settings` admite `plantilla` (`moderno`, `elegante` o `clasico`), `tipografia` (`sans`, `serif` o `mono`) e `idioma` (`es` o `en`). El nombre del archivo se forma con el nombre de la persona, por ejemplo `CV-valentina-rojas.pdf`.

El servidor limpia y limita los datos recibidos, acepta solo colores hexadecimales, escapa el HTML y genera el PDF con JavaScript desactivado y sin acceso a red. El navegador se reutiliza entre peticiones y se cierra al detener el servidor.

## Despliegue en GitHub Pages

El workflow `.github/workflows/pages.yml` prueba, compila y publica el frontend en cada push a `main` que toque `frontend/`, o a mano desde la pestaña Actions. Para activarlo, en **Settings → Pages** elige **Source: GitHub Actions**.

## Datos y privacidad

Los borradores y las preferencias se guardan solo en el `localStorage` del navegador. El servidor, si se usa, recibe los datos únicamente al descargar un PDF o Word y no los almacena. Los datos guardados por versiones anteriores se migran solos al abrir la aplicación.
