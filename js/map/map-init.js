/* ==========================================================
   MAP-INIT.JS V2 Open — Inicialización del mapa con OpenLayers
   ==========================================================
   Sustituye en V2:
     - google.maps.Map
     - google.maps.InfoWindow
     - map.data.setStyle
     - map.data.addListener('click')
   Conserva:
     - MAP_CONFIG, PROPIEDADES_IGNORADAS_POPUP, ALIAS_CAMPOS_POPUP
     - Estilo global de features
     - Popup con descripción <table> o lista de propiedades
     - Compatibilidad con ui/fullscreen.js, ui/reset-map.js, ui/print-map.js
   Añade:
     - Mapa base conmutable (Esri Topo / Imagery) + capas de etiquetas
     - Popup adaptable con botón de cierre y ajuste al viewport
   ========================================================== */

function iniciar_mapa() {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', iniciar_mapa_real);
    } else {
        iniciar_mapa_real();
    }
}

function iniciar_mapa_real() {
    // ----------------------------------------------------------
    // 1. CAPA BASE (Esri World Topo Map por defecto)
    // ----------------------------------------------------------
    capaBase = new ol.layer.Tile({
        source: new ol.source.XYZ({
            url: MAPAS_BASE.roadmap.url,
            attributions: MAPAS_BASE.roadmap.attributions,
            crossOrigin: 'anonymous'
        }),
        zIndex: 0
    });

    capaLugares = new ol.layer.Tile({
        source: new ol.source.XYZ({
            url: CAPA_LUGARES.url,
            attributions: CAPA_LUGARES.attributions,
            crossOrigin: 'anonymous'
        }),
        visible: false,
        zIndex: 1,
        maxZoom: 15
    });

    capaTransporte = new ol.layer.Tile({
        source: new ol.source.XYZ({
            url: CAPA_TRANSPORTE.url,
            attributions: CAPA_TRANSPORTE.attributions,
            crossOrigin: 'anonymous'
        }),
        visible: false,
        zIndex: 2,
        maxZoom: 19
    });

    // ----------------------------------------------------------
    // 3. MAPA OPENLAYERS
    // ----------------------------------------------------------
    map = new ol.Map({
        target: 'map',
        pixelRatio: Math.max(window.devicePixelRatio || 1, 2),
        layers: [capaBase, capaTransporte, capaLugares],
        view: new ol.View({
            center: ol.proj.fromLonLat([MAP_CONFIG.lng, MAP_CONFIG.lat]),
            zoom: MAP_CONFIG.zoom,
            maxZoom: 19
        }),
        controls: ol.control.defaults.defaults({
            attributionOptions: { collapsible: true }
        })
    });

    // ----------------------------------------------------------
    // 4. POPUP (globo anclado al punto, con flecha inferior)
    //    - positioning: 'bottom-center' → el cuerpo sube por encima del punto
    //    - flecha CSS debajo del globo → el ícono queda visible
    //    - botón × en esquina superior derecha
    //    - clics dentro no se propagan al mapa (stopEvent: true)
    // ----------------------------------------------------------
    var popupEl = document.createElement('div');
    popupEl.id = 'ol-popup';
    popupEl.style.cssText =
        'position:relative;' +
        'background:#ffffff;' +
        'border:1px solid #b5b5b5;' +
        'border-radius:6px;' +
        'padding:8px 10px;' +
        'font-family:Arial,Helvetica,sans-serif;' +
        'font-size:12px;' +
        'min-width:220px;' +
        'max-width:min(440px, 92vw);' +
        'box-shadow:0 4px 12px rgba(0,0,0,.2);' +
        'display:none;' +
        'cursor:default;' +
        'box-sizing:border-box;';

    // Flecha inferior (triángulo) que apunta al ícono
    var popupFlecha = document.createElement('div');
    popupFlecha.className = 'ol-popup-flecha';
    popupFlecha.style.cssText =
        'position:absolute;' +
        'left:50%;' +
        'bottom:-9px;' +
        'transform:translateX(-50%);' +
        'width:0;height:0;' +
        'border-left:9px solid transparent;' +
        'border-right:9px solid transparent;' +
        'border-top:9px solid #ffffff;' +
        'filter:drop-shadow(0 2px 1px rgba(0,0,0,.15));' +
        'pointer-events:none;' +
        'z-index:1;';

    var popupClose = document.createElement('button');
    popupClose.type = 'button';
    popupClose.innerHTML = '&times;';
    popupClose.style.cssText =
        'position:absolute;top:4px;right:6px;width:22px;height:22px;line-height:20px;' +
        'text-align:center;font-size:18px;font-weight:bold;color:#555;' +
        'background:rgba(255,255,255,.9);border:1px solid #ccc;border-radius:4px;' +
        'cursor:pointer;padding:0;z-index:2;';
    popupClose.addEventListener('click', function () {
        popupEl.style.display = 'none';
        infowindow.setPosition(undefined);
    });

    var popupContenido = document.createElement('div');
    popupContenido.id = 'ol-popup-contenido';
    popupContenido.style.cssText =
        'padding-right:22px;' +
        'max-height:65vh;' +
        'overflow-y:auto;' +
        'overflow-x:hidden;';

    popupEl.appendChild(popupFlecha);
    popupEl.appendChild(popupClose);
    popupEl.appendChild(popupContenido);

    infowindow = new ol.Overlay({
        element: popupEl,
        positioning: 'bottom-center',
        offset: [0, -2],
        stopEvent: true,
        autoPan: {
            animation: { duration: 250 },
            margin: 20
        }
    });
    map.addOverlay(infowindow);

    // ----------------------------------------------------------
    // 5. CLIC EN FEATURE → mostrar popup
    //    Conserva la lógica de V2:
    //      - description con <table> tal cual
    //      - propiedades filtradas por PROPIEDADES_IGNORADAS_POPUP
    //      - alias por ALIAS_CAMPOS_POPUP
    // ----------------------------------------------------------
    map.on('singleclick', function (evt) {
        var feature = map.forEachFeatureAtPixel(evt.pixel, function (f) {
            return f;
        });

        if (!feature) {
            popupEl.style.display = 'none';
            infowindow.setPosition(undefined);
            return;
        }

        var contenidoHtml = '<div style="max-height:250px;overflow-y:auto;">';
        var tieneDatos = false;

        var descripcion = feature.get('description');
        if (descripcion && descripcion.indexOf('<table') >= 0) {
            contenidoHtml += descripcion;
            tieneDatos = true;
        }

        var props = feature.getProperties();
        Object.keys(props).forEach(function (prop) {
            if (PROPIEDADES_IGNORADAS_POPUP.indexOf(prop) !== -1) return;
            if (prop === 'geometry' || prop === 'description') return;
            var val = props[prop];
            if (val === null || val === undefined || val === '') return;

            var nombreVisible = ALIAS_CAMPOS_POPUP[prop] || prop;
            contenidoHtml += '<strong>' + nombreVisible + ':</strong> ' + val + '<br>';
            tieneDatos = true;
        });

        if (!tieneDatos && descripcion) {
            contenidoHtml += descripcion;
            tieneDatos = true;
        }

        if (!tieneDatos) {
            contenidoHtml += '<em>No hay información adicional disponible.</em>';
        }

        contenidoHtml += '</div>';

        popupContenido.innerHTML = contenidoHtml;
        popupEl.style.transform = '';
        popupEl.style.display = 'block';

        // ---- Coordenada de anclaje: la de la feature, no la del clic ----
        var geom = feature.getGeometry();
        var coordAncla = evt.coordinate;
        if (geom) {
            var tipoGeom = geom.getType();
            if (tipoGeom === 'Point') {
                coordAncla = geom.getCoordinates();
            } else if (tipoGeom === 'Polygon' || tipoGeom === 'MultiPolygon') {
                coordAncla = ol.extent.getCenter(geom.getExtent());
            } else if (tipoGeom === 'LineString' || tipoGeom === 'MultiLineString') {
                coordAncla = geom.getClosestPoint(evt.coordinate);
            }
        }

        // ---- Calcular offset según el tipo de geometría y tamaño del icono ----
        var offsetY = -2; // mínimo para líneas y polígonos

        if (geom && geom.getType() === 'Point') {
            var estiloPunto = estiloFeature(feature);
            if (estiloPunto && estiloPunto.getImage && estiloPunto.getImage()) {
                var imgStyle = estiloPunto.getImage();
                var sizePx = (typeof imgStyle.getSize === 'function') ? imgStyle.getSize() : null;
                var scale = (typeof imgStyle.getScale === 'function') ? imgStyle.getScale() : 1;
                var anchor = (typeof imgStyle.getAnchor === 'function') ? imgStyle.getAnchor() : null;

                if (sizePx) {
                    var altoIcono = sizePx[1] * scale;
                    if (anchor && anchor[1] === sizePx[1]) {
                        // Ancla en la base (pines): sube todo el alto del pin
                        offsetY = -(altoIcono + 2);
                    } else {
                        // Ancla centrada (cuadrado, círculo): sube la mitad
                        offsetY = -(altoIcono / 2 + 2);
                    }
                }
            }
        }

        infowindow.setOffset([0, offsetY]);
        infowindow.setPosition(coordAncla);
    });


    // ----------------------------------------------------------
    // 6. ESCALA / EVENTOS DE VISTA
    //    (en V2 no hay barra de escala gráfica, pero dejamos
    //     el gancho por si se añade después)
    // ----------------------------------------------------------
    // map.on('moveend', ...);

    // ----------------------------------------------------------
    // 7. CONECTAR SELECTOR DE MAPA BASE + CHECK ETIQUETAS
    // ----------------------------------------------------------
    conectarSelectorMapaBase();
    conectarCheckEtiquetas();

    console.log('[V2 Open] Mapa OpenLayers inicializado. Mapa base:', mapaBaseActivo);


}

