const apiUrl = window.IUC_CONFIG.apiUrl;
const showPrice = false;
const portalConfig = JSON.parse(document.getElementById('portalConfig').textContent);
let activeSession = null;
let role = '';
const readyCallbacks = [];
let viewReady = false;

function can(permission) {
    return Array.isArray(activeSession?.permissions) && activeSession.permissions.includes(permission);
}
function scope() { return activeSession?.scope || ''; }
function allows(item) {
    return !(item.excludeScopes || []).includes(scope()) && (item.all || []).every(can) && (!(item.any || []).length || item.any.some(can));
}
const portalStates = Object.freeze({
    active: ['Activo', '✓'], inactive: ['Inactivo', '×'],
    pending: ['Pendiente', '!'], ended: ['Finalizado', '■'],
    unknown: ['Otro estado', '?']
});
function statusKey(value) {
    const key = String(value ?? '').trim().toLowerCase();
    return Object.hasOwn(portalStates, key) ? key : 'unknown';
}
function statusBadge(value) {
    const key = statusKey(value), [label, symbol] = portalStates[key];
    const badge = document.createElement('span'), icon = document.createElement('span');
    badge.className = 'portal-state portal-state-' + key;
    icon.setAttribute('aria-hidden', 'true'); icon.textContent = symbol;
    badge.append(icon, document.createTextNode(label));
    return badge;
}
function statusBadgeHtml(value) { return statusBadge(value).outerHTML; }
function statusRowClass(value) { return 'row-' + statusKey(value); }
function onViewReady(callback) {
    if (viewReady) Promise.resolve().then(callback).catch(console.error);
    else readyCallbacks.push(callback);
}
function syncPermissionControls(root = document) {
    for (const element of root.querySelectorAll('[data-permission],[data-permission-any]')) {
        const all = (element.dataset.permission || '').split(/\s+/).filter(Boolean);
        const any = (element.dataset.permissionAny || '').split(/\s+/).filter(Boolean);
        element.hidden = !allows({ all, any });
    }
}
function renderNavigation() {
    const nav = document.getElementById('iucTopNav');
    nav.replaceChildren();
    const groups = new Map();
    const allowed = portalConfig.menu.filter(allows).filter(item =>
        !(item.href === '/counter/courses.html' && scope() === 'self' && can('students.own_courses'))
    );
    function link(item) {
        const a = document.createElement('a');
        a.href = item.href; a.textContent = item.label;
        if (item.href === portalConfig.canonical) a.setAttribute('aria-current', 'page');
        return a;
    }
    for (const item of allowed) {
        if (['Inicio', 'Cuenta', 'Comunicación'].includes(item.group)) {
            nav.append(link(item)); continue;
        }
        if (!groups.has(item.group)) {
            const group = document.createElement('details');
            group.className = 'portal-nav-group';
            const summary = document.createElement('summary');
            summary.textContent = item.group;
            const list = document.createElement('div');
            list.className = 'portal-nav-links';
            group.append(summary, list); nav.append(group);
            group.addEventListener('toggle', () => {
                if (group.open) for (const details of groups.values()) if (details !== group) details.open = false;
            });
            groups.set(item.group, group);
        }
        const a = link(item), group = groups.get(item.group);
        group.lastElementChild.append(a);
        if (a.hasAttribute('aria-current')) group.classList.add('current');
    }
    nav.hidden = false;
    const hamburger = document.getElementById('hamburger');
    const backdrop = document.getElementById('portalMenuBackdrop');
    const mobile = matchMedia('(max-width: 900px)');
    const setMenu = (open, restore = false) => {
        open = !!open && mobile.matches;
        nav.classList.toggle('open', open);
        hamburger.setAttribute('aria-expanded', String(open));
        hamburger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
        backdrop.hidden = !open;
        document.body.classList.toggle('portal-menu-open', open);
        if (!open) for (const group of groups.values()) group.open = false;
        if (open) { const current = nav.querySelector('details.current'); if (current) current.open = true;[...nav.querySelectorAll('a[aria-current="page"],summary,a')].find(el => el.getClientRects().length)?.focus(); }
        if (restore) hamburger.focus();
    };
    hamburger.addEventListener('click', () => setMenu(!nav.classList.contains('open'), nav.classList.contains('open')));
    backdrop.addEventListener('click', () => setMenu(false, true));
    nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', e => {
        if (!nav.contains(e.target) && !hamburger.contains(e.target) && !backdrop.contains(e.target)) setMenu(false);
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && nav.classList.contains('open')) setMenu(false, true);
        if (e.key === 'Tab' && nav.classList.contains('open')) {
            const controls = [hamburger, ...Array.from(nav.querySelectorAll('a,summary')).filter(el => el.getClientRects().length)];
            const first = controls[0], last = controls[controls.length - 1];
            if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
            else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
    });
    if (mobile.addEventListener) mobile.addEventListener('change', () => setMenu(false));
    else mobile.addListener(() => setMenu(false));
    return allowed;
}
// La sesión es validada por el servidor; el almacenamiento local no es autoridad.
let leavingPortal = false;
function leavePortal(expired = false, broadcast = false) {
    if (leavingPortal) return;
    leavingPortal = true; activeSession = null;
    document.getElementById('portalView').hidden = true;
    document.getElementById('iucTopNav').hidden = true;
    sessionStorage.clear();
    if (broadcast) { try { localStorage.setItem('iuc-session-ended', String(Date.now())); } catch { } }
    location.replace('/home/index.html' + (expired ? '?session=expired' : ''));
}
const originalFetch = window.fetch.bind(window);
window.fetch = async function (input, init) {
    const response = await originalFetch(input, init);
    try {
        const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url, location.href);
        if (url.origin === new URL(apiUrl, location.href).origin && url.pathname.startsWith('/api/') && response.status === 401) leavePortal(true);
    } catch { }
    return response;
};
window.addEventListener('storage', e => { if (e.key === 'iuc-session-ended') leavePortal(true); });
window.addEventListener('pagehide', e => { if (e.persisted) document.getElementById('portalView').hidden = true; });
window.addEventListener('pageshow', e => { if (e.persisted) { document.getElementById('portalView').hidden = true; location.reload(); } });

