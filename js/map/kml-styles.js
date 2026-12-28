/* ==========================================================
   KML-STYLES.JS V2 Open — Interpretación de estilos KML
   ==========================================================
   Conserva de V2:
     - kmlColorAHex()
     - normalizarUrlIconoKml()
     - esDataUrlBase64Valido()
     - obtenerEstilosIconoKml()
     - obtenerEstilosLineaKml()
     - resolverIconoConColor() con Canvas, tintado, contorno y caché
   Cambios para OpenLayers:
     - No usa google.maps.Size ni google.maps.Point
     - resolverIconoConColor devuelve un objeto simple:
         { url, scale, anchor, size }
       en lugar de { url, scaledSize, anchor } de Google Maps
     - Se añade olIconFromConfig(config) para construir un ol.style.Icon
   ========================================================== */

const cacheIconosTintados = {};

/* ----------------------------------------------------------
   Validación y normalización de URLs de icono
   ---------------------------------------------------------- */
function esDataUrlBase64Valido(url) {
    if (typeof url !== "string") return false;
    var match = url.match(/^data:image\/(png|jpeg|jpg|gif|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return false;
    var b64 = match[2];
    return b64.length > 20 && (b64.length % 4 === 0);
}

function normalizarUrlIconoKml(url) {
    if (!url) return null;
    var limpia = String(url).replace(/[\r\n]+/g, "").trim();
    if (!limpia) return null;

    if (limpia.indexOf("data:") === 0) {
        var sinEspacios = limpia.replace(/\s+/g, "");
        return esDataUrlBase64Valido(sinEspacios) ? sinEspacios : null;
    }

    if (limpia.indexOf("http://") === 0) {
        limpia = "https://" + limpia.slice(7);
    }
    return limpia;
}

/* ----------------------------------------------------------
   Conversión de color KML (ABGR) a hex (#RRGGBB)
   ---------------------------------------------------------- */
function kmlColorAHex(kmlColor) {
    if (!kmlColor) return null;
    var limpia = kmlColor.trim().replace(/^#/, "");
    if (limpia.length === 8) {
        var rr = limpia.slice(6, 8);
        var gg = limpia.slice(4, 6);
        var bb = limpia.slice(2, 4);
        return "#" + rr + gg + bb;
    }
    if (limpia.length === 6) {
        return "#" + limpia;
    }
    return null;
}

/* ----------------------------------------------------------
   Extracción de estilos de icono por Placemark con Point
   Conserva la lógica de V2 (Style, StyleMap normal, IconStyle).
   Devuelve un array por punto en el orden de los Placemark.
   ---------------------------------------------------------- */
function obtenerEstilosIconoKml(xmlDoc) {
    var estilos = {};
    var styleMaps = {};
    var porDefecto = null;

    function leerIconStyle(iconStyleEl, escalaBase) {
        if (!iconStyleEl) return null;
        var hrefEl = iconStyleEl.getElementsByTagName("href")[0];
        if (!hrefEl || !hrefEl.textContent || !hrefEl.textContent.trim()) return null;

        var url = normalizarUrlIconoKml(hrefEl.textContent);
        var scaleEl = iconStyleEl.getElementsByTagName("scale")[0];
        var escala = scaleEl && scaleEl.textContent ? parseFloat(scaleEl.textContent) : 1;
        if (isNaN(escala) || escala <= 0) escala = 1;

        var colorEl = iconStyleEl.getElementsByTagName("color")[0];
        var colorHex = colorEl && colorEl.textContent ? kmlColorAHex(colorEl.textContent) : null;

        var colorModeEl = iconStyleEl.getElementsByTagName("colorMode")[0];
        var colorMode = colorModeEl && colorModeEl.textContent ? colorModeEl.textContent.trim() : "normal";

        var base = escalaBase || 18;
        var tamanoPx = Math.max(14, Math.min(26, Math.round(base * escala)));

        return {
            url: url,
            size: tamanoPx,
            colorHex: colorHex,
            colorMode: colorMode
        };
    }

    var styleNodes = xmlDoc.getElementsByTagName("Style");
    for (var i = 0; i < styleNodes.length; i++) {
        var styleEl = styleNodes[i];
        var id = styleEl.getAttribute("id");
        var iconStyleEl = styleEl.getElementsByTagName("IconStyle")[0];
        var config = leerIconStyle(iconStyleEl);
        if (!config) continue;

        if (id) {
            var idLimpio = id.trim().replace(/^#/, "");
            estilos["#" + idLimpio] = config;
            estilos[idLimpio] = config;
        } else if (!porDefecto) {
            porDefecto = config;
        }
    }

    var mapNodes = xmlDoc.getElementsByTagName("StyleMap");
    for (var j = 0; j < mapNodes.length; j++) {
        var mapEl = mapNodes[j];
        var mapId = mapEl.getAttribute("id");
        if (!mapId) continue;
        var mapIdLimpio = mapId.trim().replace(/^#/, "");

        var pairs = mapEl.getElementsByTagName("Pair");
        for (var k = 0; k < pairs.length; k++) {
            var keyEl = pairs[k].getElementsByTagName("key")[0];
            var refEl = pairs[k].getElementsByTagName("styleUrl")[0];
            if (keyEl && refEl && keyEl.textContent.trim() === "normal") {
                var refLimpio = refEl.textContent.trim().replace(/^#/, "");
                var objetivo = estilos[refLimpio] || estilos["#" + refLimpio];
                if (objetivo) {
                    styleMaps["#" + mapIdLimpio] = objetivo;
                    styleMaps[mapIdLimpio] = objetivo;
                }
            }
        }
    }

    var placemarks = xmlDoc.getElementsByTagName("Placemark");
    var iconosPorPunto = [];

    for (var p = 0; p < placemarks.length; p++) {
        var pm = placemarks[p];
        var puntosEnPm = pm.getElementsByTagName("Point").length;
        if (puntosEnPm === 0) continue;

        var elegido = null;

        var pmIconStyle = pm.getElementsByTagName("IconStyle")[0];
        if (pmIconStyle) {
            elegido = leerIconStyle(pmIconStyle);
        }

        if (!elegido) {
            var styleUrlEl = pm.getElementsByTagName("styleUrl")[0];
            if (styleUrlEl && styleUrlEl.textContent) {
                var refLimpio = styleUrlEl.textContent.trim().replace(/^#/, "");
                elegido = styleMaps[refLimpio] || styleMaps["#" + refLimpio] ||
                    estilos[refLimpio] || estilos["#" + refLimpio] || null;
            }
        }

        for (var n = 0; n < puntosEnPm; n++) {
            iconosPorPunto.push(elegido || porDefecto);
        }
    }

    return iconosPorPunto;
}

/* ----------------------------------------------------------
   Extracción de estilos de línea por Placemark con LineString
   o MultiGeometry (igual que V2).
   ---------------------------------------------------------- */
function obtenerEstilosLineaKml(xmlDoc) {
    var estilos = {};
    var styleMaps = {};

    var styleNodes = xmlDoc.getElementsByTagName("Style");
    for (var i = 0; i < styleNodes.length; i++) {
        var styleEl = styleNodes[i];
        var id = styleEl.getAttribute("id");
        var lineStyleEl = styleEl.getElementsByTagName("LineStyle")[0];
        if (!lineStyleEl || !id) continue;

        var idLimpio = id.trim().replace(/^#/, "");
        var colorEl = lineStyleEl.getElementsByTagName("color")[0];
        var widthEl = lineStyleEl.getElementsByTagName("width")[0];

        var hexColor = colorEl && colorEl.textContent ? kmlColorAHex(colorEl.textContent) : null;
        var widthVal = widthEl && widthEl.textContent ? parseFloat(widthEl.textContent) : 2.5;
        if (isNaN(widthVal) || widthVal < 1.5) widthVal = 2.5;

        var config = {
            strokeColor: hexColor,
            strokeWeight: widthVal
        };
        estilos["#" + idLimpio] = config;
        estilos[idLimpio] = config;
    }

    var mapNodes = xmlDoc.getElementsByTagName("StyleMap");
    for (var j = 0; j < mapNodes.length; j++) {
        var mapEl = mapNodes[j];
        var mapId = mapEl.getAttribute("id");
        if (!mapId) continue;
        var mapIdLimpio = mapId.trim().replace(/^#/, "");

        var pairs = mapEl.getElementsByTagName("Pair");
        for (var k = 0; k < pairs.length; k++) {
            var keyEl = pairs[k].getElementsByTagName("key")[0];
            var refEl = pairs[k].getElementsByTagName("styleUrl")[0];
            if (keyEl && refEl && keyEl.textContent.trim() === "normal") {
                var refLimpio = refEl.textContent.trim().replace(/^#/, "");
                var objetivo = estilos[refLimpio] || estilos["#" + refLimpio];
                if (objetivo) {
                    styleMaps["#" + mapIdLimpio] = objetivo;
                    styleMaps[mapIdLimpio] = objetivo;
                }
            }
        }
    }

    var placemarks = xmlDoc.getElementsByTagName("Placemark");
    var estilosPorLinea = [];

    for (var p = 0; p < placemarks.length; p++) {
        var pm = placemarks[p];
        var esLinea = pm.getElementsByTagName("LineString").length > 0 ||
            pm.getElementsByTagName("MultiGeometry").length > 0;
        if (!esLinea) continue;

        var elegido = null;
        var styleUrlEl = pm.getElementsByTagName("styleUrl")[0];
        if (styleUrlEl && styleUrlEl.textContent) {
            var refLimpio = styleUrlEl.textContent.trim().replace(/^#/, "");
            elegido = styleMaps[refLimpio] || styleMaps["#" + refLimpio] ||
                estilos[refLimpio] || estilos["#" + refLimpio] || null;
        }
        estilosPorLinea.push(elegido);
    }

    return estilosPorLinea;
}

/* ----------------------------------------------------------
   Resolución de icono con color/tintado en Canvas
   En V2 devolvía { url, scaledSize: google.maps.Size, anchor: google.maps.Point }.
   En V2 Open devuelve un objeto simple:
     { url, scale, anchor, size }
   que luego olIconFromConfig() convierte en ol.style.Icon.
   ---------------------------------------------------------- */
function resolverIconoConColor(estilo, urlForzada, callback) {
    var urlFinal = urlForzada
        ? normalizarUrlIconoKml(urlForzada)
        : (estilo && estilo.url ? normalizarUrlIconoKml(estilo.url) : null);

    if (!urlFinal) {
        callback(null);
        return;
    }

    var size = urlForzada ? 24 : (estilo.size || 18);

    function entregarIconoDirecto() {
        if (!urlFinal || (urlFinal.indexOf("data:") === 0 && !esDataUrlBase64Valido(urlFinal))) {
            callback(null);
            return;
        }
        callback({
            url: urlFinal,
            scale: 1,
            anchor: [0.5, 0.5],
            size: size
        });
    }

    if (urlForzada) {
        entregarIconoDirecto();
        return;
    }

    var colorHex = estilo ? estilo.colorHex : null;
    var colorMode = estilo ? estilo.colorMode : "normal";
    var paddingBorde = 2;

    var claveCache = urlFinal + "|" + (colorHex || "orig") + "|" + colorMode + "|" + size + "|outline";
    if (cacheIconosTintados[claveCache] && esDataUrlBase64Valido(cacheIconosTintados[claveCache])) {
        callback({
            url: cacheIconosTintados[claveCache],
            scale: 1,
            anchor: [0.5, 0.5],
            size: size + paddingBorde * 2
        });
        return;
    }

    var img = new Image();
    img.crossOrigin = "anonymous";

    img.onload = function () {
        if (!img.naturalWidth || !img.naturalHeight) {
            entregarIconoDirecto();
            return;
        }

        try {
            var totalSize = size + paddingBorde * 2;

            var spriteCanvas = document.createElement("canvas");
            spriteCanvas.width = size;
            spriteCanvas.height = size;
            var sCtx = spriteCanvas.getContext("2d");
            sCtx.drawImage(img, 0, 0, size, size);

            if (colorHex && colorHex.toLowerCase() !== "#ffffff") {
                sCtx.globalCompositeOperation = "source-atop";
                sCtx.fillStyle = colorHex;
                sCtx.fillRect(0, 0, size, size);
                sCtx.globalCompositeOperation = "source-over";
            }

            var finalCanvas = document.createElement("canvas");
            finalCanvas.width = totalSize;
            finalCanvas.height = totalSize;
            var ctx = finalCanvas.getContext("2d");

            var radioContorno = 1.2;
            var pasos = 16;

            ctx.save();
            ctx.shadowColor = "rgba(15, 23, 42, 0.88)";
            ctx.shadowBlur = 1.5;

            for (var a = 0; a < pasos; a++) {
                var angulo = (Math.PI * 2 * a) / pasos;
                var dx = paddingBorde + Math.cos(angulo) * radioContorno;
                var dy = paddingBorde + Math.sin(angulo) * radioContorno;
                ctx.drawImage(spriteCanvas, dx, dy, size, size);
            }
            ctx.restore();

            ctx.drawImage(spriteCanvas, paddingBorde, paddingBorde, size, size);

            var dataUrl = finalCanvas.toDataURL("image/png");
            if (!esDataUrlBase64Valido(dataUrl)) {
                entregarIconoDirecto();
                return;
            }

            cacheIconosTintados[claveCache] = dataUrl;

            callback({
                url: dataUrl,
                scale: 1,
                anchor: [0.5, 0.5],
                size: totalSize
            });
        } catch (e) {
            entregarIconoDirecto();
        }
    };

    img.onerror = function () {
        entregarIconoDirecto();
    };

    img.src = urlFinal;
}

/* ----------------------------------------------------------
   Helper para construir un ol.style.Icon a partir del config
   devuelto por resolverIconoConColor().
   En V2 Open, estiloFeature() en map-init.js usa esta función.
   ---------------------------------------------------------- */
function olIconFromConfig(config) {
    if (!config) return null;

    var url = (typeof config === "string") ? config : config.url;
    if (!url) return null;

    return new ol.style.Icon({
        src: url,
        scale: (config && config.scale) || 1,
        anchor: (config && config.anchor) || [0.5, 0.5],
        crossOrigin: "anonymous"
    });
}