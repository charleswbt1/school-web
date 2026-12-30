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
    active: ['Activo','✓'], inactive: ['Inactivo','×'],
    pending: ['Pendiente','!'], ended: ['Finalizado','■'],
    unknown: ['Otro estado','?']
});
function statusKey(value) {
    const key=String(value??'').trim().toLowerCase();
    return Object.hasOwn(portalStates,key)?key:'unknown';
}
function statusBadge(value) {
    const key=statusKey(value), [label,symbol]=portalStates[key];
    const badge=document.createElement('span'),icon=document.createElement('span');
    badge.className='portal-state portal-state-'+key;
    icon.setAttribute('aria-hidden','true'); icon.textContent=symbol;
    badge.append(icon,document.createTextNode(label));
    return badge;
}
function statusBadgeHtml(value) { return statusBadge(value).outerHTML; }
function statusRowClass(value) { return 'row-'+statusKey(value); }
function onViewReady(callback) {
    if (viewReady) Promise.resolve().then(callback).catch(console.error);
    else readyCallbacks.push(callback);
}
function syncPermissionControls(root = document) {
    for (const element of root.querySelectorAll('[data-permission],[data-permission-any]')) {
        const all = (element.dataset.permission || '').split(/\s+/).filter(Boolean);
        const any = (element.dataset.permissionAny || '').split(/\s+/).filter(Boolean);
        element.hidden = !allows({all, any});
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
        if (item.href === portalConfig.canonical) a.setAttribute('aria-current','page');
        return a;
    }
    for (const item of allowed) {
        if (['Inicio','Cuenta','Comunicación'].includes(item.group)) {
            nav.append(link(item)); continue;
        }
        if (!groups.has(item.group)) {
            const group = document.createElement('details');
            group.className = 'portal-nav-group';
            const summary = document.createElement('summary');
            summary.textContent = item.group;
            const list = document.createElement('div');
            list.className = 'portal-nav-links';
            group.append(summary,list); nav.append(group);
            group.addEventListener('toggle', () => {
                if (group.open) for (const details of groups.values()) if (details !== group) details.open = false;
            });
            groups.set(item.group,group);
        }
        const a = link(item), group = groups.get(item.group);
        group.lastElementChild.append(a);
        if(a.hasAttribute('aria-current'))group.classList.add('current');
    }
    nav.hidden = false;
    const hamburger = document.getElementById('hamburger');
    const closeMenu = () => {
        nav.classList.remove('open'); hamburger.setAttribute('aria-expanded','false');
        for (const group of groups.values()) group.open = false;
    };
    hamburger.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        hamburger.setAttribute('aria-expanded',String(open));
    });
    document.addEventListener('click', e => {
        if (!nav.contains(e.target) && !hamburger.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') closeMenu();
    });
    return allowed;
}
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
        const res = await fetch(apiUrl + '/api/auth/session', {credentials:'include',cache:'no-store'});
        if (res.status === 401) {
            sessionStorage.clear(); location.replace('/home/index.html'); return null;
        }
        if (!res.ok) throw new Error('No se pudo validar la sesión');
        const user = await res.json();
        if (!user.user_id || !Array.isArray(user.permissions)) throw new Error('Sesión inválida');
        activeSession = user; role = user.role;
        for (const [key,value] of Object.entries({
            role:user.role,userId:user.user_id,team_id:user.team_id,scope:user.scope,
            team_ids:JSON.stringify(user.team_ids||[]),permissions:JSON.stringify(user.permissions)
        })) sessionStorage.setItem(key,value ?? '');
        renderNavigation();
        return user;
    } catch(e) {
        console.error('Sesión:',e);
        activeSession = null; sessionStorage.clear();
        portalNotice('No se pudo comprobar tu sesión.',true);
        return null;
    }
}
document.getElementById('closeSession').addEventListener('click',async()=>{
    try {
        const res=await fetch(apiUrl+'/api/auth/logout',{method:'POST',credentials:'include'});
        if(!res.ok)throw new Error('No se pudo cerrar la sesión');
        sessionStorage.clear();location.replace('/home/index.html');
    }catch(e){await showError(e.message);}
});
const sessionReady = loadComponents();