function portalNotice(message, retry = false) {
    const status = document.getElementById('portalStatus');
    status.replaceChildren(document.createTextNode(message));
    status.hidden = false;
    document.getElementById('portalView').hidden = true;
    if (retry) {
        const button = document.createElement('button');
        button.type = 'button'; button.textContent = 'Reintentar';
        button.addEventListener('click', () => location.reload());
        status.append(button);
    }
}
async function loadComponents() {
    try {
        const res = await fetch(apiUrl + '/api/auth/session', { credentials: 'include', cache: 'no-store' });
        if (res.status === 401) {
            leavePortal(true); return null;
        }
        if (!res.ok) throw new Error('No se pudo validar la sesión');
        const user = await res.json();
        if (!user.user_id || !Array.isArray(user.permissions)) throw new Error('Sesión inválida');
        activeSession = user; role = user.role;
        for (const [key, value] of Object.entries({
            role: user.role, userId: user.user_id, team_id: user.team_id, scope: user.scope,
            team_ids: JSON.stringify(user.team_ids || []), permissions: JSON.stringify(user.permissions)
        })) sessionStorage.setItem(key, value ?? '');
        renderNavigation();
        return user;
    } catch (e) {
        console.error('Sesión:', e);
        activeSession = null; sessionStorage.clear();
        portalNotice('No se pudo comprobar tu sesión.', true);
        return null;
    }
}
document.getElementById('closeSession').addEventListener('click', async e => {
    const button = e.currentTarget; if (button.disabled) return; button.disabled = true;
    try {
        const res = await fetch(apiUrl + '/api/auth/logout', { method: 'POST', credentials: 'include' });
        if (!res.ok) throw new Error('No se pudo cerrar la sesión. Intenta nuevamente.');
        leavePortal(false, true);
    } catch (e) { await showError(e.message); }
    finally { button.disabled = false; }
});
const sessionReady = loadComponents();

function loadViewScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src; script.async = false;
        script.onload = resolve;
        script.onerror = () => reject(new Error('No se pudo cargar ' + src));
        document.body.append(script);
    });
}
function addTableTools() {
    if (!portalConfig.search) return;
    for (const table of document.querySelectorAll('#portalView .style-table')) {
        const body = table.tBodies[0], container = table.closest('.table-container');
        if (!body || !container || table.tHead?.rows.length !== 1) continue;
        const bar = document.createElement('div'); bar.className = 'portal-table-tools';
        const search = document.createElement('input'); search.type = 'search';
        search.placeholder = 'Buscar en la tabla…'; search.setAttribute('aria-label', 'Buscar en la tabla');
        const count = document.createElement('span'); count.setAttribute('role', 'status');
        bar.append(search, count); container.before(bar);
        const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        const empty = document.createElement('tr');
        empty.dataset.searchEmpty = 'true';
        const td = document.createElement('td'); td.colSpan = table.tHead.rows[0].cells.length;
        td.className = 'portal-table-empty'; td.textContent = 'No hay coincidencias con tu búsqueda.';
        empty.append(td);
        const observer = new MutationObserver(refresh);
        function refresh() {
            observer.disconnect();
            empty.remove();
            const rows = Array.from(body.rows).filter(row => row.cells.length > 1);
            const query = normalize(search.value.trim());
            let shown = 0;
            for (const row of rows) {
                row.hidden = !!query && !normalize(row.textContent).includes(query);
                if (!row.hidden) shown++;
            }
            count.textContent = rows.length || query ? shown + ' de ' + rows.length + ' registros' : '';
            if (query && rows.length && !shown) body.append(empty);
            observer.observe(body, { childList: true, subtree: true, characterData: true });
        }
        search.addEventListener('input', refresh); refresh();
    }
}
async function startPortal() {
    const session = await sessionReady;
    if (!session) return;
    if (portalConfig.home) {
        const preferred = ['/director/dashboard.html', '/student/courses.html', '/counter/courses.html',
            '/iuc/students.html', '/iuc/users.html', '/coordinator/contents.html', '/teacher/exams.html',
            '/teacher/attendence.html', '/adviser/register.html', '/iuc/chat.html', '/iuc/profile.html'];
        const available = portalConfig.menu.filter(allows);
        const first = preferred.map(href => available.find(item => item.href === href)).find(Boolean) || available[0];
        if (first) location.replace(first.href);
        else portalNotice('Tu cuenta no tiene módulos asignados. Contacta al administrador.');
        return;
    }
    const perMode = portalConfig.byId ? portalConfig.byId[new URLSearchParams(location.search).get('id') ? 'update' : 'create'] : null;
    if (!allows(portalConfig) || perMode && !can(perMode)) {
        portalNotice('No tienes permiso para acceder a esta pantalla.');
        return;
    }
    const view = document.getElementById('portalView');
    syncPermissionControls(view);
    view.hidden = false;
    try {
        for (const src of portalConfig.scripts) await loadViewScript(src);
        viewReady = true;
        for (const callback of readyCallbacks.splice(0)) {
            try { Promise.resolve(callback()).catch(console.error); } catch (e) { console.error(e); }
        }
        addTableTools();
        document.getElementById('portalStatus').hidden = true;
        view.inert = false;
    } catch (e) {
        console.error('Cargar vista:', e); portalNotice('No se pudo cargar la pantalla.', true);
    }
}
startPortal();

const alertQueue = [];
let currentAlert = null;
function queueAlert(type, message) { return new Promise(resolve => { alertQueue.push({ type, message, resolve }); displayNextAlert(); }); }
function displayNextAlert() {
    if (currentAlert || !alertQueue.length) return;
    const item = alertQueue.shift();
    currentAlert = { ...item, focus: document.activeElement };
    const icon = document.getElementById('alertIcon'), accept = document.getElementById('alertButton'), cancel = document.getElementById('alertCancelButton');
    const info = { success: ['✓', 'Éxito', 'Continuar', '#006b51'], confirm: ['?', 'Confirmar', 'Aceptar', '#1758a8'], error: ['×', 'Error', 'Aceptar', '#9d1933'] }[item.type];
    icon.className = 'alert-icon ' + item.type; icon.textContent = info[0]; icon.setAttribute('aria-hidden', 'true');
    document.getElementById('alertTitle').textContent = info[1];
    document.getElementById('alertMessage').textContent = String(item.message).replace(/<br\s*\/?\s*>/gi, '\n');
    accept.textContent = info[2]; accept.style.background = info[3]; accept.onclick = () => closeAlert(true);
    cancel.textContent = 'Cancelar'; cancel.style.background = '#475569'; cancel.style.display = item.type === 'confirm' ? 'block' : 'none'; cancel.onclick = () => closeAlert(false);
    document.getElementById('alertOverlay').style.display = 'block'; document.getElementById('customAlert').style.display = 'block';
    (item.type === 'confirm' ? cancel : accept).focus();
}
function showSuccess(message) { return queueAlert('success', message); }
function showConfirm(message) { return queueAlert('confirm', message); }
function showError(message) { return queueAlert('error', message); }
function closeAlert(accepted = false) {
    if (!currentAlert) return;
    const previous = currentAlert; currentAlert = null;
    document.getElementById('alertOverlay').style.display = 'none';
    document.getElementById('customAlert').style.display = 'none';
    document.getElementById('alertCancelButton').style.display = 'none';
    if (previous.focus?.isConnected) previous.focus.focus();
    previous.resolve(previous.type === 'confirm' ? accepted : undefined);
    displayNextAlert();
}
document.addEventListener('keydown', e => {
    if (!currentAlert) return;
    if (e.key === 'Escape') { e.preventDefault(); closeAlert(false); }
    if (e.key === 'Tab') {
        const accept = document.getElementById('alertButton'), cancel = document.getElementById('alertCancelButton'), last = currentAlert.type === 'confirm' ? cancel : accept;
        if (e.shiftKey && document.activeElement === accept) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); accept.focus(); }
    }
});
