/* ==========================================================
   KML-LOADER.JS V2 Open — Carga de KML con OpenLayers
   ==========================================================
   Conserva de V2:
     - kmlFeaturesCargadas (caché por ID de capa)
     - actualizarImagenes(id, mostrar)
     - mostrar_kml(i) con dos rutas (carga inicial y reactivación)
     - Lectura de XML, toGeoJSON.kml(), limpieza de IDs
     - Asignación de estilos de línea e iconos (secuencial)
     - Uso de resolverIconoConColor (Canvas + tintado + caché)
   Cambia para OpenLayers:
     - map.data.addGeoJson → ol.format.GeoJSON().readFeatures + ol.source.Vector + ol.layer.Vector
     - feature.setProperty('visible_custom') + overrideStyle → layer.setVisible()
     - google.maps.Size/Point → config { url, scale, anchor } (ya normalizado en kml-styles.js)
   Añade:
     - Sincronización visual de casillas con el mismo data-kml-id
   ========================================================== */

const kmlFeaturesCargadas = {};

/* ----------------------------------------------------------
   Mostrar / ocultar galerías asociadas a una capa (igual que V2)
   ---------------------------------------------------------- */
function actualizarImagenes(id, mostrar) {
    var displayVal = mostrar ? "block" : "none";
    var idElemento = IMAGENES_POR_CAPA[String(id)];
    if (idElemento) {
        var el = document.getElementById(idElemento);
        if (el) {
            el.style.display = displayVal;
        }
    }
}

/* ----------------------------------------------------------
   Sincronizar casillas con el mismo data-kml-id
   (V2 tenía IDs HTML duplicados; en V2 Open usamos data-kml-id
    y este helper mantiene coherencia visual entre casillas
    que apuntan a la misma capa del catálogo)
   ---------------------------------------------------------- */
function sincronizarCasillas(idKml, checked) {
    var selector = 'input[type="checkbox"][data-kml-id="' + idKml + '"]';
    document.querySelectorAll(selector).forEach(function (chk) {
        chk.checked = checked;
    });
}

/* ----------------------------------------------------------
   MOSTRAR / OCULTAR KML
   ---------------------------------------------------------- */
function mostrar_kml(i) {
    var idStr = String(i).trim();

    /* ------------------------------------------------------
       RUTA 2: REACTIVACIÓN (capa ya cargada en memoria)
       ------------------------------------------------------ */
    if (kmlFeaturesCargadas[idStr]) {
        var layer = kmlFeaturesCargadas[idStr];
        var nuevoEstado = !layer.getVisible();
        layer.setVisible(nuevoEstado);

        if (!nuevoEstado && infowindow) {
            // Cerrar popup al ocultar la capa (igual que V2)
            infowindow.setPosition(undefined);
            var popEl = infowindow.getElement();
            if (popEl) popEl.style.display = 'none';
        }

        actualizarImagenes(idStr, nuevoEstado);
        sincronizarCasillas(idStr, nuevoEstado);
        return;
    }

    /* ------------------------------------------------------
       RUTA 1: CARGA INICIAL
       ------------------------------------------------------ */
    var urlKml = kml_archivo[idStr];
    if (!urlKml) {
        console.warn("Advertencia: El ID '" + idStr + "' no está registrado en el diccionario kml_archivo.");
        // Desmarcar la casilla si no hay URL
        sincronizarCasillas(idStr, false);
        return;
    }

    console.log("[V2 Open] Cargando KML para ID:", idStr, "URL:", urlKml);

    fetch(urlKml)
        .then(function (response) {
            if (!response.ok) {
                throw new Error("HTTP " + response.status + " en " + urlKml);
            }
            return response.text();
        })
        .then(function (str) {
            str = str
                .replace(/xsi:schemaLocation="[^"]*"/gi, '')
                .replace(/&nbsp;/gi, ' ')
                .replace(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g, '&amp;');
            return new window.DOMParser().parseFromString(str, "text/xml");
        })
        .then(function (data) {
            var parseError = data.getElementsByTagName("parsererror");
            if (parseError.length > 0) {
                console.warn("Parser detectó advertencias XML en ID:", idStr);
            }

            var geojson = toGeoJSON.kml(data);

            geojson.features.forEach(function (f) {
                delete f.id;
            });

            // ---- A OpenLayers ----
            var format = new ol.format.GeoJSON();
            var features = format.readFeatures(geojson, {
                dataProjection: 'EPSG:4326',
                featureProjection: 'EPSG:3857'
            });

            if (!features || features.length === 0) {
                throw new Error("Sin geometrías válidas en toGeoJSON");
            }

            // ---- Estilos de línea e icono extraídos del XML ----
            var estilosLineaKml = obtenerEstilosLineaKml(data);
            var iconosKml = obtenerEstilosIconoKml(data);
            var indiceLinea = 0;
            var indicePunto = 0;
            var ultimoEstiloValido = null;

            features.forEach(function (feature) {
                var geom = feature.getGeometry();
                var geomType = geom ? geom.getType() : 'Unknown';

                if (geomType === 'LineString' || geomType === 'MultiLineString') {
                    var estLinea = estilosLineaKml[indiceLinea++];
                    if (estLinea && estLinea.strokeColor) {
                        feature.set('strokeColor', estLinea.strokeColor);
                        feature.set('stroke', estLinea.strokeColor);
                        feature.set('stroke-width', estLinea.strokeWeight);
                    }
                    var opActual = parseFloat(feature.get('stroke-opacity'));
                    if (isNaN(opActual) || opActual <= 0) {
                        feature.set('stroke-opacity', 0.9);
                    }
                    feature.changed();
                } else if (geomType === 'Point') {
                    var estiloKml = iconosKml[indicePunto++];
                    if (estiloKml && estiloKml.url) {
                        ultimoEstiloValido = estiloKml;
                    } else if (ultimoEstiloValido) {
                        estiloKml = ultimoEstiloValido;
                    }

                    var urlForzada = ICONOS_PERSONALIZADOS_CAPA[idStr];

                    // resolverIconoConColor es síncrono en su callback
                    // (usa Image + Canvas de forma asíncrona)
                    resolverIconoConColor(estiloKml, urlForzada, function (iconoConfig) {
                        if (!iconoConfig) return;
                        // Guardamos la URL como string para que estiloFeature la use
                        feature.set('icon', iconoConfig.url);
                        // Si quieres conservar el config completo, guarda también:
                        // feature.set('iconConfig', iconoConfig);
                        feature.changed();
                    });
                }
            });

            // ---- Crear capa vectorial ----
            var source = new ol.source.Vector({ features: features });
            var layer = new ol.layer.Vector({
                source: source,
                style: estiloFeature,
                zIndex: 10,
                visible: true
            });
            layer.set('idCapa', idStr);

            map.addLayer(layer);
            kmlFeaturesCargadas[idStr] = layer;

            // Mostrar galería asociada si existe
            actualizarImagenes(idStr, true);
            // Sincronizar casillas (por si hay más de una con el mismo data-kml-id)
            sincronizarCasillas(idStr, true);

            console.log("[V2 Open] Capa cargada con éxito:", idStr, "features:", features.length);
        })
        .catch(function (error) {
            console.error("[V2 Open] Error cargando KML ID:", idStr, error);
            // Desmarcar casillas en caso de error
            sincronizarCasillas(idStr, false);
        });
}