/* ==========================================================
   AJUSTE DEL POPUP AL VIEWPORT
   Centra el popup dentro del área visible del mapa
   ========================================================== */
function ajustarPopupDentroDelMapa() {
    // El posicionamiento se gestiona con autoPan del ol.Overlay.
    // No aplicamos translate ni cambiamos la coordenada.
    // (Función conservada por compatibilidad con llamadas existentes.)
}

/* ==========================================================
   ESTILO DE FEATURES (equivalente a map.data.setStyle de V2)
   La usa kml-loader.js al crear cada ol.layer.Vector
   ========================================================== */
function estiloFeature(feature) {
    var geom = feature.getGeometry();
    if (!geom) return null;
    var tipo = geom.getType();

    // ---- PUNTOS ----
    if (tipo === 'Point') {
        var icono = feature.get('icon') || feature.get('marker-symbol');
        if (icono) {
            var urlIcono = (typeof icono === 'object' && icono.url) ? icono.url : icono;
            var esPin = /refugio|pin|marcador/i.test(urlIcono);
            return new ol.style.Style({
                image: new ol.style.Icon({
                    src: urlIcono,
                    scale: 1,
                    anchor: esPin ? [0.5, 1] : [0.5, 0.5],
                    crossOrigin: 'anonymous'
                })
            });
        }
        return new ol.style.Style({
            image: new ol.style.Circle({
                radius: 6,
                fill: new ol.style.Fill({ color: feature.get('fill') || '#EF9A49' }),
                stroke: new ol.style.Stroke({ color: '#333', width: 1 })
            })
        });
    }

    // ---- LÍNEAS ----
    if (tipo === 'LineString' || tipo === 'MultiLineString') {
        var strokeColor = feature.get('strokeColor') || feature.get('stroke') || '#666666';
        var strokeWidth = parseFloat(feature.get('stroke-width'));
        if (isNaN(strokeWidth) || strokeWidth < 1) strokeWidth = 2.5;
        var strokeOpacity = parseFloat(feature.get('stroke-opacity'));
        if (isNaN(strokeOpacity) || strokeOpacity <= 0) strokeOpacity = 0.9;

        return new ol.style.Style({
            stroke: new ol.style.Stroke({
                color: strokeColor,
                width: strokeWidth,
                opacity: strokeOpacity
            })
        });
    }

    // ---- POLÍGONOS ----
    var fillColor = feature.get('fill') || '#EF9A49';
    var fillOpacity = feature.get('fill-opacity');
    fillOpacity = (fillOpacity !== undefined && fillOpacity !== null)
        ? parseFloat(fillOpacity)
        : 0.5;
    var strokeCol = feature.get('stroke') || '#666666';
    var strokeW = parseFloat(feature.get('stroke-width'));
    if (isNaN(strokeW) || strokeW < 1) strokeW = 2;

    return new ol.style.Style({
        fill: new ol.style.Fill({
            color: fillOpacity === 0 ? 'rgba(0,0,0,0)' : fillColor
        }),
        stroke: new ol.style.Stroke({
            color: strokeCol,
            width: strokeW
        })
    });
}

