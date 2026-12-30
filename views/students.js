// Vistas de estudiantes, control y pagos.
module.exports = {
    "/adviser/students.html": {
        title: "Alumnos",
        all: ["students.data"],
        any: [],
        nav: "Comunidad",
        styles: ["/adviser/receipt.css"],
        scripts: ["https://html2canvas.hertzen.com/dist/html2canvas.min.js","/adviser/students.js","/adviser/modal-payments.js"],
        search: true,
        markup: `

<div class="main-container">
        
        <div class="body-container">
            <section class="info-section">
                <div class="section-header">
                    <h2>Alumnos</h2> <button id="btn-add" class="btn-primary"> + Nuevo Alumno </button>
                </div>
                <div class="table-container">
                    <table class="style-table">
                        <thead>
                            <tr>
                                <th scope="col">CURP</th>
                                <th scope="col">Nombre</th>
                                <th scope="col">Nombre Curso</th>
                                <th scope="col">Telefono</th>
                                <th scope="col">Asesor</th>
                                <th scope="col">Pagos</th>
                            </tr>
                        </thead>
                        <tbody id="students-table-body">
                            <tr>
                                <td colspan="7">Cargando alumnos...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    </div>
        
<div class="modal" id="contentModal">
    <div class="modal-content">
        <h2>Comprobante de Pago</h2>
        <form class="info-form" id="payForm">
            <input type="file" id="invoiceImage" accept="image/*,.pdf" required hidden>
            <label for="invoiceImage" class="file-btn">Seleccionar Archivo</label>
            <img id="previewImage" class="preview-image" style="display:none;" alt="Vista previa">
            <input type="text" id="amount" placeholder="Monto" min="0" required>
            <label id="bill-year"></label>
            <label id="bill-month"></label>
            <label id="student-name"></label>
            <div class="checkbox-container" hidden>
                <input type="checkbox" id="refund">
                <label for="refund">Es una devolución</label>
            </div>
            <label id="bill-type" hidden></label>
            <label id="student-id-pay" hidden></label>
            <label id="course-id" hidden></label>
            <button type="submit">
                Crear Factura
            </button>
        </form>
    </div>
</div>

<div class="modal" id="receiptModal">
    <div class="modal-content-receipt" id="receiptModalTemplate"></div>
</div>

<div class="modal-image" id="imageModal" onclick="closeImage()">
    <img id="payImage">
</div>

<div id="modal-container"></div>
        `
    },
    "/coordinator/control-students.html": {
        title: "Control de alumnos",
        all: ["students.control"],
        any: [],
        nav: null,
        styles: [],
        scripts: ["/student/student-documents.js","/coordinator/control-students.js"],
        search: false,
        markup: `

<div class="main-container">

        

        <section class="info-section">
            <div class="section-header">
                <h2 id="course-name"></h2>
            </div>
            <div class="table-container">
                <table id="studentsTable" class="style-table"></table>
            </div>
        </section>

    </div>
        
<div class="modal" id="contentDocumentModal">
    <div class="modal-content">
        <h2>Documento</h2>
        <form class="info-form" id="documentForm">
            <input type="file" id="invoiceImage" accept="image/*,.pdf" required hidden>
            <label for="invoiceImage" class="file-btn">Seleccionar Archivo</label>
            <img id="previewImage" class="preview-image" style="display:none;" alt="Vista previa">
            <label id="student-name"></label>
            <label id="document-type"></label>
            <label id="student-id"></label>
            <label id="course-id" style="display: none;"></label>
            <label id="document-id" style="display: none;"></label>
            <button type="submit">
                Subir Documento
            </button>
        </form>
    </div>
</div>


<div id="editStudentModal" class="modal">
    <div class="modal-content">
        <h2>Editar Alumno</h2>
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
            <label>Clave</label>
            <input type="text" id="editSchoolId">
            <label>Estado</label>
            <select id="studentState">
                <option value="active">Activo</option>
                <option value="inactive">Inactivo</option>
                <option value="pending">Pendiente</option>
            </select>
            <button type="submit">
                Guardar Cambios
            </button>
        </form>
        <button id="button-password" data-permission="users.reset_password">
            Contraseña
        </button>
    </div>
</div>

<div id="constancyModal" class="modal">
    <div class="modal-content">
        <h2>Constancia</h2>
        <form class="info-form" id="constancyForm">
            <input type="hidden" id="constancyStudentId">
            <input type="text" id="constancyWhom" required>
            <label>Texto adicional</label>
            <input type="text" id="constancyAdditionalText">
            <button type="submit">
                Descargar Constancia
            </button>
        </form>
    </div>
</div>

<div class="modal-image" id="imageModal" onclick="closeImage()">
    <img id="payImage">
</div>
        `
    },
    "/coordinator/count-advisers.html": {
        title: "Conteo de asesores",
        all: ["students.control","users.read"],
        any: [],
        nav: null,
        styles: [],
        scripts: ["/coordinator/count-advisers.js"],
        search: false,
        markup: `

<div class="main-container">

        

        <section class="info-section">

            <div class="section-header">
                <h2 id="title-course">Asesores</h2>
            </div>
            <div class="table-container">
                <table class="style-table">
                    <thead>
                        <tr>
                            <th scope="col">Nombre</th>
                            <th scope="col">Telefono</th>
                            <th scope="col">Pagado</th>
                            <th scope="col">Pendiente</th>
                            <th scope="col">Baja</th>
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
    "/counter/student-payments.html": {
        title: "Pagos",
        all: ["students.control","payments.read"],
        any: [],
        nav: null,
        styles: ["/adviser/receipt.css"],
        scripts: ["https://html2canvas.hertzen.com/dist/html2canvas.min.js","/counter/student-payments.js","/adviser/modal-payments.js"],
        search: false,
        markup: `

<div class="main-container">
        
        <section class="info-section">
            <div class="section-header">
                <h2 id="course-name"></h2>
            </div>
            <div class="table-container">
                <table id="studentsTable" class="style-table"></table>
            </div>
        </section>
    </div>
        
<div class="modal" id="contentModal">
    <div class="modal-content">
        <h2>Comprobante de Pago</h2>
        <form class="info-form" id="payForm">
            <input type="file" id="invoiceImage" accept="image/*,.pdf" required hidden>
            <label for="invoiceImage" class="file-btn">Seleccionar Archivo</label>
            <img id="previewImage" class="preview-image" style="display:none;" alt="Vista previa">
            <input type="text" id="amount" placeholder="Monto" min="0" required>
            <label id="bill-year"></label>
            <label id="bill-month"></label>
            <label id="student-name"></label>
            <div class="checkbox-container">
                <input type="checkbox" id="refund">
                <label for="refund">Es una devolución</label>
            </div>
            <div class="checkbox-container" hidden>
                <input type="checkbox" id="extension">
                <label for="extension">Es una prorroga</label>
            </div>
            <label id="bill-type" style="display: none;"></label>
            <label id="student-id-pay" style="display: none;"></label>
            <label id="course-id" style="display: none;"></label>
            <button type="submit">
                Crear Factura
            </button>
        </form>
    </div>
</div>

<div class="modal" id="receiptModal">
    <div class="modal-content-receipt" id="receiptModalTemplate"></div>
</div>

<div class="modal-image" id="imageModal" onclick="closeImage()">
    <img id="payImage">
</div>

<div id="modal-container"></div>
        `
    },
    "/student/course.html": {
        title: "Detalle del curso",
        all: ["students.own_courses"],
        any: [],
        nav: null,
        styles: ["/student/course.css"],
        scripts: ["/student/student-documents.js","/student/course.js"],
        search: false,
        markup: `

<div class="main-container">

        

        <section class="info-section">
            <div id="courseContainer" class="student-course-card">
                <img id="studentCourseImage" class="course-image" src="">
                <div id="studentCourseInfo" class="course-info"></div>
                <br>
                <div id="studentDocumentTable" class="table-container"></div>
                <div id="studentLoadingContainer" class="loading-container"></div>
                <div id="studentVideoContainer"></div>
                <div id="studentModulesContainer" class="modules-container"></div>
                <div id="studentPaymentContainer" class="payment-container"></div>
            </div>
        </section>

    </div>

    <div id="infoModal" class="modal-welcome">
        <div class="modal-content-welcome">
            <h2>📢 Informes</h2>
            <div class="modal-body-welcome">
                <h3>¡Bienvenido!</h3>
                <p>
                    Antes de comenzar, toma en cuenta las siguientes indicaciones:
                </p>
                <ul>
                    <li>Visualiza completamente cada módulo.</li>
                    <li>Presenta el examen únicamente cuando hayas terminado tus guias de estudio.</li>
                    <li>Debes aprobar el examen con una calificacion minima de 7 para avanzar.</li>
                    <li>Recuerda que para poder presentar el siguiente examen debes de cubrir tu
                        pago correspondiente del modulo. </li>
                    <li>No compartas tu usuario ni contraseña.</li>
                    <li>Comunícate con un asesor en caso de dudas. (77 2157 6036 / 77 2133 9198)</li>
                </ul>
            </div>
        </div>
    </div>

    <div class="modal-image" id="imageModal" onclick="closeImage()">
        <img id="payImage">
    </div>

    <div class="modal" id="contentDocumentModal">
        <div class="modal-content">
            <h2>Documento</h2>
            <form class="info-form" id="documentForm">
                <input type="file" id="invoiceImage" accept="image/*,.pdf" required hidden>
                <label for="invoiceImage" class="file-btn">Seleccionar Archivo</label>
                <img id="previewImage" class="preview-image" style="display:none;" alt="Vista previa">
                <label id="student-name"></label>
                <label id="document-type"></label>
                <label id="student-id" style="display: none;"></label>
                <label id="course-id" style="display: none;"></label>
                <label id="document-id" style="display: none;"></label>
                <button type="submit">
                    Subir Documento
                </button>
            </form>
        </div>
    </div>
        
        `
    },
    "/student/courses.html": {
        title: "Mis cursos",
        all: ["students.own_courses"],
        any: [],
        nav: "Académico",
        styles: ["/home/courses.css"],
        scripts: ["/student/courses.js"],
        search: false,
        markup: `

<div class="main-container">
        
        <div class="body-container">
            <section class="info-section">
                <h2>Cursos</h2>
                <div class="courses-container" id="coursesContainer"></div>
            </section>
        </div>
    </div>
        
        `
    },
    "/teacher/students.html": {
        title: "Alumnos del curso",
        all: ["students.data"],
        any: [],
        nav: null,
        styles: [],
        scripts: ["/teacher/students.js"],
        search: true,
        markup: `

<div class="main-container">

        

        <section class="info-section">

            <div class="section-header">
                <h2>Alumnos</h2>
            </div>
            <div class="table-container">
                <table class="style-table">
                    <thead>
                        <tr>
                            <th scope="col">Nombre</th>
                            <th scope="col">Curso</th>
                            <th scope="col">Modulos</th>
                            <th scope="col">Acciones</th>
                        </tr>
                    </thead>

                    <tbody id="studentsTableBody">
                        <tr>
                            <td colspan="9">
                                Cargando alumnos...
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

        </section>

    </div>
        
        `
    }
};
