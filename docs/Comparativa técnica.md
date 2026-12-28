# Comparativa técnica: Google Maps vs OpenLayers

## Línea V3

| Aspecto | V3 Google | V3 Open |
|---|---|---|
| Motor cartográfico | Google Maps JavaScript API | OpenLayers 10 (UMD) |
| Mapa base Topo / Calles | Google Roadmap | Esri World Topo Map |
| Mapa base Satélite | Google Satellite | Esri World Imagery |
| Nombres de calles | Incluidos en mapa base | Capa `World_Transportation` (opcional) |
| Nombres de lugares y límites | Incluidos en mapa base | Capa `World_Boundaries_and_Places` |
| Activación de etiquetas | Implícita en el mapa base | Check condicional sobre la miniatura de Satélite |
| Carga de capas | KML + toGeoJSON + `map.data.addGeoJson` | KML + toGeoJSON + `ol.format.GeoJSON` + `ol.source.Vector` |
| Estilo de features | `map.data.setStyle` | `ol.style.Style` mediante `estiloFeature` |
| Popup | `google.maps.InfoWindow` | `ol.Overlay` con botón de cierre |
| Identificación por clic | `map.data.addListener('click')` | `map.on('singleclick')` + `forEachFeatureAtPixel` |
| Escala gráfica | `map.getCenter().lat()` + `map.getZoom()` | `ol.proj.toLonLat(view.getCenter())` + `view.getZoom()` |
| Cambio de mapa base | `map.setMapTypeId()` | `capaBase.setSource(new ol.source.XYZ(...))` |
| Limpiar mapa | `map.data.forEach/remove` | `map.removeLayer(layer)` por cada capa |
| Impresión | `google.maps.event.trigger` + `window.print()` | `map.updateSize()` + `window.print()` |
| Dependencia de clave API | Sí | No |
| Coste de mapas base | Sujeto a cuotas de Google Maps | Gratuito con atribución Esri |
| Licencia del código | MIT | MIT |
| Mismo DOM / CSS / acordeones | ✅ | ✅ |

## Línea V2

| Aspecto | V2 Google | V2 Open |
|---|---|---|
| Motor cartográfico | Google Maps JavaScript API | OpenLayers 10 (UMD) |
| Mapa base Topo / Calles | Google Roadmap | Esri World Topo Map |
| Mapa base Satélite | Google Satellite | Esri World Imagery |
| Nombres de calles y lugares | Incluidos en mapa base | Capas `World_Transportation` y `World_Boundaries_and_Places` (check en Satélite) |
| Carga de capas | KML + toGeoJSON + `map.data.addGeoJson` | KML + toGeoJSON + `ol.format.GeoJSON` + `ol.source.Vector` |
| Simbología | `map.data.setStyle` + Canvas | `ol.style.Style` + Canvas |
| Popup | `google.maps.InfoWindow` | `ol.Overlay` globo con anclaje por geometría y botón × |
| Pantalla completa | Fullscreen API + `google.maps.event.trigger(map,'resize')` | Fullscreen API + `map.updateSize()`; botón Exportar PDF solo en fullscreen |
| Exportación | `window.print()` | jsPDF con captura del canvas real de OpenLayers (alta resolución) |
| Limpiar mapa | `map.data.forEach/remove` | `map.removeLayer(layer)` por cada capa |
| Dependencia de clave API | Sí | No |
| Coste de mapas base | Sujeto a cuotas de Google Maps | Gratuito con atribución Esri |
| Licencia del código | MIT | MIT |
| Mismo DOM / CSS / acordeones / Fancybox / carrusel | ✅ | ✅ |