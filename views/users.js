// Vistas de users. Metadatos de acceso + contenido de cada pantalla.
module.exports = {
    "/adviser/register.html": {
        title: "Registrar usuario",
        all: ["users.create"],
        any: [],
        nav: "Administración",
        styles: [],
        scripts: ["/adviser/register.js"],
        search: false,
        markup: `
<div class="main-container">

        

        <section class="info-section">
            <div class="section-header">
                <h2>Bienvenido</h2>
                <button id="btn-bulk" class="btn-primary" style="display:none;"> Registro Masivo </button>
            </div>
            <form class="info-form" id="registerForm">
                <input type="text" id="register_nick_name" placeholder="Nombre de usuario" required>
                <div class="password-container">
                    <input type="password" id="register_password" placeholder="Contraseña (mínimo 8 caracteres)" minlength="8" required>
                    <span class="toggle-password" onclick="togglePassword()" id="togglePassword">
                        👁️
                    </span>
                </div>
                <input type="text" id="first_name" placeholder="Nombre" required>
                <input type="text" id="last_name" placeholder="Apellido Paterno" required>
                <input type="text" id="second_last_name" placeholder="Apellido Materno" required>
                <input type="text" id="curp" placeholder="CURP" required>
                <input type="tel" id="phone" placeholder="Teléfono" required>
                <input type="email" id="email" placeholder="Correo Electrónico">
                <select id="role" required style="display:none;"></select>
                <select id="courseId" style="display:none;"></select>
                <select id="adviserId" style="display:none;"></select>
                <button type="submit">
                    Registrar
                </button>
            </form>
        </section>

    </div>
        `
    },
    "/coordinator/advisers.html": {
        title: "Asesores",
        all: ["users.read"],
        any: [],
        nav: "Comunidad",
        styles: [],
        scripts: ["/coordinator/advisers.js"],
        search: true,
        markup: `
<div class="main-container">

        

        <section class="info-section">

            <div class="section-header">
                <h2>Asesores</h2> <button id="btn-add" data-permission="users.create" class="btn-primary"> + Nuevo Asesor </button>
            </div>
            <div class="table-container">
                <table class="style-table">
                    <thead>
                        <tr>
                            <th scope="col">Usuario</th>
                            <th scope="col">Nombre</th>
                            <th scope="col">Telefono</th>
                            <th scope="col">Email</th>
                            <th scope="col">Estado</th>
                        </tr>
                    </thead>
                    <tbody id="table-body">
                        <tr>
                            <td colspan="7">Cargando asesores...</td>
                        </tr>
                    </tbody>
                </table>
            </div>

        </section>

    </div>
        `
    },
    "/coordinator/bulk-register.html": {
        title: "Registro masivo",
        all: ["users.import","courses.read"],
        any: [],
        nav: null,
        styles: [],
        scripts: ["/coordinator/bulk-register.js"],
        search: false,
        markup: `
<div class="main-container">
        
        <section class="info-section">
            <div class="section-header">
                <h2>Registro Masivo</h2>
                <button id="downloadTemplate" class="btn-secondary">
                    📄 Descargar Plantilla
                </button>
            </div>
            <form class="info-form" id="csvForm">
                <select id="courseId"></select>
                <input type="file" id="csvFile" accept=".csv" required>
                <button type="submit">
                    Importar alumnos
                </button>
            </form>
        </section>
    </div>
        `
    },
    "/counter/teachers.html": {
        title: "Docentes",
        all: ["users.read"],
        any: [],
        nav: "Comunidad",
        styles: [],
        scripts: ["/counter/teachers.js"],
        search: true,
        markup: `
<div class="main-container">

        

        <section class="info-section">

            <div class="section-header">
                <h2>Docentes</h2> <button id="btn-add" data-permission="users.create" class="btn-primary"> + Nuevo Docente </button>
            </div>
            <div class="table-container">
                <table class="style-table">
                    <thead>
                        <tr>
                            <th scope="col">NickName</th>
                            <th scope="col">Nombre</th>
                            <th scope="col">Telefono</th>
                            <th scope="col">Email</th>
                            <th scope="col">Estado</th>
                        </tr>
                    </thead>
                    <tbody id="table-body">
                        <tr>
                            <td colspan="7">Cargando docentes...</td>
                        </tr>
                    </tbody>
                </table>
            </div>

        </section>

    </div>
        `
    }
};
