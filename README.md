# Atlas Cartográfico Web V2 — Edición Open Source (OpenLayers)

**Plantilla cartográfica modular y personalizable**  
**Autor:** Javier Aparicio García  
**Estado:** paridad funcional con V2 (Google Maps), sin dependencias de Google.

## Descripción

Esta versión conserva la interfaz, los estilos, los acordeones, las ventanas modales (Fancybox), el carrusel, las tarjetas temáticas, la pantalla completa y la exportación a PDF de V2, pero sustituye Google Maps JavaScript API por **OpenLayers 10** y los mapas base por servicios gratuitos de **Esri**:

- **Mapa (Topo):** Esri `World_Topo_Map`
- **Satélite:** Esri `World_Imagery`
- **Etiquetas (lugares y límites):** Esri `World_Boundaries_and_Places`
- **Etiquetas (nombres de calles):** Esri `World_Transportation`

No requiere clave de API ni tiene coste por cuota. Los mapas base se cargan con atribución visible.

## Funcionalidades

- Visor con mapas base Mapa y Satélite (selector compacto flotante en la esquina superior izquierda).
- Navegación por acordeones jerárquicos de hasta **tres niveles** (el HTML de ejemplo usa dos, la lógica soporta tres).
- Activación y desactivación de capas KML.
- Visualización de puntos, líneas y polígonos.
- Interpretación de estilos, colores e iconos KML.
- Procesamiento de iconos en Canvas con tintado, contorno y caché.
- Ventanas emergentes (popup globo) con tabla de atributos o lista de propiedades; botón de cierre; anclaje a la geometría (pin, cuadrado, línea).
- Acordeones, ventanas modales Fancybox, carrusel y tarjetas temáticas.
- Modo de pantalla completa con reorganización de la interfaz.
- Botón **Limpiar Mapa** que desactiva capas, contrae acordeones, restablece vista y mapa base.
- **Exportar PDF** mediante jsPDF: disponible **solo en pantalla completa** para garantizar alta resolución; captura el canvas real de OpenLayers y descarga el PDF sin usar el diálogo de impresión del navegador.
- Check condicional de **etiquetas (nombres de calles)**: aparece en el panel de mapa base y se habilita solo en Satélite.

## Tecnologías

- HTML5, CSS3 y JavaScript clásico.
- OpenLayers 10 (UMD).
- jQuery 3.7.1 y jQuery UI 1.13.2.
- Fancybox 5.0.
- toGeoJSON 0.16.0.
- jsPDF 2.5.1.
- KML como formato de entrada.

## Estructura del proyecto

```text
v2-open/
├── index.html
├── assets/
├── css/
│   ├── main.css
│   ├── accordion.css
│   ├── map-ui.css
│   ├── modals-frascos.css
│   └── print.css
├── js/
│   ├── config/
│   │   ├── map-config.js
│   │   └── kml-layers.js
│   ├── map/
│   │   ├── kml-styles.js
│   │   ├── kml-loader.js
│   │   └── map-init.js
│   ├── ui/
│   │   ├── accordion.js
│   │   ├── fullscreen.js
│   │   ├── reset-map.js
│   │   ├── print-map.js
│   │   └── modals.js
│   └── app.js
└── data/