/* ==========================================================
   CAMBIO DE MAPA BASE
   Sustituye a map.setMapTypeId() de Google
   ========================================================== */
function cambiarMapaBase(tipo) {
    if (!capaBase) return;
    var config = MAPAS_BASE[tipo];
    if (!config) return;

    capaBase.setSource(new ol.source.XYZ({
        url: config.url,
        attributions: config.attributions,
        crossOrigin: 'anonymous'
    }));
    mapaBaseActivo = tipo;

    // Forzar recálculo de teselas y vista
    var z = map.getView().getZoom();
    map.getView().setZoom(z);
    map.render();

    // Actualizar el texto del botón compacto
    var $texto = document.getElementById('btnMapaBaseTexto');
    if ($texto) {
        $texto.textContent = (tipo === 'satellite') ? 'Satélite' : 'Mapa';
    }

    // Habilitar/deshabilitar check de etiquetas según mapa base
    var $chk = document.getElementById('chkEtiquetas');
    if ($chk) {
        if (tipo === 'satellite') {
            $chk.disabled = false;
        } else {
            $chk.checked = false;
            $chk.disabled = true;
            if (capaLugares) capaLugares.setVisible(false);
            if (capaTransporte) capaTransporte.setVisible(false);
        }
    }
}

/* ==========================================================
   CONEXIÓN DEL SELECTOR COMPACTO DE MAPA BASE
   ========================================================== */
