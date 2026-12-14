(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
    const count = new Intl.NumberFormat('es-MX');
    const pct = new Intl.NumberFormat('es-MX', { style: 'percent', maximumFractionDigits: 1 });
    const labels = { active: 'Activo', inactive: 'Inactivo', pending: 'Pendiente', ended: 'Finalizado', cuota: 'Colegiaturas', titulo: 'Titulaciones', inscripcion: 'Inscripciones', reinscripcion: 'Reinscripciones', sin_especificar: 'Sin especificar' };
    const colors = ['#286aa6', '#16865d', '#c28a19', '#8056a8', '#c74b50', '#64748b'];
    const str = v => String(v ?? '').trim();
    const num = v => Number.isFinite(Number(v)) ? Number(v) : 0;
    const cents = v => Math.round(num(v) * 100);
    const cash = v => money.format(v / 100);
    const fields = ['students', 'totalPaymentStudents', 'paymentCount', 'amount', 'titlePeriodAmount', 'totalAmount', 'titleAmount'];
    const monetary = new Set(fields.slice(3));
    const local = ['fnCoordinator', 'fnCourse', 'fnStatus'];
    let groups = [], loadedPeriod = null, loading = false, updated = '';
    function node(tag, text, cls) {
        const e = document.createElement(tag);
        if (text !== undefined) e.textContent = text;
        if (cls) e.className = cls;
        return e;
    }
    function options(id, entries, all = true) {
        const s = $(id), old = s.value;
        s.replaceChildren();
        if (all) s.add(new Option('Todos', ''));
        for (const [v, l] of entries) s.add(new Option(l, v));
        if ([...s.options].some(o => o.value === old)) s.value = old;
    }
    function unique(entries) {
        return [...new Map(entries)].sort((a, b) => a[1].localeCompare(b[1], 'es', { numeric: true }));
    }
    function totals(rows) {
        const t = Object.fromEntries(fields.map(k => [k, 0]));
        for (const r of rows) for (const k of fields) t[k] += monetary.has(k) ? cents(r[k]) : num(r[k]);
        t.other = t.totalAmount - t.amount - t.titlePeriodAmount;
        return t;
    }
    function breakdown(rows, key, field) {
        const map = new Map();
        for (const r of rows) for (const p of Array.isArray(r[key]) ? r[key] : []) {
            if (!p) continue;
            const k = str(p[field]) || 'sin_especificar';
            map.set(k, (map.get(k) || 0) + cents(p.amount));
        }
        return [...map].map(([key, value]) => ({ name: labels[key] || key, value })).sort((a, b) => b.value - a.value);
    }
    function setup() {
        const rows = groups.flatMap(g => g.courses);
        options('fnCoordinator', groups.map(g => [g.key, g.name]));
        updateCourseOptions();
        options('fnStatus', unique(rows.map(r => [str(r.status), labels[r.status] || str(r.status)]).filter(([k]) => k)));
    }
    function selection() {
        const [co, course, status] = local.map(k => $(k).value);
        return groups.filter(g => !co || g.key === co)
            .map(g => ({ ...g, courses: g.courses.filter(r => (!course || r.key === course) && (!status || str(r.status) === status)) }))
            .filter(g => g.courses.length);
    }
    function card(title, value, detail, color) {
        const e = node('article', undefined, 'fn-card');
        e.style.setProperty('--accent', color);
        e.append(node('span', title), node('strong', value), node('small', detail));
        return e;
    }
    function bars(id, entries) {
        const root = $(id);
        root.replaceChildren();
        const max = entries.reduce((m, e) => Math.max(m, Math.abs(e.value)), 1);
        for (const e of entries) {
            const bar = node('div', undefined, 'fn-bar'), p = node('p'), track = node('div', undefined, 'fn-track'), fill = node('div');
            p.append(node('span', e.name), node('b', cash(e.value)));
            fill.style.width = `${Math.abs(e.value) / max * 100}%`;
            if (e.value < 0) fill.classList.add('negative');
            track.append(fill);
            bar.append(p, track); root.append(bar);
        }
        if (!entries.length) root.append(node('p', 'Sin movimientos', 'fn-muted'));
    }
    function render() {
        if (!loadedPeriod) return;
        const selected = selection(), rows = selected.flatMap(g => g.courses), t = totals(rows);
        $('fnPeriod').textContent = `Periodo de pago: ${months[loadedPeriod.month - 1]} ${loadedPeriod.year}`;
        $('fnCards').replaceChildren(card('Ingresos del periodo', cash(t.totalAmount), 'Importe neto registrado', colors[0]), card('Colegiaturas', cash(t.amount), 'Cuotas del periodo', colors[1]), card('Titulaciones', cash(t.titlePeriodAmount), 'Solo del periodo', colors[3]), card('Otros conceptos', cash(t.other), 'Resto de ingresos netos', colors[2]), card('Inscripciones con pago', count.format(t.totalPaymentStudents), `De ${count.format(t.students)} inscripciones`, colors[0]), card('Movimientos registrados', count.format(t.paymentCount), 'Incluye ajustes registrados', colors[0]), card('Participación de pago', pct.format(t.students ? t.totalPaymentStudents / t.students : 0), 'No equivale a eficiencia de cobranza', colors[1]), card('Importe medio neto', cash(t.paymentCount ? Math.round(t.totalAmount / t.paymentCount) : 0), 'Ingreso neto / movimientos', colors[3]));
        const concepts = breakdown(rows, 'paymentTypes', 'type'), legend = $('fnLegend'); legend.replaceChildren(); const sum = concepts.reduce((s, e) => s + e.value, 0), valid = sum > 0 && concepts.every(e => e.value >= 0); let angle = 0; const segments = []; concepts.forEach((e, i) => { const color = colors[i % colors.length], p = node('p'), dot = node('i'); dot.style.background = color; p.append(dot, node('span', e.name), node('b', cash(e.value) + (valid ? ' · ' + pct.format(e.value / sum) : ''))); legend.append(p); if (valid && e.value > 0) { const end = angle + e.value / sum * 360; segments.push(`${color} ${angle}deg ${end}deg`); angle = end; } }); $('fnTotal').textContent = cash(t.totalAmount); $('fnDonut').style.background = segments.length ? `conic-gradient(${segments.join(',')})` : '#e2e8f0'; $('fnChartNote').textContent = valid ? '' : concepts.some(e => e.value < 0) ? 'La gráfica circular se omite cuando hay conceptos con saldo negativo.' : 'Sin distribución positiva para este periodo.'; if (!concepts.length) legend.append(node('p', 'Sin movimientos', 'fn-muted'));
        bars('fnBars', selected.map(g => ({ name: g.name, value: totals(g.courses).totalAmount })).sort((a, b) => b.value - a.value)); bars('fnSources', breakdown(rows, 'paymentSources', 'source'));
        const body = $('fnRows'); body.replaceChildren(); function cells(t) { return [count.format(t.students), count.format(t.totalPaymentStudents), cash(t.amount), cash(t.titlePeriodAmount), cash(t.other), cash(t.totalAmount), cash(t.titleAmount), count.format(t.paymentCount)].map(v => node('td', v)); } function summary(title, t, cls) { const tr = node('tr', undefined, cls), td = node('td', title); td.colSpan = 3; tr.append(td, ...cells(t)); return tr; } for (const g of selected) { const tr = node('tr', undefined, 'fn-group'), td = node('td', `${g.name} · ${g.courses.length} cursos`); td.colSpan = 11; tr.append(td); body.append(tr); for (const r of g.courses) { const tr = node('tr'), status = node('td'), badge = node('span', labels[r.status] || str(r.status) || '—', 'fn-badge'); if (['active', 'inactive'].includes(r.status)) badge.classList.add(r.status); status.append(badge); tr.append(node('td', str(r.course_name) || 'Sin nombre'), node('td', [months[Number(r.month) - 1] || str(r.month), str(r.year)].filter(Boolean).join(' ') || '—'), status, ...cells(totals([r]))); body.append(tr); } body.append(summary('Subtotal', totals(g.courses), 'fn-subtotal')); } if (!rows.length) { const tr = node('tr'), td = node('td', 'No hay cursos para esta selección.'); td.colSpan = 11; tr.append(td); body.append(tr); } $('fnFoot').replaceChildren(summary('Total general', t, '')); $('fnDashboard').hidden = false; $('fnNotice').textContent = `${rows.length} cursos · Actualizado: ${updated}`;
    }
    function updateCourseOptions() {
        const coordinator = $('fnCoordinator').value;
        const rows = groups.filter(g => !coordinator || g.key === coordinator).flatMap(g => g.courses);
        options('fnCourse', unique(rows.map(r => [r.key, str(r.course_name) || 'Sin nombre'])));
    }
    async function load() {
        if (loading) return;
        loading = true;
        const year = $('fnYear').value, month = $('fnMonth').value;
        for (const id of ['fnRefresh', 'fnYear', 'fnMonth', 'fnReset', ...local]) $(id).disabled = true; $('fnNotice').textContent = 'Consultando finanzas...';
        try {
            const query = new URLSearchParams({ year, month });
            const response = await fetch(`${apiUrl}/api/admin/finances?${query}`, { credentials: 'include' });
            if (!response.ok) throw new Error(`HTTP ${response.status}`); const data = await response.json();
            if (!Array.isArray(data) || data.some(g => !g || !Array.isArray(g.courses))) throw new Error('Respuesta inesperada');
            groups = data.map((g, i) => ({
                key: str(g.coordinator_id) || String(i),
                name: str(g.coordinator_name) || 'Sin nombre',
                courses: g.courses.filter(r => r && typeof r === 'object').map((r, j) => ({ ...r, key: JSON.stringify([g.coordinator_id || i, r.course_id || j]) }))
            }));
            loadedPeriod = { year, month: Number(month) };
            updated = new Date().toLocaleString('es-MX'); setup(); render();
        } catch (error) {
            console.error('Finanzas:', error);
            if (loadedPeriod) {
                $('fnYear').value = loadedPeriod.year;
                $('fnMonth').value = String(loadedPeriod.month);
            }
            $('fnNotice').textContent = loadedPeriod ? 'No se pudo actualizar. Se muestran los últimos datos disponibles.' : 'No se pudo consultar finanzas. Presiona Actualizar para reintentar.';
        } finally {
            loading = false;
            for (const id of ['fnRefresh', 'fnYear', 'fnMonth', 'fnReset', ...local]) $(id).disabled = false;
        }
    }
    const now = new Date();
    options('fnYear', Array.from({ length: now.getFullYear() - 1999 }, (_, i) => [String(now.getFullYear() - i), String(now.getFullYear() - i)]), false);
    options('fnMonth', months.map((m, i) => [String(i + 1), m]), false);
    $('fnYear').value = String(now.getFullYear());
    $('fnMonth').value = String(now.getMonth() + 1);
    setup();
    $('fnCoordinator').addEventListener('change', () => {
        $('fnCourse').value = '';
        updateCourseOptions();
        render();
    });
    $('fnCourse').addEventListener('change', render);
    $('fnStatus').addEventListener('change', render);
    ['fnYear', 'fnMonth'].forEach(id => $(id).addEventListener('change', load));
    $('fnRefresh').addEventListener('click', load);
    $('fnReset').addEventListener('click', () => {
        local.forEach(id => $(id).value = '');
        updateCourseOptions();
        render();
    });
    load();
})();
