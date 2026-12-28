/* ==========================================================
   RESET-MAP.JS V2 Open — Limpiar mapa con OpenLayers
   ==========================================================
   Conserva de V2:
     - limpiar_mapa()
     - Cierre de popup
     - Vaciado de kmlFeaturesCargadas
     - Reset del formulario (#formulario)
     - Ocultar galerías de IMAGENES_POR_CAPA
     - Contraer los 3 niveles de acordeones con jQuery
   Cambia para OpenLayers:
     - infowindow.close() → infowindow.setPosition(undefined) + ocultar div
     - map.data.forEach/remove → map.removeLayer(layer) por cada capa
     - google.maps.LatLng → ol.proj.fromLonLat([lng, lat])
     - map.setCenter/setZoom → map.getView().setCenter/setZoom
     - map.setMapTypeId(ROADMAP) → cambiarMapaBase('roadmap')
   Añade:
     - Restablecer UI del selector de mapa base (tarjetas + check etiquetas)
     - Ocultar capas de etiquetas
   ========================================================== */

function limpiar_mapa() {
    // ----------------------------------------------------------
    // 1. Cerrar el popup (ol.Overlay)
    // ----------------------------------------------------------
    if (infowindow) {
        infowindow.setPosition(undefined);
        var popupEl = infowindow.getElement();
        if (popupEl) {
            popupEl.style.display = 'none';
            popupEl.style.transform = '';
        }
        infowindow.setOffset([0, -2]);
    }

    // ----------------------------------------------------------
    // 2. Quitar todas las capas vectoriales (KML) del mapa
    //    y vaciar el registro de capas cargadas
    // ----------------------------------------------------------
    Object.keys(kmlFeaturesCargadas).forEach(function (id) {
        var layer = kmlFeaturesCargadas[id];
        if (layer && map) {
            map.removeLayer(layer);
        }
        delete kmlFeaturesCargadas[id];
    });

    // ----------------------------------------------------------
    // 3. Resetear el formulario (desmarca todas las casillas)
    // ----------------------------------------------------------
    var formulario = document.getElementById("formulario");
    if (formulario) formulario.reset();

    // ----------------------------------------------------------
    // 4. Ocultar galerías asociadas a capas (IMAGENES_POR_CAPA)
    // ----------------------------------------------------------
    if (typeof IMAGENES_POR_CAPA !== "undefined") {
        Object.values(IMAGENES_POR_CAPA).forEach(function (elementId) {
            var el = document.getElementById(elementId);
            if (el) el.style.display = "none";
        });
    }

    // ----------------------------------------------------------
    // 5. Contraer los 3 niveles de acordeones
    // ----------------------------------------------------------
    $('.accordion-body').slideUp(200);
    $('.accordion-group').removeClass('is-open');
    $('.sub-accordion-body').slideUp(200);
    $('.sub-accordion-group').removeClass('is-open');
    $('.sub-sub-accordion-body').slideUp(200);
    $('.sub-sub-accordion-group').removeClass('is-open');

    // ----------------------------------------------------------
    // 6. Restablecer centro y zoom iniciales de la vista
    //    fromLonLat espera [lon, lat]
    // ----------------------------------------------------------
    if (typeof map !== 'undefined' && map && map.getView()) {
        map.getView().setCenter(ol.proj.fromLonLat([MAP_CONFIG.lng, MAP_CONFIG.lat]));
        map.getView().setZoom(MAP_CONFIG.zoom);
    }

    // ----------------------------------------------------------
    // 7. Restablecer mapa base a Topo (roadmap)
    // ----------------------------------------------------------
    if (typeof cambiarMapaBase === 'function') {
        cambiarMapaBase('roadmap');
    }

    // ----------------------------------------------------------
    // 8. Restablecer UI del selector de mapa base y etiquetas
    //    - Tarjeta "Mapa" activa, "Satélite" inactiva
    //    - Check de etiquetas desmarcado y deshabilitado
    //    - Capas de etiquetas ocultas
    // ----------------------------------------------------------
    $('.mapa-base-btn').removeClass('activa');
    $('.mapa-base-btn[data-map="roadmap"]').addClass('activa');

    var $chk = $('#chkEtiquetas');
    if ($chk.length) {
        $chk.prop('checked', false).prop('disabled', true);
    }

    if (typeof capaLugares !== 'undefined' && capaLugares) {
        capaLugares.setVisible(false);
    }
    if (typeof capaTransporte !== 'undefined' && capaTransporte) {
        capaTransporte.setVisible(false);
    }

    console.log('[V2 Open] Visor restablecido.');
}