function conectarSelectorMapaBase() {
    var $btn = document.getElementById('btnMapaBaseToggle');
    var $panel = document.getElementById('mapaBaseSelector');
    if (!$btn || !$panel) return;

    // Abrir / cerrar panel
    $btn.addEventListener('click', function (e) {
        e.stopPropagation();
        $panel.classList.toggle('oculto');
    });

    // Evitar cierre al hacer clic dentro del panel
    $panel.addEventListener('click', function (e) {
        e.stopPropagation();
    });

    // Cerrar al hacer clic fuera
    document.addEventListener('click', function (e) {
        if ($panel.classList.contains('oculto')) return;
        if ($panel.contains(e.target) || $btn.contains(e.target)) return;
        $panel.classList.add('oculto');
    });

    // Selección de mapa base
    $panel.querySelectorAll('.mapa-base-btn').forEach(function (b) {
        b.addEventListener('click', function () {
            $panel.querySelectorAll('.mapa-base-btn').forEach(function (x) {
                x.classList.remove('activa');
            });
            b.classList.add('activa');

            var tipo = b.getAttribute('data-map');
            cambiarMapaBase(tipo);
            // No cerramos el panel aquí; se cierra con clic fuera o con el botón
        });
    });
}

/* ==========================================================
   CONEXIÓN DEL CHECK DE ETIQUETAS
   ========================================================== */
function conectarCheckEtiquetas() {
    var $chk = document.getElementById('chkEtiquetas');
    if (!$chk) return;

    $chk.addEventListener('change', function () {
        var visible = $chk.checked;
        [capaLugares, capaTransporte].forEach(function (layer) {
            if (layer) layer.setVisible(visible);
        });
    });
}

/* ==========================================================
   ARRANQUE
   ========================================================== */
window.addEventListener('DOMContentLoaded', iniciar_mapa);

