function inicializarModales() {
    if (typeof Fancybox !== 'undefined') {
        Fancybox.bind('[data-fancybox], .fancybox', {
            compact: false,
            idle: false,
            dragToClose: false,
            contentClick: false,
            l10n: {
                CLOSE: "Cerrar"
            },
            template: {
                closeButton: '<button data-fancybox-close class="f-button is-close-btn" title="Cerrar"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" tabindex="-1"><path d="M20 20L4 4m16 0L4 20"/></svg></button>'
            }
        });
    } else {
        console.warn("Fancybox no se pudo cargar correctamente.");
    }
}