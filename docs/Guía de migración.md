# Guía de migración: V2 Google Maps → V2 OpenLayers

## Resumen

La migración conserva el DOM, los estilos, la arquitectura modular (`config/`, `map/`, `ui/`, `app.js`), Fancybox, el carrusel, las tarjetas y la pantalla completa; sustituye el motor cartográfico (Google Maps → OpenLayers 10), los mapas base (Esri gratuitos) y la impresión (`window.print()` → jsPDF).

## Mapa de migración por módulo

| Módulo | Acción | Notas |
|---|---|---|
| `index.html` | Quitar API Google; añadir OpenLayers 10 y jsPDF; botón Exportar PDF; casillas con `data-kml-id` e `id` único; selector compacto de mapa base dentro de `#map` | DOM de acordeones, tarjetas, carrusel y footer se conserva |
| `config/map-config.js` | Añadir `MAPAS_BASE`, `CAPA_LUGARES`, `CAPA_TRANSPORTE`, estado compartido de OpenLayers y `crossOrigin: 'anonymous'` | `MAP_CONFIG`, `PROPIEDADES_IGNORADAS_POPUP` y `ALIAS_CAMPOS_POPUP` se conservan |
| `config/kml-layers.js` | Sin cambios estructurales | Solo actualizar rutas a los KML reales |
| `map/kml-styles.js` | `resolverIconoConColor` devuelve `{ url, scale, anchor, size }`; añadir `olIconFromConfig`; conservar Canvas, tintado y caché | Eliminar `google.maps.Size`/`Point` |
| `map/kml-loader.js` | `map.data.addGeoJson` → `ol.format.GeoJSON().readFeatures` + `ol.source.Vector` + `ol.layer.Vector`; visibilidad con `layer.setVisible`; verificación de `response.ok`; `sincronizarCasillas` | Conservar las dos rutas y la asignación secuencial de estilos |
| `map/map-init.js` | Reescribir con `ol.Map`, `ol.View`, `ol.Overlay` globo (anclaje a la geometría, offset dinámico, botón ×), `singleclick`, `estiloFeature`, `cambiarMapaBase`, selector compacto y check de etiquetas; `pixelRatio` alto | Mantener `MAP_CONFIG` y el popup de atributos (description/alias/filtro) |
| `ui/accordion.js` | Sin cambios | jQuery + DOM |
| `ui/fullscreen.js` | `map.updateSize()`; mostrar/ocultar botón Exportar PDF | El resto de la reorganización de interfaz se conserva |
| `ui/reset-map.js` | `limpiar_mapa()` con OpenLayers (`map.removeLayer`, `ol.proj.fromLonLat`, `view.setCenter/setZoom`, `cambiarMapaBase('roadmap')`); resetear UI del selector y check | Cierre de popup con `setPosition(undefined)` + `display: none` |
| `ui/print-map.js` | Sustituir `window.print()` por captura del canvas real + jsPDF (A4 horizontal, proporción respetada, espera de frames) | Botón visible solo en pantalla completa |
| `ui/modals.js` | Sin cambios | Fancybox |
| `app.js` | Sin cambios | Inicializa acordeones y modales |
| CSS | `map-ui.css`: selector compacto, popup globo, botón oculto en normal, controles OL; `print.css` como respaldo | `main.css`, `accordion.css`, `modals-frascos.css` sin cambios |

## Lecciones aprendidas

- Los `<canvas>` internos de OpenLayers no se redimensionan automáticamente al cambiar el layout de impresión: `window.print()` deja franjas blancas o mapa vacío. La solución robusta es capturar el canvas real de OpenLayers y generar el PDF con jsPDF.
- Para que `canvas.toDataURL()` no falle por "tainted canvas", todas las fuentes de teselas de Esri deben cargarse con `crossOrigin: 'anonymous'` (también al cambiar de mapa base).
- `rendercomplete` en OpenLayers 10 no siempre se dispara si no hay teselas nuevas pendientes; es más fiable `map.renderSync()` + una pequeña espera de frames antes de capturar.
- En pantalla completa el canvas tiene alta resolución y proporción más cercana a la hoja A4; por eso el botón Exportar PDF se muestra solo en ese modo.
- Para que el popup no tape el pin y quede anclado a la geometría: `anchor: [0.5, 1]` para pines, `[0.5, 0.5]` para iconos centrados, y cálculo dinámico del offset vertical según el alto del icono.
- Los IDs duplicados del HTML de V2 se resuelven con `data-kml-id` e `id` único, más `sincronizarCasillas()` para mantener coherentes las casillas que apuntan a la misma capa.