(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const filters = ['cmCoordinator', 'cmCourse', 'cmYear', 'cmMonth', 'cmStatus'];
    const states = [
        ['studentsActives', 'Activos', '#16865d'], ['studentsInactives', 'Inactivos', '#c74b50'],
        ['studentPendings', 'Pendientes', '#c28a19'], ['studentEndings', 'Finalizados', '#3678b5']
    ];
    const labels = { active: 'Activo', inactive: 'Inactivo', pending: 'Pendiente', ended: 'Finalizado' };
    const fmt = new Intl.NumberFormat('es-MX');
    const number = n => Number.isFinite(Number(n)) && Number(n) >= 0 ? Number(n) : 0;
    const str = v => String(v ?? '').trim();
    const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const month = v => monthNames[Number(v) - 1] || str(v);
    let groups = [], loading = false, loaded = false, lastUpdated = '';
    function node(tag, text, cls) {
        const el = document.createElement(tag);
        if (text !== undefined) el.textContent = text;
        if (cls) el.className = cls;
        return el;
    }
    function totals(rows) {
        const t = { students: 0 };
        states.forEach(([k]) => t[k] = 0);
        for (const r of rows) {
            t.students += number(r.students);
            states.forEach(([k]) => t[k] += number(r[k]));
        }
        return t;
    }
    function options(id, values) {
        const select = $(id), previous = select.value;
        select.replaceChildren(new Option('Todos', ''));
        for (const [value, label] of values) select.add(new Option(label, value));
        if ([...select.options].some(o => o.value === previous)) select.value = previous;
    }
    function unique(values) {
        return [...new Set(values.filter(Boolean))]
            .sort((a, b) => a.localeCompare(b, 'es', { numeric: true }))
            .map(v => [v, v]);
    }
    function setupFilters() {
        const rows = groups.flatMap(g => g.courses);
        options('cmCoordinator', groups.map(g => [g.key, g.name]));
        updateCourseOptions();
        options('cmYear', unique(rows.map(r => str(r.year))).reverse());
        options('cmMonth', unique(rows.map(r => month(r.month))));
        options('cmStatus', unique(rows.map(r => str(r.status))).map(([v]) => [v, labels[v] || v]));
    }
    function filtered() {
        const [co, course, year, mo, status] = filters.map(id => $(id).value);
        const constrained = Boolean(course || year || mo || status);
        return groups.filter(g => !co || g.key === co)
            .map(g => ({ ...g, courses: g.courses.filter(r => (!course || str(r.course_name) === course) && (!year || str(r.year) === year) && (!mo || month(r.month) === mo) && (!status || str(r.status) === status)) }))
            .filter(g => !constrained || g.courses.length);
    }
    function card(title, value, detail, color) {
        const el = node('article', undefined, 'cm-card');
        el.style.setProperty('--accent', color);
        el.append(node('span', title), node('strong', fmt.format(value)), node('small', detail));
        return el;
    }
    function pct(n, total) {
        return total ? (n / total * 100).toLocaleString('es-MX', { maximumFractionDigits: 1 }) + '%' : '0%';
    }
    function render() {
        if (!loaded) return;
        const selected = filtered(), rows = selected.flatMap(g => g.courses), t = totals(rows);
        $('cmCards').replaceChildren(card('Coordinadores', selected.length, 'En la selección', '#1e3a5f'), card('Cursos', rows.length, 'En la selección', '#1e3a5f'), card('Inscripciones', t.students, 'Total registrado', '#1e3a5f'), card('Promedio por curso', rows.length ? Math.round(t.students / rows.length * 10) / 10 : 0, 'Inscripciones / curso', '#1e3a5f'), ...states.map(([k, label, color]) => card(label, t[k], pct(t[k], t.students) + ' del total', color)));
        $('cmTotal').textContent = fmt.format(t.students);
        const legend = $('cmLegend');
        legend.replaceChildren();
        let angle = 0;
        const segments = [];
        const distributionTotal = states.reduce((sum, [k]) => sum + t[k], 0);
        for (const [k, label, color] of states) {
            const end = angle + (distributionTotal ? t[k] / distributionTotal * 360 : 0);
            if (end > angle) segments.push(`${color} ${angle}deg ${end}deg`);
            angle = end;
            const line = node('p');
            const dot = node('i');
            dot.style.background = color;
            line.append(dot, node('span', label), node('b', `${fmt.format(t[k])} · ${pct(t[k], t.students)}`));
            legend.append(line);
        }
        $('cmDonut').style.background = segments.length ? `conic-gradient(${segments.join(',')})` : '#e2e8f0';
        const bars = $('cmBars');
        bars.replaceChildren();
        const ranked = selected.map(g => ({ name: g.name, total: totals(g.courses).students })).sort((a, b) => b.total - a.total);
        const max = Math.max(1, ...ranked.map(g => g.total));
        for (const g of ranked) {
            const bar = node('div', undefined, 'cm-bar'), caption = node('p'), track = node('div', undefined, 'cm-track'), fill = node('div');
            caption.append(node('span', g.name), node('b', fmt.format(g.total)));
            fill.style.width = `${g.total / max * 100}%`;
            track.append(fill);
            bar.append(caption, track);
            bars.append(bar);
        }
        if (!ranked.length) bars.append(node('p', 'Sin resultados', 'cm-muted'));
        const body = $('cmRows');
        body.replaceChildren();
        function summary(title, data, cls) {
            const tr = node('tr', undefined, cls), td = node('td', title);
            td.colSpan = 3;
            tr.append(td, ...['students', ...states.map(s => s[0])].map(k => node('td', fmt.format(data[k]))));
            return tr;
        }
        for (const g of selected) {
            const heading = node('tr', undefined, 'cm-group'), td = node('td', `${g.name} · ${g.courses.length} cursos`);
            td.colSpan = 8; heading.append(td);
            body.append(heading);
            for (const r of g.courses) {
                const tr = node('tr'), statusCell = node('td'), badge = node('span', labels[r.status] || str(r.status) || '—', 'cm-badge');
                if (['active', 'inactive'].includes(r.status)) badge.classList.add(r.status);
                statusCell.append(badge);
                tr.append(node('td', str(r.course_name) || 'Sin nombre'), node('td', [month(r.month), str(r.year)].filter(Boolean).join(' ') || '—'), statusCell, ...['students', ...states.map(s => s[0])].map(k => node('td', fmt.format(number(r[k])))));
                body.append(tr);
            }
            body.append(summary('Subtotal', totals(g.courses), 'cm-subtotal'));
        }
        if (!rows.length) {
            const tr = node('tr'), td = node('td', 'No hay cursos para esta selección.');
            td.colSpan = 8; tr.append(td);
            body.append(tr);
        }
        $('cmFoot').replaceChildren(summary('Total general', t, ''));
        $('cmDashboard').hidden = false;
        $('cmNotice').textContent = `${rows.length} cursos · Actualizado: ${lastUpdated}`;
    }
    function updateCourseOptions() {
        const coordinator = $('cmCoordinator').value;
        const rows = groups.filter(g => !coordinator || g.key === coordinator).flatMap(g => g.courses);
        options('cmCourse', unique(rows.map(r => str(r.course_name))));
    }
    async function load() {
        if (loading) return;
        loading = true;
        $('cmRefresh').disabled = true;
        $('cmNotice').textContent = 'Consultando comunidad...';
        try {
            const response = await fetch(`${apiUrl}/api/admin/community`, { credentials: 'include' });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data) || data.some(g => !g || !Array.isArray(g.courses))) throw new Error('Respuesta inesperada');
            groups = data.map((g, i) => ({ key: String(i), name: str(g.coordinator_name) || 'Sin nombre', courses: g.courses.filter(r => r && typeof r === 'object') }));
            filters.forEach(id => $(id).value = '');
            setupFilters();
            loaded = true;
            lastUpdated = new Date().toLocaleString('es-MX');
            render();
        } catch (error) {
            console.error('Comunidad:', error); $('cmNotice').textContent = loaded ? 'No se pudo actualizar. Se muestran los últimos datos disponibles.' : 'No se pudo consultar la comunidad. Presiona Actualizar para reintentar.';
        } finally {
            loading = false;
            $('cmRefresh').disabled = false;
        }
    }
    $('cmCoordinator').addEventListener('change', () => {
        $('cmCourse').value = '';
        updateCourseOptions();
        render();
    });
    filters.filter(id => id !== 'cmCoordinator').forEach(id => $(id).addEventListener('change', render));
    $('cmReset').addEventListener('click', () => {
        filters.forEach(id => $(id).value = '');
        updateCourseOptions();
        render();
    });
    $('cmRefresh').addEventListener('click', load);
    setupFilters();
    load();
})();
