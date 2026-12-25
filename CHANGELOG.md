# Cambios

## 2.0.0

### Interfaz

- Rediseño completo y adaptable a móvil, tablet y escritorio.
- Barra inferior en móvil con Editar, Diseño y Vista previa.
- Índice de secciones con porcentaje de completitud en pantallas grandes.
- Vista previa A4 fija, con zoom y ajuste automático.
- Modo oscuro (sistema, claro u oscuro).
- Menú de exportación y menú de opciones en lugar de la fila de botones.
- Avisos y confirmaciones en notificaciones y ventanas modales, sin `alert` ni `confirm`.
- Pantalla de inicio con bienvenida, buscador, borradores y plantillas.
- Creación paso a paso y edición por pestañas, con flechas de desplazamiento.
- Iconos de Bootstrap Icons y colores sólidos.
- Logo e iconos de la aplicación.

### Funciones

- Nueve plantillas con nombres descriptivos: Moderno, Elegante, Clásico, Minimalista, Ejecutivo, Compacto, Creativo, Técnico y Cronológico.
- Datos de ejemplo con marcadores estándar en lugar de datos realistas.
- Importar un CV subiendo el archivo JSON o pegando su contenido.
- Borradores con nombre: buscar, renombrar, duplicar y eliminar; cinco visibles y «Ver más».
- Preferencias de idioma y tema guardadas.
- Campos obligatorios por paso y máscaras de teléfono, documento, años, correo y web.
- Botón para invertir los colores principal y acento.
- Campo de LinkedIn.
- Deshacer y rehacer, con atajos de teclado.
- Indicador de guardado automático.
- Importar y exportar los datos en JSON.
- CV de ejemplo y opción de empezar de cero.
- Reordenar y eliminar elementos de cada lista.
- Validación de correo, teléfono y direcciones web.
- Contador de caracteres en el resumen.
- Competencias separadas por comas.

### Exportación

- El PDF del servidor usa la misma hoja de estilos que la vista previa.
- El PDF y el Word respetan el idioma y la plantilla elegidos e incluyen todas las secciones.
- El Word usa viñetas reales y fechas alineadas a la derecha.
- El nombre del archivo se forma con el nombre de la persona.
- Corregido el PDF corrupto con Puppeteer 25.

### Publicación

- Metadatos para buscadores y redes sociales, manifiesto web, robots.txt y sitemap.
- Despliegue automático en GitHub Pages en modo estático.

### Calidad

- Identificadores estables en las listas, lo que elimina el aviso de React por claves duplicadas.
- Migración automática de los datos guardados por la versión anterior.
- La URL del backend se configura con `VITE_API_URL` y se usa un proxy de Vite en desarrollo.
- Validación y saneamiento de datos en el servidor, PDF sin JavaScript ni acceso a red, navegador reutilizado y respuestas de error en JSON.
- Más pruebas: 26 en el frontend y 9 en el backend.
- Integración continua con GitHub Actions.

## 1.0.0

- Formulario con vista previa, dos plantillas, paletas, i18n y exportación a PDF y Word.
