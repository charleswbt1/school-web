// Vistas de access. Metadatos de acceso + contenido de cada pantalla.
module.exports = {
    "/admin/access.html": {
        title: "Roles y accesos",
        all: ["users.manage_access"],
        any: [],
        nav: "Administración",
        styles: ["/admin/access.css"],
        scripts: ["/admin/access.js"],
        search: false,
        markup: `
<div class="main-container">
<main class="access-page">
<header class="access-title"><div><h1>Roles y accesos</h1><p>Configura las operaciones permitidas y los equipos a los que puede acceder cada usuario.</p></div><button id="refreshAccess" type="button">Actualizar</button></header>
<p id="accessNotice" role="status"></p>
<div class="access-tabs"><button type="button" id="rolesTab" aria-pressed="true">Roles y permisos</button><button type="button" id="usersTab" aria-pressed="false">Acceso por usuario</button></div>
<section id="rolesView" class="access-grid">
<aside class="access-card"><div class="access-card-heading"><h2>Roles</h2><button id="newRole" type="button">＋ Nuevo</button></div><div id="rolesList"></div></aside>
<form id="roleForm" class="access-card">
<h2 id="roleTitle">Nuevo rol</h2><div class="access-fields">
<label>Identificador<input id="roleId" required maxlength="40" pattern="[a-z][a-z0-9_-]{1,39}"></label>
<label>Nombre<input id="roleName" required maxlength="100"></label>
<label>Alcance<select id="roleScope"><option value="team">Equipos autorizados</option><option value="coordinator">Cursos coordinados</option><option value="teacher">Cursos impartidos</option><option value="adviser">Cursos asignados</option><option value="self">Registros propios</option></select></label>
<label>Estado<select id="roleState"><option value="active">Activo</option><option value="inactive">Inactivo</option></select></label>
</div><label>Descripción<textarea id="roleDescription" maxlength="500" rows="2"></textarea></label>
<h3>Permisos por módulo</h3><div class="access-permissions" id="permissionsList"></div>
<h3>Roles que puede gestionar</h3><p class="access-help">Solo tiene efecto si también se concede el permiso de crear, editar o restablecer usuarios.</p><div id="manageableRoles" class="access-checks"></div>
<button type="submit" id="saveRole">Guardar rol</button>
</form></section>
<section id="usersView" class="access-card" hidden>
<div class="access-card-heading"><h2>Acceso por usuario</h2><button id="loadAccessUsers" type="button" hidden>Consultar otros usuarios</button></div><form id="userAccessForm">
<div class="access-fields">
<label>Usuario<select id="accessUser" required></select></label><label>Rol<select id="accessRole" required></select></label>
<label>Equipo principal<select id="primaryTeam" required></select></label>
</div>
<h3>Equipos adicionales</h3><p class="access-help">El equipo principal siempre está incluido. Selecciona solo los equipos adicionales necesarios.</p>
<div id="extraTeams" class="access-checks"></div>
<button id="saveUserAccess" type="submit">Guardar acceso</button>
</form></section>
</main></div>
        `
    },
    "/director/dashboard.html": {
        title: "Dashboard",
        all: ["metrics.read"],
        any: [],
        nav: "Inicio",
        styles: ["/director/dashboard.css"],
        scripts: ["/director/dashboard.js"],
        search: false,
        markup: `
<main class="main-container">
        
        <section class="dashboard">
            <header class="db-heading">
                <div><span class="db-eyebrow">Dashboard institucional</span>
                    <h1>IUC CONECTA</h1>
                </div>
                <button id="dbRefresh" type="button">Actualizar</button>
            </header>
            <div class="db-filters">
                <label>Año
                    <select id="dbYear"></select>
                </label>
                <label>Mes
                    <select id="dbMonth"></select>
                </label>
                <label id="dbTeamLabel">Equipo
                    <select id="dbTeam"></select>
                </label>
                <label id="dbCoordinatorLabel">Coordinador
                    <select id="dbCoordinator"></select>
                </label>
                <label>Curso
                    <select id="dbCourse"></select>
                </label>
                <label>Estado del curso
                    <select id="dbStatus"></select>
                </label>
                <button id="dbReset" type="button">Limpiar filtros</button>
            </div>
            <p id="dbNotice" role="status" aria-live="polite">Consultando métricas...</p>
            <div id="dbContent" hidden>
                <div id="dbIndicators" class="db-cards db-indicators"></div>
                <div class="db-section">
                    <h2>Comunidad escolar</h2>
                    <label>Agrupar gráficas por
                        <select id="dbGroup"></select>
                    </label>
                </div>
                <div class="db-panels">
                    <article class="db-panel">
                        <h3>Distribución de inscripciones</h3>
                        <div class="db-chart">
                            <div id="dbDonut" class="db-donut" aria-hidden="true">
                                <div><strong id="dbTotal">0</strong><span>Total</span></div>
                            </div>
                            <div id="dbLegend" class="db-legend"></div>
                        </div>
                    </article>
                    <article class="db-panel">
                        <h3>Inscripciones por agrupación</h3>
                        <div id="dbStudentBars" class="db-bars"></div>
                    </article>
                </div>
                <div class="db-section">
                    <h2>Finanzas</h2><span>MXN · Periodo seleccionado</span>
                </div>
                <div class="db-panels">
                    <article class="db-panel">
                        <h3>Ingresos por concepto</h3>
                        <div id="dbTypes" class="db-concept-chart"></div>
                    </article>
                    <article class="db-panel">
                        <h3>Ingresos en tiempo y prórrogas por agrupación</h3>
                        <div class="db-income-key"><span>En tiempo</span><span>Prórrogas</span></div>
                        <div id="dbIncomeBars" class="db-bars"></div>
                    </article>
                </div>
                <article class="db-panel">
                    <h3>Detalle consolidado</h3>
                    <p class="db-muted">Totales por inscripción, no por persona única. La comunidad histórica es una
                        aproximación basada en estados actuales y colegiaturas. Los pagos sin bandera de prórroga se
                        incluyen en ingresos en tiempo; su puntualidad histórica no está
                        confirmada.</p>
                    <div class="db-table-wrap">
                        <table class="db-table">
                            <thead>
                                <tr>
                                    <th scope="col">Curso / agrupación</th>
                                    <th scope="col">Inicio</th>
                                    <th scope="col">Estado</th>
                                    <th scope="col">Alumnos</th>
                                    <th scope="col">Activos</th>
                                    <th scope="col">Pendientes</th>
                                    <th scope="col">Inactivos</th>
                                    <th scope="col">Finalizados</th>
                                    <th scope="col">En tiempo</th>
                                    <th scope="col">Prórrogas</th>
                                    <th scope="col">Ingreso total</th>
                                </tr>
                            </thead>
                            <tbody id="dbRows"></tbody>
                            <tfoot id="dbFoot"></tfoot>
                        </table>
                    </div>
                </article>
            </div>
        </section>
    </main>
        `
    },
    "/iuc/chat.html": {
        title: "Chat",
        all: ["chat.read"],
        any: [],
        nav: "Comunicación",
        styles: ["/iuc/chat.css"],
        scripts: ["/iuc/chat.js"],
        search: false,
        markup: `
<div class="main-container">
        
        <main class="chat-page">
            <section class="chat-layout" aria-label="Chat escolar">
                <aside class="conversations-panel">
                    <div class="panel-heading">
                        <div>
                            <h1>Conversaciones</h1>
                        </div>
                        <button id="newConversationBtn" data-permission="chat.create chat.contacts" class="icon-button" type="button" title="Nueva conversación"
                            aria-label="Nueva conversación">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                stroke-width="2" stroke-linecap="round" aria-hidden="true">
                                <path d="M12 5v14 M5 12h14" />
                            </svg>
                        </button>
                    </div>
                    <label class="search-box" for="searchConversations">
                        <span aria-hidden="true">⌕</span>
                        <input id="searchConversations" type="search" placeholder="Buscar conversaciones..."
                            autocomplete="off">
                    </label>
                    <div id="conversationsList" class="conversations-list">
                        <div class="loading-state">Cargando conversaciones…</div>
                    </div>
                </aside>
                <section class="messages-panel">
                    <header id="chatHeader" class="chat-header">
                        <button id="chatBackBtn" class="icon-button chat-back" type="button" aria-label="Volver a conversaciones">‹</button>
                        <div class="empty-avatar">✉</div>
                        <div class="chat-header-copy">
                            <h2 id="chatTitle">Chat Escolar</h2>
                            <p id="chatSubtitle">Selecciona una conversación para comenzar</p>
                        </div>
                        <button id="refreshMessagesBtn" class="icon-button" type="button" title="Actualizar mensajes"
                            aria-label="Actualizar mensajes">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <path d="M20 11a8 8 0 1 0-2 6 M20 4v7h-7" />
                            </svg>
                        </button>
                    </header>
                    <div id="chatNotice" class="chat-notice" role="status" hidden></div>
                    <div id="messagesList" class="messages-list">
                        <div class="empty-chat">
                            <div class="empty-chat-icon">✉</div>
                            <h3>Tu espacio de comunicación</h3>
                            <p>Selecciona una conversación de la lista o inicia una nueva.</p>
                        </div>
                    </div>
                    <form id="messageForm" data-permission="chat.send" class="message-composer">
                        <label class="sr-only" for="messageInput">Escribe un mensaje</label>
                        <textarea id="messageInput" rows="1" maxlength="4000" placeholder="Escribe un mensaje..."
                            disabled></textarea>
                        <div class="composer-footer"><span id="messageHint">Selecciona una conversación para enviar
                                mensajes.</span><button id="sendMessageBtn" type="submit"
                                disabled><span>Enviar</span><span aria-hidden="true">➤</span></button></div>
                    </form>
                </section>
            </section>
        </main>
        <dialog id="newConversationDialog" class="conversation-dialog" aria-labelledby="newConversationTitle">
            <form id="newConversationForm" method="dialog">
                <div class="dialog-heading">
                    <div>
                        <p class="eyebrow">CHAT ESCOLAR</p>
                        <h2 id="newConversationTitle">Nueva conversación</h2>
                    </div><button id="closeDialogBtn" class="icon-button" type="button" aria-label="Cerrar">×</button>
                </div>
                <label>Tipo de conversación</label>
                <div class="conversation-types">
                    <label class="conversation-type-option"><input type="radio" name="conversationType" value="direct"
                            checked><span>Individual</span></label>
                    <label class="conversation-type-option"><input type="radio" name="conversationType"
                            value="group"><span>Grupal</span></label>
                </div>
                <div id="conversationNameContainer" hidden><label for="conversationName">Nombre del grupo</label><input
                        id="conversationName" name="name" type="text" maxlength="100"
                        placeholder="Ej. Grupo de Computación"></div>
                <label>Seleccionar participantes</label>
                <p class="form-help">Los grupos deben pertenecer al mismo curso. Puedes seleccionar hasta 29 contactos.
                </p>
                <div id="userSearchResults" class="user-search-results" aria-live="polite">
                    <div class="user-search-empty">Cargando participantes...</div>
                </div>
                <div class="selected-participants-header"><label>Participantes seleccionados</label><span
                        id="selectedParticipantsCount">0</span></div>
                <div id="selectedParticipants" class="selected-participants"></div>
                <p id="conversationDialogNotice" class="dialog-notice" role="status" hidden></p>
                <div class="dialog-actions"><button id="cancelDialogBtn" class="button-secondary"
                        type="button">Cancelar</button><button id="createConversationBtn" class="button-primary"
                        type="submit" disabled>Iniciar chat</button></div>
            </form>
        </dialog>
    </div>
        `
    },
    "/iuc/profile.html": {
        title: "Mi perfil",
        all: ["profile.read"],
        any: [],
        nav: "Cuenta",
        styles: ["/iuc/profile.css"],
        scripts: ["/iuc/profile.js"],
        search: false,
        markup: `
<div class="main-container">
        
        <section class="info-section">
            <div class="credential">
                <div class="credential-left-decoration"></div>
                <div class="credential-header">
                    <img src="https://storage.googleapis.com/school-source/web/logo.jpg"
                        alt="Instituto Universitario Conecta" class="credential-logo">
                    <div class="credential-school">
                        <h3>INSTITUTO UNIVERSITARIO</h3>
                        <h1>CONECTA</h1>
                    </div>
                </div>
                <div class="credential-photo">
                    <img src="" id="credential-photo">
                </div>
                <div class="credential-student">
                    <h2 id="credential-name"></h2>
                    <h4 id="credential-curp"></h4>
                    <h4 id="credential-email"></h4>
                    <h4 id="credential-phone"></h4>
                </div>
            </div>
        </section>
        <div class="info-section">
            <div class="profile-actions">
                <button id="button-update" data-permission="profile.update" onclick="editStudent()">Actualizar datos</button>
                <button type="button" id="profilePasswordBtn" data-permission="profile.password">Cambiar contraseña</button>
            </div>
            <section class="profile-security" aria-labelledby="profileSecurityTitle">
                <h2 id="profileSecurityTitle">Seguridad de la cuenta</h2>
                <p>Si perdiste un dispositivo o no reconoces un acceso, cierra todas tus sesiones.</p>
                <button id="logoutAllBtn" type="button">Cerrar sesiones en todos los dispositivos</button>
            </section>
        </div>
    </div>

    <div id="editStudentModal" class="modal">
        <div class="modal-content">
            <h2>Actualizar</h2>
            <form class="info-form" id="editStudentForm">
                <input type="hidden" id="editStudentId">
                <input type="hidden" id="editUserId">
                <label>Nombre</label>
                <input type="text" id="editFirstName" required>
                <label>Apellido Paterno</label>
                <input type="text" id="editLastName" required>
                <label>Apellido Materno</label>
                <input type="text" id="editSecondLastName" required>
                <label>CURP</label>
                <input type="text" id="editCurp" maxlength="18" required>
                <label>Teléfono</label>
                <input type="text" id="editPhone" required>
                <button type="submit">
                    Guardar
                </button>
            </form>
            <button type="button" id="button-password" data-permission="profile.password">
                Contraseña
            </button>
        </div>
    </div>
    <div id="editPasswordModal" class="modal">
        <div class="modal-content">
            <h2>Actualizar</h2>
            <form class="info-form" id="editPasswordForm">
                <label for="currentPassword">Contraseña actual</label>
                <input type="password" id="currentPassword" autocomplete="current-password" required>
                <label for="password">Nueva contraseña</label>
                <input type="password" id="password" autocomplete="new-password" required>
                <label>Confirma contraseña</label>
                <input type="password" id="confirmPassword" autocomplete="new-password" required>
                <p id="passwordMessage" class="message-error"></p>
                <button type="submit">
                    Guardar
                </button>
            </form>
        </div>
    </div>
        `
    }
};
