# Historial de cambios | Atlas Cartográfico Web V2 Open

Formato inspirado en *Keep a Changelog*: Añadido / Cambiado / Corregido / Verificado / Pendiente.

## [V2 Open — paridad funcional con V2 Google]

### Añadido
- Migración del motor cartográfico de Google Maps a OpenLayers 10 (UMD).
- Mapas base gratuitos de Esri: `World_Topo_Map` y `World_Imagery`, sin API key.
- Capas de etiquetas de Esri: `World_Boundaries_and_Places` y `World_Transportation`.
- Selector compacto de mapa base (`Mapa base ▾`) flotante en la esquina superior izquierda, con panel desplegable y check condicional de etiquetas.
- Popup globo con flecha inferior, botón de cierre `×` y anclaje a la geometría (pin, cuadrado, línea) mediante cálculo dinámico de offset.
- Exportación a PDF con jsPDF (A4 horizontal), disponible solo en pantalla completa, con captura del canvas real de OpenLayers y `pixelRatio` alto.
- Función `sincronizarCasillas()` para mantener coherentes las casillas con el mismo `data-kml-id`.

### Cambiado
- `index.html`: eliminada la API de Google Maps; añadidos OpenLayers 10 (CSS+JS) y jsPDF; casillas con `data-kml-id` e `id` único; botón **Exportar PDF** oculto en modo normal.
- `config/map-config.js`: añadidos `MAPAS_BASE`, `CAPA_LUGARES`, `CAPA_TRANSPORTE`, `mapaBaseActivo`, `capaBase`, `capaLugares`, `capaTransporte`, `CENTRO_INICIAL`, `ZOOM_INICIAL`, `crossOrigin: 'anonymous'`.
- `map/kml-styles.js`: `resolverIconoConColor` devuelve config simple `{ url, scale, anchor, size }`; se añade `olIconFromConfig`.
- `map/kml-loader.js`: carga KML con `ol.format.GeoJSON().readFeatures`, `ol.source.Vector`, `ol.layer.Vector`; visibilidad con `layer.setVisible`; dos rutas (inicial y reactivación); verificación de `response.ok`.
- `map/map-init.js`: mapa OpenLayers con `pixelRatio`, `ol.Overlay` para popup, `singleclick` con `forEachFeatureAtPixel`, `estiloFeature`, `cambiarMapaBase`, selector compacto y check de etiquetas.
- `ui/fullscreen.js`: `map.updateSize()` en lugar de `google.maps.event.trigger`; mostrar/ocultar botón Exportar PDF según pantalla completa.
- `ui/reset-map.js`: `limpiar_mapa()` con OpenLayers (`map.removeLayer`, `ol.proj.fromLonLat`, `view.setCenter/setZoom`, `cambiarMapaBase('roadmap')`) y restablecimiento de UI.
- `ui/print-map.js`: exportación a PDF con jsPDF a partir del canvas real de OpenLayers; espera de frames para teselas; sin `window.print()`.
- `css/map-ui.css`: estilos del selector compacto, popup globo, botón de exportar oculto en modo normal y controles OpenLayers.

### Corregido
- IDs HTML duplicados (`101`, `103`) mediante `data-kml-id` e `id` único.
- Popup que se cerraba al hacer clic dentro: resuelto con `stopEvent: true` y botón `×`.
- Popup descentrado respecto al icono: coordenada de anclaje en la geometría, no en el clic, y offset dinámico según tipo/ancla.
- Popup tapando el pin: `anchor: [0.5, 1]` para pines y cálculo de offset vertical.
- Impresión con franjas blancas y baja resolución: sustituido `window.print()` por captura del canvas + jsPDF, y `pixelRatio` alto en `ol.Map`.
- Canvas "tainted" al exportar: `crossOrigin: 'anonymous'` en todas las fuentes de Esri (incluido `cambiarMapaBase`).
- Errores `google is not defined`, `map.getCenter is not a function`, `infowindow.close is not a function`: eliminados al migrar los módulos 4, 5 y 6.

### Verificado
- Mapa Topo/Imagery y cambio entre ambos con el selector compacto.
- Check de etiquetas en Satélite y deshabilitado en Topo.
- Carga de KML reales (`desarenadores`, `albergues`, `cauces`) con iconos, líneas y polígonos.
- Popup globo anclado a la geometría, con tabla HTML o lista de propiedades.
- Pantalla completa con reorganización y botón Exportar PDF visible solo en ese modo.
- Exportación a PDF en alta resolución, sin franjas y con proporción correcta.
- Limpiar Mapa con restablecimiento completo de capas, UI, mapa base y check.
- Fancybox, tarjetas y carrusel operativos.

### Pendiente
- Rediseño de paleta CSS con identidad visual JAGeo&Web (se realizará en V4).
- Evolución V4: medición, búsqueda, creación de entidades, importación multiformato, panel administrativo, app móvil.