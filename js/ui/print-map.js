function imprimirMapa() {
    if (typeof map === 'undefined' || !map) {
        console.warn('[V2 Open] Mapa no inicializado.');
        return;
    }
    if (!window.jspdf || !window.jspdf.jsPDF) {
        console.error('[V2 Open] jsPDF no está cargado. Añade el script en index.html.');
        return;
    }

    // Esperar dos frames + un pequeño margen para que OpenLayers
    // termine de pintar las últimas teselas del borde (especialmente en fullscreen)
    requestAnimationFrame(function () {
        requestAnimationFrame(function () {
            setTimeout(function () {
                exportarMapaAPDF();
            }, 250);
        });
    });
}

function exportarMapaAPDF() {
    try {
        map.renderSync();

        var mapCanvas = document.createElement('canvas');
        var size = map.getSize();
        mapCanvas.width = size[0];
        mapCanvas.height = size[1];
        var mapContext = mapCanvas.getContext('2d');

        var canvases = map.getViewport().querySelectorAll('.ol-layer canvas, canvas.ol-layer');
        canvases.forEach(function (canvas) {
            if (canvas.width > 0) {
                var opacity = canvas.parentNode.style.opacity || canvas.style.opacity;
                mapContext.globalAlpha = opacity === '' ? 1 : Number(opacity);

                var transform = canvas.style.transform;
                var matrix;
                if (transform) {
                    matrix = transform.match(/^matrix\(([^(]*)\)$/)[1].split(',').map(Number);
                } else {
                    matrix = [
                        parseFloat(canvas.style.width) / canvas.width,
                        0,
                        0,
                        parseFloat(canvas.style.height) / canvas.height,
                        0,
                        0
                    ];
                }
                CanvasRenderingContext2D.prototype.setTransform.apply(mapContext, matrix);
                mapContext.drawImage(canvas, 0, 0);
            }
        });
        mapContext.globalAlpha = 1;
        mapContext.setTransform(1, 0, 0, 1, 0, 0);

        var jsPDF = window.jspdf.jsPDF;
        var pdf = new jsPDF('landscape', 'mm', 'a4');
        var pdfWidth = pdf.internal.pageSize.getWidth();
        var pdfHeight = pdf.internal.pageSize.getHeight();

        pdf.setFontSize(12);
        pdf.setTextColor(0, 51, 102);
        pdf.text('Visor Cartográfico Interactivo - Vista de Mapa', pdfWidth / 2, 10, { align: 'center' });

        var imgData = mapCanvas.toDataURL('image/png', 1.0);
        var margen = 8; // mm
        var pdfWidth = pdf.internal.pageSize.getWidth();
        var pdfHeight = pdf.internal.pageSize.getHeight();
        var disponibleW = pdfWidth - margen * 2;
        var disponibleH = pdfHeight - margen * 2 - 12; // 12 mm reservado para el título

        var imgAspect = mapCanvas.width / mapCanvas.height;
        var dispAspect = disponibleW / disponibleH;

        var imgWidth, imgHeight;
        if (imgAspect >= dispAspect) {
            // más ancho que la hoja: ajustar por ancho
            imgWidth = disponibleW;
            imgHeight = disponibleW / imgAspect;
        } else {
            // más alto que la hoja: ajustar por alto
            imgHeight = disponibleH;
            imgWidth = disponibleH * imgAspect;
        }

        var posX = margen + (disponibleW - imgWidth) / 2;
        var posY = margen + 12 + (disponibleH - imgHeight) / 2;

        pdf.addImage(imgData, 'PNG', posX, posY, imgWidth, imgHeight);

        pdf.addImage(imgData, 'PNG', 8, 14, imgWidth, imgHeight);
        pdf.save('visor-cartografico.pdf');

        console.log('[V2 Open] PDF exportado correctamente.');
    } catch (e) {
        console.error('[V2 Open] Error exportando PDF:', e);
    }
}