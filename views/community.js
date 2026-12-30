// Vistas de consulta; reutilizan el shell y los permisos existentes.
const states = '<option value="">Todos</option><option value="active">Activo</option><option value="inactive">Inactivo</option>';
const select = (id,label,html='') => '<label>'+label+'<select id="'+id+'">'+html+'</select></label>';
const size = select('communitySize','Registros por página','<option>25</option><option>50</option><option>100</option>');
const search = '<label class="community-search">Buscar por nombre<input type="search" id="communitySearch" maxlength="120" placeholder="Nombre o apellidos" autocomplete="off"></label>';
const table = columns => '<div class="table-container"><table class="style-table community-table"><thead><tr>'+columns.map(c=>'<th scope="col">'+c+'</th>').join('')+'</tr></thead><tbody id="communityRows"></tbody></table></div>';
const footer = '<div class="community-pagination"><p id="communityCount" role="status"></p><div><button id="communityPrevious" type="button">‹ Anterior</button><button id="communityNext" type="button">Siguiente ›</button></div></div>';
module.exports = {
    '/iuc/users.html': {
        title:'Comunidad institucional',all:['users.read'],any:[],excludeScopes:['self'],nav:'Comunidad',
        styles:['/iuc/community.css'],scripts:['/iuc/community.js','/iuc/institutional.js'],search:false,
        markup:`<section class="info-section community-view">
        <div class="section-header"><h2>Comunidad institucional</h2><div class="community-actions">
        <a class="community-link" id="communityNewUser" href="/adviser/register.html?community=institutional" data-permission="users.create">+ Nuevo usuario</a>
        <button type="button" id="communityRefresh">Actualizar</button></div></div>
        <div class="community-filters">${search}${select('communityTeam','Equipo')}${select('communityRole','Rol')}${select('communityState','Estado',states)}${select('communitySort','Orden','<option value="asc">Nombre A–Z</option><option value="desc">Nombre Z–A</option>')}${size}<button type="button" id="communityReset">Limpiar filtros</button></div>
        <p class="community-notice" id="communityNotice" role="status"></p>
        ${table(['Nombre','Rol','Equipo','Contacto','Estado','Acciones'])}${footer}
        <div class="modal" id="communityEditModal" role="dialog" aria-modal="true" aria-labelledby="communityEditTitle" hidden>
        <div class="modal-content community-modal"><div class="community-modal-title"><h2 id="communityEditTitle">Editar usuario</h2><button type="button" id="communityClose" aria-label="Cerrar">×</button></div>
        <p id="communityEditInfo"></p><form id="communityEditForm" class="info-form">
        <label>Nombre<input name="first_name" required maxlength="150"></label><label>Primer apellido<input name="last_name" maxlength="150"></label><label>Segundo apellido<input name="second_last_name" maxlength="150"></label>
        <label>Teléfono<input name="phone" type="tel" maxlength="40"></label><label>Correo electrónico<input name="email" type="email" maxlength="254"></label><label>CURP<input name="curp" maxlength="30"></label>
        <p id="communityEditNotice" role="status"></p><div class="community-actions"><button type="button" id="communityCancel">Cancelar</button><button type="submit">Guardar cambios</button></div></form></div></div>
        </section>`
    },
    '/iuc/students.html': {
        title:'Comunidad estudiantil',all:[],any:['students.data','students.control'],nav:'Comunidad',
        styles:['/iuc/community.css'],scripts:['/iuc/community.js','/iuc/student-community.js'],search:false,
        markup:`<section class="info-section community-view">
        <div class="section-header"><h2>Comunidad estudiantil</h2><div class="community-actions">
        <a class="community-link" href="/adviser/register.html?scopeRegister=self" data-permission="users.create students.create courses.read users.read">+ Nuevo alumno</a>
        <a class="community-link secondary" href="/adviser/students.html" data-permission="students.data payments.read">Gestión de inscripciones y pagos</a>
        <button type="button" id="communityRefresh">Actualizar</button></div></div>
        <form id="communityFilters" class="community-filters">${search}${select('communityTeam','Equipo')}${select('communityCoordinator','Coordinador')}${select('communityCourse','Curso')}${select('communityYear','Año de inicio')}${select('communityMonth','Mes de inicio')}${select('communityState','Estado',states+'<option value="pending">Pendiente</option><option value="ended">Finalizado</option>')}${size}
        <button type="submit">Consultar</button><button type="button" id="communityReset">Limpiar filtros</button></form>
        <p class="community-notice" id="communityNotice" role="status"></p>
        ${table(['Estudiante','Equipo','Coordinador','Curso','Inicio','Estado','Acciones'])}${footer}
        </section>`
    }
};
