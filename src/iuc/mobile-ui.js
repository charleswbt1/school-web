/* Adaptación progresiva de las tablas existentes. Se conserva su DOM y sus acciones. */
(() => {
    const media = matchMedia('(max-width: 700px)');
    const registered = new WeakMap();
    let scheduled = false;
    function prepare(table) {
        const container = table.closest('.table-container,.db-table-wrap');
        const header = table.tHead?.rows;
        if (!container || !header || header.length !== 1 || !table.tBodies.length) return;
        const headings = [...header[0].cells];
        const labels = headings.map(cell => cell.textContent.trim());
        if (!labels.length) return;
        const rows = [...table.tBodies].flatMap(body => Array.from(body.rows));
        const simple = labels.length <= 8 && table.classList.contains('style-table') &&
            headings.every(c => c.colSpan === 1 && c.rowSpan === 1) && rows.every(row =>
                (row.cells.length === 1 && row.cells[0].colSpan >= labels.length) ||
                (row.cells.length === labels.length && [...row.cells].every(c => c.colSpan === 1 && c.rowSpan === 1)));
        let item = registered.get(table);
        if (!item) {
            const previous = container.previousElementSibling; if (previous?.classList.contains('mobile-table-controls')) previous.remove();
            const toolbar = document.createElement('div'); toolbar.className = 'mobile-table-controls';
            const hint = document.createElement('span'); hint.className = 'mobile-table-hint';
            const toggle = document.createElement('button'); toggle.type = 'button'; toggle.className = 'mobile-table-toggle';
            toolbar.append(hint, toggle); container.before(toolbar);
            item = { toolbar, hint, toggle, cards: simple, initial: true }; registered.set(table, item);
            toggle.addEventListener('click', () => { item.cards = !item.cards; prepare(table); });
        }
        if (!simple) item.cards = false;
        if (simple && item.initial) item.cards = true;
        item.initial = false;
        const cards = simple && item.cards;
        container.classList.toggle('mobile-card-table', cards);
        item.toggle.hidden = !simple;
        const title = cards ? 'Ver tabla' : 'Ver tarjetas'; if (item.toggle.textContent !== title) item.toggle.textContent = title;
        item.toggle.setAttribute('aria-pressed', String(cards));
        const hint = cards ? 'Vista de tarjetas' : 'Desliza horizontalmente para ver más columnas'; if (item.hint.textContent !== hint) item.hint.textContent = hint;
        if (media.matches && !cards) { container.tabIndex = 0; container.setAttribute('role', 'region'); container.setAttribute('aria-label', 'Tabla desplazable'); }
        else { container.removeAttribute('tabindex'); container.removeAttribute('role'); container.removeAttribute('aria-label'); }
        if (cards) {
            // Preservar las semánticas explícitas de tabla en motores que cambian
            // la presentación de table/row/cell a grid.
            table.setAttribute('role', 'table');
            header[0].setAttribute('role', 'row');
            headings.forEach(c => c.setAttribute('role', 'columnheader'));
            for (const row of rows) {
                row.setAttribute('role', 'row');
                [...row.cells].forEach((cell, index) => {
                    cell.setAttribute('role', 'cell');
                    cell.dataset.mobileLabel = row.cells.length === labels.length ? labels[index] : '';
                });
            }
        }
    }
    function update() {
        scheduled = false;
        for (const table of document.querySelectorAll('#portalView .style-table,#portalView .db-table')) prepare(table);
        // Quitar controles huérfanos cuando un módulo reemplaza la tabla completa.
        for (const toolbar of document.querySelectorAll('.mobile-table-controls')) {
            const container = toolbar.nextElementSibling;
            if (!container?.querySelector('.style-table,.db-table')) toolbar.remove();
        }
    }
    function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }
    onViewReady(() => {
        update();
        new MutationObserver(records => {
            if (records.some(r => !r.target.closest?.('.mobile-table-controls'))) schedule();
        }).observe(document.getElementById('portalView'), { childList: true, subtree: true });
        if (media.addEventListener) media.addEventListener('change', schedule); else media.addListener(schedule);
    });
})();
