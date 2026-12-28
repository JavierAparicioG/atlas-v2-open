/* ==========================================================
   FULLSCREEN.JS V2 Open — Pantalla completa del visor
   ==========================================================
   Conserva de V2:
     - alternarPantallaCompleta() con Fullscreen API y prefijos
     - Cambio de texto #max_mapa ("Pantalla Completa" / "Salir Pantalla Completa")
     - Ocultar/mostrar carrusel, tarjetas y footer
     - Ajuste de alturas y anchos de #contenedor y .map-section-wrapper
     - Clases modo-fullscreen / modo-normal
   Cambia para OpenLayers:
     - google.maps.event.trigger(map, 'resize') → map.updateSize()
   ========================================================== */

function alternarPantallaCompleta() {
    var elem = document.getElementById("contenedor") || document.documentElement;
    if (!document.fullscreenElement && !document.mozFullScreenElement && !document.webkitFullscreenElement && !document.msFullscreenElement) {
        if (elem.requestFullscreen) elem.requestFullscreen();
        else if (elem.msRequestFullscreen) elem.msRequestFullscreen();
        else if (elem.mozRequestFullScreen) elem.mozRequestFullScreen();
        else if (elem.webkitRequestFullscreen) elem.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
    } else {
        if (document.exitFullscreen) document.exitFullscreen();
        else if (document.msExitFullscreen) document.msExitFullscreen();
        else if (document.mozCancelFullScreen) document.mozCancelFullScreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
}

$(document).on("fullscreenchange webkitfullscreenchange mozfullscreenchange MSFullscreenChange", function () {
    var enPantallaCompleta = document.fullscreenElement != null ||
        document.webkitIsFullScreen ||
        document.mozFullScreen ||
        document.msFullscreenElement;

    $("#max_mapa").text(enPantallaCompleta ? "Salir Pantalla Completa" : "Pantalla Completa");

    var $contenedor = $("#contenedor");

    if (enPantallaCompleta) {
        $("#btnImprimirFlotante").removeClass("oculto-normal");
    } else {
        $("#btnImprimirFlotante").addClass("oculto-normal");
    }

    if (!enPantallaCompleta) {
        $(".banner-slider-container").css("display", "block");
        $(".frascos-container").css("display", "table");
        $(".app-footer").show();

        $(".map-section-wrapper").css({
            height: "520px"
        });

        $contenedor
            .removeClass("modo-fullscreen")
            .addClass("modo-normal");

        $contenedor.css({
            height: "auto",
            width: "90%",
            maxWidth: "1050px",
            margin: "25px auto"
        });
    } else {
        $(".banner-slider-container").hide();
        $(".frascos-container").hide();
        $(".app-footer").hide();

        $(".map-section-wrapper").css({
            height: "calc(100vh - 110px)"
        });

        $contenedor.removeClass("modo-normal")
            .addClass("modo-fullscreen");

        $contenedor.css({
            height: "100vh",
            width: "100%",
            maxWidth: "100%",
            margin: "0"
        });
    }

    setTimeout(function () {
        if (typeof map !== 'undefined' && map && typeof map.updateSize === 'function') {
            map.updateSize();
        }
    }, 150);
});