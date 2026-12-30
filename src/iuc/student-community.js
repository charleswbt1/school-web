(() => {
    const { $, node, cell, options, link, notice, empty, api } = Community;
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    let courses = [], teams = new Map(), coordinators = new Map(), trail = [null], page = 0, next = null, busy = false, loaded = false, revision = 0, controller = null, filterTimer = null;
    const selected = () => ({ team_id: $('Team').value, coordinator_id: $('Coordinator').value, course_id: $('Course').value, year: $('Year').value, month: $('Month').value, state: $('State').value, q: $('Search').value.trim(), limit: $('Size').value });
    function cascade() {
        options('Team', [...teams]);
        let rows = courses.filter(c => !$('Team').value || c.team_id === $('Team').value);
        options('Coordinator', rows.map(c => [c.coordinator_id, coordinators.get(c.coordinator_id) || c.coordinator_id]).filter(([id]) => id));
        rows = rows.filter(c => !$('Coordinator').value || c.coordinator_id === $('Coordinator').value);
        options('Course', rows.map(c => [c.id, c.name]));
        rows = rows.filter(c => !$('Course').value || c.id === $('Course').value);
        options('Year', rows.filter(c => c.year).map(c => [c.year, c.year]));
        rows = rows.filter(c => !$('Year').value || c.year === $('Year').value);
        // Orden cronológico, no alfabético.
        const old = $('Month').value, values = [...new Set(rows.map(c => Number(c.month)).filter(n => n >= 1 && n <= 12))].sort((a, b) => a - b);
        $('Month').replaceChildren(new Option('Todos', ''), ...values.map(n => new Option(months[n - 1], String(n))));
        if (values.includes(Number(old))) $('Month').value = old;
    }
    function buttons() {
        $('Previous').disabled = busy || !loaded || page === 0; $('Next').disabled = busy || !loaded || !next;
        $('Next').textContent = $('Search').value.trim() ? 'Continuar búsqueda ›' : 'Siguiente ›';
        $('Refresh').disabled = busy;
    }
    function render(rows) {
        $('Rows').replaceChildren();
        for (const s of rows) {
            const row = node('tr'), actions = node('div', undefined, 'community-row-actions');
            if (can('students.control')) actions.append(link('Control del curso', '/coordinator/control-students.html', { id: s.course_id }));
            if (can('students.control') && can('payments.read')) actions.append(link('Pagos', '/counter/student-payments.html', { id: s.course_id }));
            if (can('students.data')) actions.append(link('Alumnos del curso', '/teacher/students.html', { id: s.course_id }));
            if (!actions.children.length) actions.textContent = '—';
            row.append(cell(s.name), cell(teams.get(s.team_id) || s.team_id), cell(coordinators.get(s.coordinator_id) || s.coordinator_id || '—'), cell(s.course_name), cell([months[Number(s.month) - 1], s.year].filter(Boolean).join(' ') || '—'), cell(statusBadge(s.state)), cell(actions)); $('Rows').append(row);
        }
        if (!rows.length) empty(next ? 'No hay coincidencias en este bloque. Puedes continuar la búsqueda.' : 'No hay inscripciones para esta selección.', 7);
        $('Count').textContent = `Página ${page + 1} · ${rows.length} ${rows.length === 1 ? 'inscripción' : 'inscripciones'}${next ? ' · Hay más registros' : ''}`;
    }
    async function load() {
        clearTimeout(filterTimer);
        const version = ++revision; controller?.abort(); controller = new AbortController();
        busy = true; loaded = false; next = null; buttons(); notice('Consultando inscripciones…'); empty('Cargando…', 7); $('Count').textContent = '';
        try {
            const params = new URLSearchParams(Object.entries(selected()).filter(([, v]) => v !== ''));
            if (trail[page]) params.set('after', trail[page]);
            const data = await api('students/community?' + params, { signal: controller.signal });
            if (version !== revision) return;
            if (!Array.isArray(data.students)) throw Error('Respuesta inesperada');
            next = data.next || null; loaded = true; render(data.students);
            notice($('Search').value.trim() && next ? 'La búsqueda revisa bloques de inscripciones. Continúa para consultar más coincidencias.' : '');
        } catch (e) { if (version !== revision || e.name === 'AbortError') return; empty('No se pudo consultar la comunidad.', 7); notice(e.message, true); }
        finally { if (version === revision) { busy = false; buttons(); } }
    }
    function restart() { clearTimeout(filterTimer); trail = [null]; page = 0; load(); }
    function scheduleRestart() {
        clearTimeout(filterTimer); ++revision; controller?.abort(); loaded = false; next = null; busy = true;
        buttons(); empty('Actualizando filtros…', 7); $('Count').textContent = '';
        filterTimer = setTimeout(restart, 300);
    }
    async function refresh() {
        clearTimeout(filterTimer);
        const version = ++revision; controller?.abort(); busy = true; loaded = false; buttons(); notice('Consultando cursos autorizados…');
        const controls = [...$('Filters').querySelectorAll('input,select,button')]; controls.forEach(el => el.disabled = true);
        try {
            const data = await api('students/community/options');
            if (version !== revision) return;
            if (!Array.isArray(data.courses) || !Array.isArray(data.teams) || !Array.isArray(data.coordinators)) throw Error('Respuesta inesperada');
            courses = data.courses; teams = new Map(data.teams.map(t => [t.id, t.name])); coordinators = new Map(data.coordinators.map(c => [c.id, c.name])); cascade(); restart();
        } catch (e) { if (version !== revision) return; busy = false; empty('No se pudieron consultar los filtros.', 7); notice(e.message, true); buttons(); }
        finally { controls.forEach(el => el.disabled = false); }
    }
    $('Filters').addEventListener('submit', e => { e.preventDefault(); restart(); });
    for (const id of ['Team', 'Coordinator', 'Course', 'Year', 'Month', 'State', 'Size']) {
        $(id).addEventListener('change', () => { cascade(); scheduleRestart(); });
    }
    $('Search').addEventListener('input', () => { clearTimeout(filterTimer); ++revision; controller?.abort(); busy = false; loaded = false; next = null; buttons(); empty('Presiona Consultar para buscar.', 7); $('Count').textContent = ''; notice(''); });
    $('Reset').addEventListener('click', () => { for (const id of ['Team', 'Coordinator', 'Course', 'Year', 'Month', 'State', 'Search']) $(id).value = ''; cascade(); restart(); });
    $('Previous').addEventListener('click', () => { if (!busy && page > 0) { page--; load(); } });
    $('Next').addEventListener('click', () => { if (!busy && next) { trail = trail.slice(0, page + 1); trail.push(next); page++; load(); } });
    $('Refresh').addEventListener('click', refresh); onViewReady(refresh);
})();