function loadViewScript(src) {
    return new Promise((resolve,reject) => {
        const script = document.createElement('script');
        script.src=src; script.async=false;
        script.onload=resolve;
        script.onerror=()=>reject(new Error('No se pudo cargar '+src));
        document.body.append(script);
    });
}
function addTableTools() {
    if (!portalConfig.search) return;
    for (const table of document.querySelectorAll('#portalView .style-table')) {
        const body = table.tBodies[0], container = table.closest('.table-container');
        if (!body || !container || table.tHead?.rows.length !== 1) continue;
        const bar = document.createElement('div');bar.className = 'portal-table-tools';
        const search = document.createElement('input');search.type='search';
        search.placeholder='Buscar en la tabla…';search.setAttribute('aria-label','Buscar en la tabla');
        const count = document.createElement('span');count.setAttribute('role','status');
        bar.append(search,count);container.before(bar);
        const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
        const empty = document.createElement('tr');
        empty.dataset.searchEmpty='true';
        const td = document.createElement('td');td.colSpan=table.tHead.rows[0].cells.length;
        td.className='portal-table-empty';td.textContent='No hay coincidencias con tu búsqueda.';
        empty.append(td);
        const observer = new MutationObserver(refresh);
        function refresh() {
            observer.disconnect();
            empty.remove();
            const rows = Array.from(body.rows).filter(row => row.cells.length>1);
            const query=normalize(search.value.trim());
            let shown=0;
            for(const row of rows) {
                row.hidden=!!query && !normalize(row.textContent).includes(query);
                if(!row.hidden)shown++;
            }
            count.textContent=rows.length||query ? shown+' de '+rows.length+' registros' : '';
            if(query && rows.length && !shown)body.append(empty);
            observer.observe(body,{childList:true,subtree:true,characterData:true});
        }
        search.addEventListener('input',refresh);refresh();
    }
}
async function startPortal() {
    const session = await sessionReady;
    if (!session) return;
    if (portalConfig.home) {
        const preferred = ['/director/dashboard.html','/student/courses.html','/counter/courses.html',
            '/iuc/students.html','/iuc/users.html','/coordinator/contents.html','/teacher/exams.html',
            '/teacher/attendence.html','/adviser/register.html','/iuc/chat.html','/iuc/profile.html'];
        const available = portalConfig.menu.filter(allows);
        const first = preferred.map(href=>available.find(item=>item.href===href)).find(Boolean) || available[0];
        if (first) location.replace(first.href);
        else portalNotice('Tu cuenta no tiene módulos asignados. Contacta al administrador.');
        return;
    }
    const perMode = portalConfig.byId ? portalConfig.byId[new URLSearchParams(location.search).get('id')?'update':'create'] : null;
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
        for(const callback of readyCallbacks.splice(0)) {
            try { Promise.resolve(callback()).catch(console.error); } catch(e){console.error(e);}
        }
        addTableTools();
        document.getElementById('portalStatus').hidden = true;
        view.inert = false;
    } catch(e) {
        console.error('Cargar vista:',e);portalNotice('No se pudo cargar la pantalla.',true);
    }
}
startPortal();

function showSuccess(message) {
    return new Promise(resolve => {
        document.getElementById("alertOverlay").style.display = "block";
        document.getElementById("customAlert").style.display = "block";
        document.getElementById("alertCancelButton").style.display = "none";

        const icon = document.getElementById("alertIcon");

        icon.className = "alert-icon success";
        icon.innerHTML = "✓";

        document.getElementById("alertTitle").innerHTML = "ÉXITO";
        document.getElementById("alertMessage").textContent = String(message).replace(/<br\s*\/?\s*>/gi,"\n");

        const button = document.getElementById("alertButton");
        button.style.background = "#4CAF50";
        button.innerHTML = "CONTINUAR";
        button.onclick = () => {
            closeAlert();
            resolve();
        };
    });
}

function showConfirm(message) {
    return new Promise(resolve => {
        document.getElementById("alertOverlay").style.display = "block";
        document.getElementById("customAlert").style.display = "block";
        document.getElementById("alertCancelButton").style.display = "block";

        const icon = document.getElementById("alertIcon");

        icon.className = "alert-icon confirm";
        icon.innerHTML = "?";

        document.getElementById("alertTitle").innerHTML = "CONFIRMAR";
        document.getElementById("alertMessage").textContent = String(message).replace(/<br\s*\/?\s*>/gi,"\n");

        const button = document.getElementById("alertButton");
        button.style.background = "#2196F3";
        button.innerHTML = "ACEPTAR";
        button.onclick = () => {
            closeAlert();
            resolve(true);
        };

        const cancelButton = document.getElementById("alertCancelButton");
        cancelButton.style.background = "#f33321";
        cancelButton.innerHTML = "CANCELAR";
        cancelButton.onclick = () => {
            closeAlert();
            resolve(false);
        };

    });

}

function showError(message) {
    return new Promise(resolve => {

        document.getElementById("alertOverlay").style.display = "block";
        document.getElementById("customAlert").style.display = "block";
        document.getElementById("alertCancelButton").style.display = "none";

        const icon = document.getElementById("alertIcon");

        icon.className = "alert-icon error";
        icon.innerHTML = "✕";

        document.getElementById("alertTitle").innerHTML = "ERROR";
        document.getElementById("alertMessage").textContent = String(message).replace(/<br\s*\/?\s*>/gi,"\n");

        const button = document.getElementById("alertButton");
        button.style.background = "#F44336";
        button.innerHTML = "ACEPTAR";

        button.onclick = () => {
            document.getElementById("alertOverlay").style.display = "none";
            document.getElementById("customAlert").style.display = "none";
            resolve();
        };
    });
}

function closeAlert() {
    document.getElementById("alertOverlay").style.display = "none";
    document.getElementById("customAlert").style.display = "none";
    document.getElementById("alertCancelButton").style.display = "none";
}
