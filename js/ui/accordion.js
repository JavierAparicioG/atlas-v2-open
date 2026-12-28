function inicializarAcordeones() {
    // Nivel 1: Acordeones principales
    $(document).on("click", ".accordion-header", function (e) {
        if ($(e.target).is("input, label, span")) return;
        const $group = $(this).closest(".accordion-group");
        const $body = $group.children(".accordion-body");
        const isOpen = $group.hasClass("is-open");

        $(".accordion-group").not($group).removeClass("is-open")
            .children(".accordion-body").stop(true, true).slideUp(200);

        if (isOpen) {
            $group.removeClass("is-open");
            $body.stop(true, true).slideUp(200);
        } else {
            $group.addClass("is-open");
            $body.stop(true, true).slideDown(200);
        }
    });

    // Nivel 2: Sub-acordeones
    $(document).on("click", ".sub-accordion-header", function (e) {
        if ($(e.target).is("input[type='checkbox']")) return;
        e.stopPropagation();

        const $group = $(this).closest(".sub-accordion-group");
        const $body = $group.children(".sub-accordion-body");
        const isOpen = $group.hasClass("is-open");

        $group.siblings(".sub-accordion-group").removeClass("is-open")
            .children(".sub-accordion-body").stop(true, true).slideUp(180);

        if (isOpen) {
            $group.removeClass("is-open");
            $body.stop(true, true).slideUp(180);
        } else {
            $group.addClass("is-open");
            $body.stop(true, true).slideDown(180);
        }
    });

    // Nivel 3: Sub-sub-acordeones
    $(document).on("click", ".sub-sub-accordion-header", function (e) {
        if ($(e.target).is("input[type='checkbox']")) return;
        e.stopPropagation();

        const $group = $(this).closest(".sub-sub-accordion-group");
        const $body = $group.children(".sub-sub-accordion-body");
        const isOpen = $group.hasClass("is-open");

        $group.siblings(".sub-sub-accordion-group").removeClass("is-open")
            .children(".sub-sub-accordion-body").stop(true, true).slideUp(160);

        if (isOpen) {
            $group.removeClass("is-open");
            $body.stop(true, true).slideUp(160);
        } else {
            $group.addClass("is-open");
            $body.stop(true, true).slideDown(160);
        }
    });
}