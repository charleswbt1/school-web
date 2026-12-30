(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const currentScope = sessionStorage.getItem('scope');
    const multiTeam = currentScope === 'global' || JSON.parse(sessionStorage.getItem('team_ids') || '[]').length > 1;
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const states = [['studentsActives', 'Activos', '#006b51', '✓'], ['studentsInactives', 'Inactivos', '#9d1933', '×'], ['studentPendings', 'Pendientes', '#8a5300', '!'], ['studentEndings', 'Finalizados', '#1758a8', '■'], ['studentsUnknown', 'Otros estados', '#475569', '?']];
    const labels = { active: 'Activo', inactive: 'Inactivo', pending: 'Pendiente', ended: 'Finalizado', cuota: 'Colegiaturas', titulo: 'Titulaciones', inscripcion: 'Inscripción', reinscripcion: 'Reinscripción', otro: 'Otros', sin_especificar: 'Sin especificar' };
    const fmt = new Intl.NumberFormat('es-MX');
    const money = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
    const str = v => String(v ?? '').trim();
    const num = v => Number.isFinite(Number(v)) ? Number(v) : 0;
    const cents = v => Math.round(num(v) * 100);
    const pct = (a, b) => b ? `${(a / b * 100).toLocaleString('es-MX', { maximumFractionDigits: 2 })}%` : '0%';
    const monthName = v => months[Number(v) - 1] || str(v);
    const localIds = ['dbTeam', 'dbCoordinator', 'dbCourse', 'dbStatus'];
    const communityKeys = ['students', ...states.map(s => s[0])];
    const countKeys = ['paymentStudents', 'titlePaymentStudents', 'titlePeriodPaymentStudents', 'totalPaymentStudents', 'paymentCount', 'extensionStudents'];
    const moneyKeys = ['amount', 'titleAmount', 'titlePeriodAmount', 'totalAmount', 'onTimeAmount', 'extensionAmount'];
    let teams = [], loaded = false, controller, sequence = 0, lastPeriod = '', updated = '', periodTimer;
    const collapsed = new Set();
    function node(tag, text, cls) { const e = document.createElement(tag); if (text !== undefined) e.textContent = text; if (cls) e.className = cls; return e; }
    function options(id, items, all = true) { const s = $(id), prev = s.value; s.replaceChildren(); if (all) s.add(new Option('Todos', '')); for (const [v, l] of items) s.add(new Option(l, v)); if ([...s.options].some(o => o.value === prev)) s.value = prev; }
    function unique(items) { return [...new Map(items.filter(([v]) => v)).entries()].sort((a, b) => a[1].localeCompare(b[1], 'es', { numeric: true })); }
    function scoped() { const team = $('dbTeam').value, co = $('dbCoordinator').value, course = $('dbCourse').value, status = $('dbStatus').value; return teams.filter(t => !team || t.team_id === team).map(t => ({ ...t, coordinators: t.coordinators.filter(c => !co || c.coordinator_id === co).map(c => ({ ...c, courses: c.courses.filter(r => (!course || r.course_id === course) && (!status || str(r.status) === status)) })).filter(c => !((course || status) && !c.courses.length)) })).filter(t => !((co || course || status) && !t.coordinators.length)); }
    function updateOptions() { options('dbTeam', unique(teams.map(t => [t.team_id, t.team_name]))); const ts = teams.filter(t => !$('dbTeam').value || t.team_id === $('dbTeam').value); const cs = ts.flatMap(t => t.coordinators); options('dbCoordinator', unique(cs.map(c => [c.coordinator_id, c.coordinator_name]))); const rows = cs.filter(c => !$('dbCoordinator').value || c.coordinator_id === $('dbCoordinator').value).flatMap(c => c.courses); options('dbCourse', unique(rows.map(r => [r.course_id, r.course_name]))); options('dbStatus', unique(rows.map(r => [str(r.status), labels[r.status] || str(r.status)]))); }
    function rowsOf(ts) { return ts.flatMap(t => t.coordinators.flatMap(c => c.courses)); }
    function totals(rows) { const t = {}; for (const k of [...communityKeys, ...countKeys, ...moneyKeys]) t[k] = 0; for (const r of rows) { for (const k of communityKeys) t[k] += num(r.community[k]); for (const k of countKeys) t[k] += num(r.finances[k]); for (const k of moneyKeys) t[k] += cents(r.finances[k]); } return t; }
    function card(title, value, detail, color) { const e = node('article', undefined, 'db-card'); e.style.setProperty('--accent', color || '#1e3a5f'); e.append(node('span', title), node('strong', value), node('small', detail)); return e; }
    function bars(id, items, format) { const el = $(id); el.replaceChildren(); const sorted = items.slice().sort((a, b) => b[1] - a[1]); const max = Math.max(1, ...sorted.map(x => Math.abs(x[1]))); for (const [name, value] of sorted) { const e = node('div', undefined, 'db-bar'), p = node('p'), track = node('div', undefined, 'db-track'), fill = node('div'); p.append(node('span', name), node('b', format(value))); fill.style.width = `${Math.abs(value) / max * 100}%`; if (value < 0) fill.classList.add('negative'); track.append(fill); e.append(p, track); el.append(e); } if (!sorted.length) el.append(node('p', 'Sin resultados', 'db-muted')); }
    function distribution(rows, key, field) { const map = new Map(); for (const r of rows) for (const item of (r.finances[key] || [])) { const k = str(item[field]) || 'sin_especificar'; map.set(k, (map.get(k) || 0) + cents(item.amount)); } return [...map].map(([k, v]) => [labels[k] || k, v]); }
    const cash = v => money.format(v / 100);
    function conceptDonut(rows) {
        const el = $('dbTypes'); el.replaceChildren();
        const items = distribution(rows, 'paymentTypes', 'type').filter(([, v]) => v !== 0).sort((a, b) => b[1] - a[1]);
        if (!items.length) { el.append(node('p', 'Sin ingresos por concepto', 'db-muted')); return; }
        if (items.some(([, v]) => v < 0)) {
            const detail = node('div', undefined, 'db-bars'); detail.id = 'dbConceptFallback'; el.append(detail);
            bars(detail.id, items, cash); el.append(node('p', 'Se muestran barras porque existen importes netos negativos.', 'db-muted')); return;
        }
        const total = items.reduce((sum, [, v]) => sum + v, 0);
        const colors = ['#2a6fb0', '#16865d', '#8055a5', '#d97706', '#0891b2', '#c74b50', '#64748b'];
        const chart = node('div', undefined, 'db-concept-ring'), center = node('div'), legend = node('div', undefined, 'db-legend db-concept-legend');
        center.append(node('strong', cash(total)), node('span', 'Total por concepto')); chart.append(center);
        let angle = 0; const segments = [];
        items.forEach(([name, value], i) => {
            const color = colors[i % colors.length], end = i === items.length - 1 ? 360 : angle + value / total * 360;
            segments.push(`${color} ${angle}deg ${end}deg`); angle = end;
            const line = node('p'), dot = node('i'); dot.style.background = color;
            line.append(dot, node('span', name), node('b', `${cash(value)} · ${pct(value, total)}`)); legend.append(line);
        });
        chart.style.background = `conic-gradient(${segments.join(',')})`; chart.setAttribute('aria-hidden', 'true'); el.append(chart, legend);
    }
    function tableCells(t) { return [t.students, t.studentsActives, t.studentPendings, t.studentsInactives, t.studentEndings].map(v => fmt.format(v)).concat([cash(t.onTimeAmount), cash(t.extensionAmount), cash(t.totalAmount)]).map(v => node('td', v)); }
    function incomeBars(items) {
        const el = $('dbIncomeBars'); el.replaceChildren();
        const sorted = items.slice().sort((a, b) => b[1].totalAmount - a[1].totalAmount);
        const max = Math.max(1, ...sorted.map(([, v]) => Math.abs(v.onTimeAmount) + Math.abs(v.extensionAmount)));
        for (const [name, v] of sorted) {
            const row = node('div', undefined, 'db-bar'), caption = node('p'), track = node('div', undefined, 'db-track db-stacked');
            caption.append(node('span', name), node('b', cash(v.totalAmount)));
            for (const [key, cls, label] of [['onTimeAmount', 'db-ontime', 'En tiempo'], ['extensionAmount', 'db-extension', 'Prórrogas']]) {
                const fill = node('div', undefined, cls); fill.style.width = `${Math.abs(v[key]) / max * 100}%`;
                fill.title = `${label}: ${cash(v[key])}`; if (v[key] < 0) fill.classList.add('db-refund'); track.append(fill);
            }
            const detail = node('p', undefined, 'db-income-detail'); detail.append(node('span', `En tiempo: ${cash(v.onTimeAmount)}`), node('span', `Prórrogas: ${cash(v.extensionAmount)}`));
            row.append(caption, track, detail); el.append(row);
        }
        if (!sorted.length) el.append(node('p', 'Sin resultados', 'db-muted'));
    }
    function summaryRow(name, t, cls, key) { const tr = node('tr', undefined, cls), td = node('td'); td.colSpan = 3; if (key) { const b = node('button', `${collapsed.has(key) ? '▸' : '▾'} ${name}`); b.type = 'button'; b.setAttribute('aria-expanded', String(!collapsed.has(key))); b.addEventListener('click', () => { if (collapsed.has(key)) collapsed.delete(key); else collapsed.add(key); render(); }); td.append(b); } else td.textContent = name; tr.append(td, ...tableCells(t)); return tr; }
    function stateCell(value) { const td = node('td'); td.append(statusBadge(value)); return td; }
    function render() {
        if (!loaded) return; const selected = scoped(), rows = rowsOf(selected), t = totals(rows); const cc = new Set(selected.flatMap(x => x.coordinators.map(c => c.coordinator_id)).filter(Boolean)).size; $('dbIndicators').replaceChildren(
            card('Coordinadores', fmt.format(cc), 'En la selección'),
            card('Cursos', fmt.format(rows.length), 'En la selección'),
            card('Ingreso total', cash(t.totalAmount), 'Todos los conceptos'),
            card('Ingresos en tiempo', cash(t.onTimeAmount), 'Sin prórroga registrada', '#16865d'),
            card('Prórrogas', cash(t.extensionAmount), 'Importe del periodo', '#d97706'),
            card('Alumnos totales', fmt.format(t.students), 'Inscripciones registradas'),
            ...['studentsActives', 'studentPendings', 'studentsInactives', 'studentEndings'].map(key => {
                const [k, l, color, symbol] = states.find(state => state[0] === key); return card(symbol + ' ' + l, fmt.format(t[k]), pct(t[k], t.students) + ' del total', color);
            })
        );
        $('dbTotal').textContent = fmt.format(t.students); const legend = $('dbLegend'); legend.replaceChildren(); let angle = 0; const segments = []; for (const [k, l, c, symbol] of states) { const end = angle + (t.students ? t[k] / t.students * 360 : 0); if (end > angle) segments.push(`${c} ${angle}deg ${end}deg`); angle = end; const p = node('p'), dot = node('i', symbol, 'db-state-marker'); dot.setAttribute('aria-hidden', 'true'); dot.style.background = c; p.append(dot, node('span', l), node('b', `${fmt.format(t[k])} · ${pct(t[k], t.students)}`)); legend.append(p); } $('dbDonut').style.background = segments.length ? `conic-gradient(${segments.join(',')})` : '#e2e8f0';
        const mode = $('dbGroup').value; const groups = mode === 'team' ? selected.map(x => [x.team_name, rowsOf([x])]) : mode === 'coordinator' ? selected.flatMap(x => x.coordinators.map(c => [c.coordinator_name + (multiTeam ? ` · ${x.team_name}` : ''), c.courses])) : selected.flatMap(x => x.coordinators.flatMap(c => c.courses.map(r => [`${r.course_name} · ${c.coordinator_name} · ${monthName(r.month)} ${r.year}`, [r]]))); const ranked = groups.map(([name, rs]) => [name, totals(rs)]); bars('dbStudentBars', ranked.map(([n, v]) => [n, v.students]), v => fmt.format(v)); incomeBars(ranked); conceptDonut(rows);
        const body = $('dbRows'); body.replaceChildren(); for (const team of selected) { const tk = `team:${team.team_id}`; if (multiTeam) { body.append(summaryRow(team.team_name, totals(rowsOf([team])), 'db-group', tk)); if (collapsed.has(tk)) continue; } for (const co of team.coordinators) { const ck = `co:${team.team_id}:${co.coordinator_id}`; if (currentScope !== 'coordinator' || !co.courses.length) { body.append(summaryRow(co.coordinator_name + (co.courses.length ? '' : ' · Sin cursos en el periodo'), totals(co.courses), 'db-coordinator', co.courses.length ? ck : null)); if (co.courses.length && collapsed.has(ck)) continue; } for (const r of co.courses) { const tr = node('tr', undefined, 'db-course'); tr.append(node('td', r.course_name), node('td', `${monthName(r.month)} ${r.year}`), stateCell(r.status), ...tableCells(totals([r]))); body.append(tr); } } } if (!rows.length) { const tr = node('tr'), td = node('td', 'No hay cursos para esta selección.'); td.colSpan = 11; tr.append(td); body.append(tr); } $('dbFoot').replaceChildren(summaryRow('Total general', t, '')); $('dbContent').hidden = false; $('dbNotice').textContent = `${lastPeriod} · ${rows.length} cursos${t.studentsUnknown ? ` · ${fmt.format(t.studentsUnknown)} alumnos con otros estados` : ''} · Actualizado: ${updated}`;
    }
    function normalize(data) { if (!Array.isArray(data)) throw Error('Respuesta inesperada'); return data.map(t => { if (!t || !Array.isArray(t.coordinators)) throw Error('Teams inválidos'); return { ...t, team_id: str(t.team_id), team_name: str(t.team_name) || 'Sin nombre', coordinators: t.coordinators.map(c => { if (!c || !Array.isArray(c.courses)) throw Error('Coordinadores inválidos'); return { ...c, coordinator_id: str(c.coordinator_id), coordinator_name: str(c.coordinator_name) || 'Sin nombre', courses: c.courses.map(r => { if (!r || !r.community || !r.finances) throw Error('Curso inválido'); for (const key of ['onTimeAmount', 'extensionAmount']) if (typeof r.finances[key] !== 'number' || !Number.isFinite(r.finances[key])) throw Error(`Métrica financiera faltante: ${key}`); return { ...r, course_id: str(r.course_id), course_name: str(r.course_name) || 'Sin nombre' }; }) }; }) }; }); }
    async function load() { clearTimeout(periodTimer); const seq = ++sequence; if (controller) controller.abort(); controller = new AbortController(); const y = $('dbYear').value, m = $('dbMonth').value; const period = `${months[Number(m) - 1]} ${y}`; $('dbRefresh').disabled = true; $('dbContent').hidden = true; loaded = false; $('dbNotice').textContent = `Consultando ${period}...`; try { const response = await fetch(`${apiUrl}/api/metrics/dashboard?${new URLSearchParams({ year: y, month: m })}`, { credentials: 'include', signal: controller.signal }); if (!response.ok) throw Error(`HTTP ${response.status}`); const data = normalize(await response.json()); if (seq !== sequence) return; teams = data; updateOptions(); loaded = true; lastPeriod = period; updated = new Date().toLocaleString('es-MX'); render(); } catch (e) { if (seq !== sequence || e.name === 'AbortError') return; console.error('Dashboard:', e); $('dbNotice').textContent = 'No se pudieron consultar las métricas. Presiona Actualizar para reintentar.'; } finally { if (seq === sequence) $('dbRefresh').disabled = false; } }
    function schedulePeriod() {
        clearTimeout(periodTimer); sequence++; controller?.abort(); loaded = false;
        $('dbContent').hidden = true; $('dbRefresh').disabled = false; $('dbNotice').textContent = 'Preparando consulta…';
        periodTimer = setTimeout(load, 350);
    }
    const now = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', year: 'numeric', month: 'numeric' }).formatToParts(new Date()); const year = Number(now.find(p => p.type === 'year').value), month = Number(now.find(p => p.type === 'month').value); options('dbYear', Array.from({ length: year - 1999 }, (_, i) => [String(year - i), String(year - i)]), false); options('dbMonth', months.map((m, i) => [String(i + 1), m]), false); $('dbYear').value = String(year); $('dbMonth').value = String(month); $('dbTeamLabel').hidden = !multiTeam; $('dbCoordinatorLabel').hidden = currentScope === 'coordinator'; options('dbGroup', multiTeam ? [['team', 'Equipo'], ['coordinator', 'Coordinador'], ['course', 'Curso']] : currentScope === 'team' ? [['coordinator', 'Coordinador'], ['course', 'Curso']] : [['course', 'Curso']], false); updateOptions();
    $('dbTeam').addEventListener('change', () => { $('dbCoordinator').value = ''; $('dbCourse').value = ''; updateOptions(); render(); }); $('dbCoordinator').addEventListener('change', () => { $('dbCourse').value = ''; updateOptions(); render(); });['dbCourse', 'dbStatus', 'dbGroup'].forEach(id => $(id).addEventListener('change', render));['dbYear', 'dbMonth'].forEach(id => $(id).addEventListener('change', schedulePeriod)); $('dbRefresh').addEventListener('click', load); $('dbReset').addEventListener('click', () => { localIds.forEach(id => $(id).value = ''); updateOptions(); render(); }); if (can('metrics.read')) load(); else { $('dbNotice').textContent = 'No tienes acceso a este dashboard.'; $('dbRefresh').disabled = true; }
})();
