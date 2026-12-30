// Vistas de academic. Metadatos de acceso + contenido de cada pantalla.
module.exports = {
    "/coordinator/content-create.html": {
        title: "Nuevo contenido",
        all: ["contents.create"],
        any: [],
        nav: null,
        styles: [],
        scripts: ["/coordinator/content-create.js"],
        search: false,
        markup: `
<div class="main-container">

        

        <section class="info-section">
            <div class="section-header">
                <h2>Crear Contenido Académico</h2>
            </div>
            <form class="info-form" id="contentForm">
                <input type="text" id="contentName" placeholder="Nombre del contenido" required>
                <input type="text" id="contentDescription" placeholder="Descripción">
                <hr>
                <h3>Módulos</h3>

                <div id="modulesContainer"></div>
                <br>
                <button type="button" id="addModuleBtn">
                    + Agregar módulo
                </button>
                <br>
                <button type="submit">
                    Guardar Contenido
                </button>
            </form>

            <template id="moduleTemplate">
                <div class="module-card">
                    <h4>Módulo</h4>
                    <input type="text" class="module-name" placeholder="Nombre del módulo" required>
                    <input type="text" class="module-description" placeholder="Descripción">
                    <input type="text" class="module-qualification" placeholder="Calificación mínima">
                    <input type="text" class="module-link" placeholder="Enlace">
                    <div class="topics-container"></div>

                    <br>
                    <button type="button" class="add-topic-btn">
                        + Agregar tema
                    </button>
                    <button type="button" class="remove-module-btn">
                        Eliminar módulo
                    </button>
                    <hr>
                </div>

            </template>

            <template id="topicTemplate">
                <div class="topic-card">
                    <br>
                    <input type="text" class="topic-name" placeholder="Nombre del tema" required>
                    <input type="text" class="topic-description" placeholder="Descripción">
                    <input type="text" class="module-link" placeholder="Enlace">
                    <button type="button" class="remove-topic-btn">
                        Eliminar tema
                    </button>

                </div>
            </template>

        </section>
    </div>
        `
    },
    "/coordinator/content-edit.html": {
        title: "Editar contenido",
        all: ["contents.read","contents.update"],
        any: [],
        nav: null,
        styles: [],
        scripts: ["/coordinator/content-edit.js"],
        search: false,
        markup: `
<div class="main-container">

        

        <section class="info-section">
            <div class="section-header">
                <h2>Crear Contenido Académico</h2>
            </div>
            <form class="info-form" id="contentForm">
                <input type="text" id="contentName" placeholder="Nombre del contenido" required>
                <input type="text" id="contentDescription" placeholder="Descripción">
                <hr>
                <h3>Módulos</h3>
                <div id="modulesContainer"></div>
                <br>
                <button type="button" id="addModuleBtn">
                    + Agregar módulo
                </button>
                <br>
                <button type="submit">
                    Actualizar Contenido
                </button>
            </form>

            <template id="moduleTemplate">
                <div class="module-card">
                    <h4>Módulo</h4>
                    <input type="text" class="module-name" placeholder="Nombre del módulo" required>
                    <input type="text" class="module-description" placeholder="Descripción">
                    <input type="text" class="module-qualification" placeholder="Calificación mínima">
                    <input type="text" class="module-link" placeholder="Enlace">
                    <div class="topics-container"></div>

                    <br>
                    <button type="button" class="add-topic-btn">
                        + Agregar tema
                    </button>
                    <button type="button" class="remove-module-btn">
                        Eliminar módulo
                    </button>
                    <hr>
                </div>

            </template>

            <template id="topicTemplate">
                <div class="topic-card">
                    <br>
                    <input type="text" class="topic-name" placeholder="Nombre del tema" required>
                    <input type="text" class="topic-description" placeholder="Descripción">
                    <input type="text" class="topic-link" placeholder="Enlace">
                    <button type="button" class="remove-topic-btn">
                        Eliminar tema
                    </button>

                </div>
            </template>

        </section>
    </div>
        `
    },
    "/coordinator/contents.html": {
        title: "Contenidos",
        all: ["contents.read"],
        any: [],
        nav: "Académico",
        styles: [],
        scripts: ["/coordinator/contents.js"],
        search: true,
        markup: `
<div class="main-container">

        

        <section class="info-section">

            <div class="section-header">
                <h2>Contenidos</h2> <button id="btn-add" data-permission="contents.create" class="btn-primary"> + Nuevo Contenido </button>
            </div>
            <div class="table-container">
                <table class="style-table">
                    <thead>
                        <tr>
                            <th scope="col">Nombre</th>
                            <th scope="col">Descripción</th>
                            <th scope="col">Módulos</th>
                            <th scope="col">Estado</th>
                            <th scope="col">Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="contentsTableBody">
                        <tr>
                            <td colspan="5">
                                Cargando contenidos...
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

        </section>

    </div>
        `
    },
    "/coordinator/course-register.html": {
        title: "Curso",
        all: ["courses.read","squads.read","contents.read","users.read"],
        any: ["courses.create","courses.update"],
        nav: null,
        styles: [],
        scripts: ["/coordinator/course-register.js"],
        search: false,
        byId: {"create":"courses.create","update":"courses.update"},
        markup: `
<div class="main-container">

        

        <section class="info-section">
            <div class="section-header">
                <h2>Curso</h2>
            </div>
            <p class="required-note">
                <span class="required">*</span> Campos obligatorios
            </p>
            <form class="info-form" id="courseForm">
                <label>Nombre<span class="required">*</span></label>
                <input type="text" id="name" placeholder="Nombre" required>

                <label>Descripción<span class="required">*</span></label>
                <input type="text" id="description" placeholder="Descripción" required>

                <label>Costo Inscripción<span class="required">*</span></label>
                <input type="text" id="offerCostInscription" placeholder="Costo Inscripción" required>

                <label hidden id="costInscriptionText">Costo Inscripción (marketing)</label>
                <input hidden type="text" id="costInscription" placeholder="Costo Inscripción marketing">

                <label>Número de cuotas<span class="required">*</span></label>
                <input type="text" id="numberQuota" placeholder="Número de cuotas" required>

                <label>Costo Cuota<span class="required">*</span></label>
                <input type="text" id="offerCostQuota" placeholder="Costo Cuota" required>

                <label hidden id="costQuotaText">Costo Cuota (marketing)</label>
                <input hidden type="text" id="costQuota" placeholder="Costo Cuota marketing">

                <label>Costo Reinscripción<span class="required">*</span></label>
                <input type="text" id="offerCostReinscription" placeholder="Costo Reinscripción" required>

                <label hidden id="costReinscriptionText">Costo Reinscripción (marketing)</label>
                <input hidden type="text" id="costReinscription" placeholder="Costo Reinscripción marketing">

                <label>Costo Título<span class="required">*</span></label>
                <input type="text" id="offerCostTitle" placeholder="Costo Título" required>

                <label hidden id="costTitleText">Costo Título (marketing)</label>
                <input hidden type="text" id="costTitle" placeholder="Costo Título marketing">

                <label>Costo Título adicional</label>
                <input type="text" id="offerCostTitleTwo" placeholder="Costo Título adicional">

                <label hidden id="costTitleTwoText">Costo Título adicional (marketing)</label>
                <input hidden type="text" id="costTitleTwo" placeholder="Costo Título adicional marketing">

                <label>Fecha Inicio de clase<span class="required">*</span></label>
                <input type="date" id="dateInit" placeholder="Fecha Inicio" required>

                <label>Fecha Fin de clase<span class="required">*</span></label>
                <input type="date" id="dateEnd" placeholder="Fecha Fin" required>

                <label>RVOE<span class="required">*</span></label>
                <input type="text" id="rvoe" placeholder="RVOE" required>

                <label>Grado<span class="required">*</span></label>
                <select id="type" required>
                    <option value=""> Selecciona Grado</option>
                    <option value="Licenciatura">Licenciatura</option>
                    <option value="Especialidad">Especialidad</option>
                    <option value="Especialidad Maestría">Especialidad Maestría</option>
                    <option value="Bachillerato">Bachillerato</option>
                </select>

                <label>Horas a la semana</label>
                <input type="number" id="hours_week" placeholder="Horas a la semana">

                <label>Link de clase en vivo</label>
                <input type="text" id="call_link" placeholder="Link de clase en vivo">

                <label>Escuela<span class="required">*</span></label>
                <select id="squadId" required></select>

                <label for="coordinatorId">Coordinador<span class="required">*</span></label>
                <select id="coordinatorId" required></select>

                <label>Contenido<span class="required">*</span></label>
                <select id="contentId" required></select>

                <label>Asesor<span class="required">*</span></label>
                <select id="adviserId" required></select>

                <label>Docente</label>
                <select id="teacherId" required></select>

                <button type="submit" id="courseBtn">
                    Crear Curso
                </button>
            </form>
            <br>
            <button id="button-remove" onclick="removeCourse()" hidden>
                Eliminar
            </button>
        </section>

    </div>
        `
    },
    "/coordinator/squad-create.html": {
        title: "Nueva escuela",
        all: ["squads.create"],
        any: [],
        nav: null,
        styles: [],
        scripts: ["/coordinator/squad-create.js"],
        search: false,
        markup: `
<div class="main-container">

        

        <section class="info-section">
            <div class="section-header">
                <h2>Crear Escuela</h2>
            </div>
            <form class="info-form" id="squadForm">
                <input type="text" id="name" placeholder="Nombre" required>
                <input type="text" id="description" placeholder="Descripción" required>
                <input type="text" id="cct" placeholder="CCT" required>
                <input type="file" id="squadImage" accept="image/*,.pdf" required>
                <img id="previewImage" style="max-width:300px;display:none;margin-top:10px;">
                <button type="submit">
                    Crear Escuela
                </button>
            </form>
        </section>

    </div>
        `
    },
    "/coordinator/squad-edit.html": {
        title: "Editar escuela",
        all: ["squads.read","squads.update"],
        any: [],
        nav: null,
        styles: [],
        scripts: ["/coordinator/squad-edit.js"],
        search: false,
        markup: `
<div class="main-container">

        

        <section class="info-section">
            <div class="section-header">
                <h2>Editar Escuela</h2>
            </div>
            <form class="info-form" id="squadForm">
                <input type="text" id="name" placeholder="Nombre">
                <input type="text" id="description" placeholder="Descripción">
                <input type="text" id="cct" placeholder="CCT">


                <div class="image-container">

                    <div class="image-box">
                        <h4>Logo Actual</h4>
                        <div id="currentLogoContainer"></div>
                    </div>

                    <div class="image-box">
                        <h4>Nuevo Logo</h4>
                        <img id="newLogoPreview" src="" alt="Vista previa" style="display:none;">
                    </div>

                </div>

                <input type="file" id="squadImage" accept="image/*" hidden>
                <label for="squadImage" class="file-btn">Nueva Imagen</label>



                <button type="submit">
                    Actualizar Escuela
                </button>
            </form>
        </section>

    </div>
        `
    },
    "/coordinator/squads.html": {
        title: "Escuelas",
        all: ["squads.read"],
        any: [],
        nav: "Académico",
        styles: [],
        scripts: ["/coordinator/squads.js"],
        search: true,
        markup: `
<div class="main-container">

        

        <section class="info-section">

            <div class="section-header">
                <h2>Escuelas</h2> <button id="btn-add-squad" data-permission="squads.create" class="btn-primary"> + Nueva Escuela </button>
            </div>
            <div class="table-container">
                <table class="style-table">
                    <thead>
                        <tr>
                            <th scope="col">Nombre</th>
                            <th scope="col">Descripción</th>
                            <th scope="col">CCT</th>
                            <th scope="col">Estado</th>
                            <th scope="col">Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="squads-table-body">
                        <tr>
                            <td colspan="7">Cargando escuelas...</td>
                        </tr>
                    </tbody>
                </table>
            </div>

        </section>

    </div>
        `
    },
    "/counter/courses.html": {
        title: "Cursos",
        all: ["courses.read"],
        any: [],
        nav: "Académico",
        styles: [],
        scripts: ["/counter/courses.js"],
        search: true,
        markup: `
<div class="main-container">

        

        <section class="info-section">

            <div class="section-header">
                <h2>Cursos</h2>
                <button id="btn-add-course" class="btn-primary" type="button" data-permission="courses.create" hidden>+ Nuevo curso</button>
            </div>
            <div class="table-container">
                <table class="style-table">
                    <thead>
                        <tr>
                            <th scope="col">Fecha de inicio</th><th scope="col">Fecha de fin</th>
                            <th scope="col">Nombre</th>
                            <th scope="col">Descripción</th>
                            <th scope="col">Acciones</th>
                        </tr>
                    </thead>
                    <tbody id="courses-table-body">
                        <tr>
                            <td colspan="5">Cargando cursos...</td>
                        </tr>
                    </tbody>
                </table>
            </div>

        </section>

    </div>
        `
    },
    "/student/exam.html": {
        title: "Evaluación",
        all: ["exams.take"],
        any: [],
        nav: null,
        styles: ["/student/exam.css"],
        scripts: ["https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js","/student/exam.js"],
        search: false,
        markup: `
<div class="main-container">

        

        <section class="exam-screen">

            <div class="hud">

                <h2 id="moduleName">
                    🌳 Bosque del Aprendizaje
                </h2>

                <span id="questionCounter">
                    Pregunta 1 / 20
                </span>

            </div>

            <div class="progress-container">
                <div id="progressBar"></div>
            </div>

            <div class="journey">

                <div class="journey-line">

                    <div class="player" id="player">
                        📍
                    </div>

                </div>

            </div>

            <div class="question-card">

                <h3 id="questionText"></h3>

                <div id="answersContainer"></div>

                <div class="exam-buttons">
                    <button id="prevBtn">Anterior</button>
                    <button id="nextBtn">Siguiente</button>
                </div>

            </div>

        </section>

    </div>
    <div class="celebration-modal" id="celebrationModal">

        <div class="celebration-card">

            <h1 id="celebrationTitle"></h1>

            <p>
                ⭐ Respuestas correctas:
                <strong id="celebrationScore"></strong>
            </p>

            <p>
                🏆 Calificación:
                <strong id="celebrationAverage"></strong>
            </p>

            <h3 id="motivation">
                "🚀 ¡Cada módulo terminado te acerca a tu meta!"
            </h3>

            <button onclick="closeCelebration()">
                Continuar →
            </button>

        </div>

    </div>
    /*fin*/
   
    <div id="finalCelebrationModal" class="celebration-modal">

        <div class="celebration-card final-card">

            <h1>🎓 ¡Lo lograste! 🎓</h1>

            <h2>Has concluido satisfactoriamente tu curso.</h2>

            <p class="graduation-message">

                Hoy termina una etapa llena de esfuerzo,
                disciplina y dedicación.

                Cada módulo aprobado representa horas de estudio,
                constancia y crecimiento personal.
            </p>
            <p>

                Gracias por confiar en el
                <strong>Instituto Universitario Conecta.</strong>

            </p>

            <h4>

                ¡Mucho éxito en tus próximos proyectos!

            </h4>
            <button onclick="closeFinalCelebration()">
                Finalizar
            </button>
        </div>
    </div>
        `
    },
    "/teacher/attendence.html": {
        title: "Asistencias",
        all: ["attendance.read","courses.read","students.data"],
        any: [],
        nav: "Académico",
        styles: ["/teacher/attendance.css"],
        scripts: ["/teacher/attendance.js"],
        search: false,
        markup: `
<div class="main-container">

    

    <section class="info-section">
      <main class="container">
        <header class="page-header">
          <h1>Asistencias</h1>
        </header>
        <section class="panel filters" aria-label="Filtros">
          <label>Curso
            <select id="courseSelect">
              <option value="">Selecciona un curso</option>
            </select>
          </label>
          <label>Fecha
            <input id="dateInput" type="date">
          </label>
          <button id="reloadBtn" class="button secondary" type="button">Actualizar</button>
        </section>
        <section class="stats" aria-label="Resumen de asistencias">
          <div class="stat"><span>Total</span><strong id="totalCount">0</strong></div>
          <div class="stat present"><span>Presentes</span><strong id="presentCount">0</strong></div>
          <div class="stat late"><span>Retardos</span><strong id="lateCount">0</strong></div>
          <div class="stat absent"><span>Faltas</span><strong id="absentCount">0</strong></div>
          <div class="stat justified"><span>Justificados</span><strong id="justifiedCount">0</strong></div>
          <div class="stat pending"><span>Pendientes</span><strong id="pendingCount">0</strong></div>
        </section>
        <section class="panel list-panel">
          <div class="list-header">
            <div>
              <h2>Estudiantes</h2>
              <p id="listDescription">Selecciona un curso para comenzar.</p>
            </div>
            <label class="search">
              <span class="sr-only">Buscar estudiante</span>
              <input id="searchInput" type="search" placeholder="Buscar estudiante" autocomplete="off">
            </label>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Estudiante</th>
                  <th scope="col">Asistencia</th>
                </tr>
              </thead>
              <tbody id="studentsBody">
                <tr>
                  <td colspan="2" class="empty">Selecciona un curso y una fecha.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="footer">
            <span id="feedback" role="status" aria-live="polite"></span>
            <button id="saveBtn" data-permission="attendance.manage" class="button primary" type="button" disabled>Guardar asistencias</button>
          </div>
        </section>
      </main>
    </section>
  </div>
        `
    },
    "/teacher/class-register.html": {
        title: "Clases y trabajos",
        all: ["classes.read","contents.read"],
        any: [],
        nav: null,
        styles: [],
        scripts: ["/teacher/class-register.js"],
        search: false,
        markup: `
<div class="main-container">

        

        <section class="info-section">
            <div class="section-header">
                <h2 id="course-name">Clases</h2>
            </div>
            <form class="info-form" id="classForm">
                <select id="moduleSelect" required></select>
                Clases Grabadas:
                <div id="mediaClassContainer"></div>
                <div class="button-container">
                    <button type="button" id="addClassBtn" data-permission-any="classes.create classes.update">
                        + Agregar Clase Grabada
                    </button>
                </div>
                Material Didáctico:
                <div id="materialClassContainer"></div>
                <div class="button-container">
                    <button type="button" id="addMaterialClassBtn" data-permission-any="classes.create classes.update">
                        + Agregar Material Didáctico
                    </button>
                </div>
                Trabajos de Clase:
                <div id="mediaClassJobContainer"></div>
                <div class="button-container">
                    <button type="button" id="addClassJobBtn" data-permission-any="classes.create classes.update">
                        + Agregar Trabajo de Clase
                    </button>
                    <button type="button" id="addExamJobBtn" data-permission-any="classes.create classes.update">
                        + Agregar Examen
                    </button>
                </div>
                <button type="submit" id="saveClassBtn" data-permission-any="classes.create classes.update">
                    Guardar
                </button>
            </form>
        </section>
    </div>

    <div class="modal-image" id="imageModal" onclick="closeImage()">
        <img id="payImage">
    </div>
        `
    },
    "/teacher/exam-register.html": {
        title: "Examen",
        all: ["exams.read"],
        any: ["exams.create","exams.update"],
        nav: null,
        styles: [],
        scripts: ["/teacher/exam-register.js"],
        search: false,
        byId: {"create":"exams.create","update":"exams.update"},
        markup: `
<div class="main-container">

        

        <section class="info-section">

            <div class="section-header">
                <h2 id="examTitle"></h2>
            </div>

            <form class="info-form" id="examForm">

                <input type="text" id="examName" placeholder="Nombre del examen" required>

                <input type="text" id="examDescription" placeholder="Descripción">

                <select id="theme">
                    <option value="">Selecciona tema</option>
                    <option value="bosque">Bosque</option>
                    <option value="ruina">Ruinas</option>
                    <option value="volcan">Volcanes</option>
                    <option value="castillo">Castillo</option>
                    <option value="cueva">Cueva</option>
                </select>
                <hr>

                <h3>Preguntas</h3>

                <div id="questionsContainer"></div>

                <br>

                <button type="button" id="addQuestionBtn">
                    + Agregar pregunta
                </button>

                <br>

                <button id="examBtn" type="submit">
                </button>
                <button id="deleteExamBtn" hidden>
                    Eliminar examen
                </button>
            </form>

            <!-- TEMPLATE PREGUNTA -->

            <template id="questionTemplate">

                <div class="question-card">

                    <h4>Pregunta</h4>

                    <input type="text" class="question-text" placeholder="Pregunta" required>

                    <div class="answers-container"></div>

                    <br>

                    <button type="button" class="add-answer-btn">
                        + Agregar respuesta
                    </button>

                    <button type="button" class="remove-question-btn">
                        Eliminar pregunta
                    </button>

                    <hr>

                </div>

            </template>

            <!-- TEMPLATE RESPUESTA -->

            <template id="answerTemplate">

                <div class="answer-card">

                    <input type="text" class="answer-text" placeholder="Respuesta" required>

                    <label>

                        <input type="checkbox" class="answer-correct">

                        Correcta

                    </label>

                    <button type="button" class="remove-answer-btn">
                        Eliminar
                    </button>

                </div>

            </template>

        </section>

    </div>

    <div id="modal-container"></div>
        `
    },
    "/teacher/exams.html": {
        title: "Exámenes",
        all: ["exams.read"],
        any: [],
        nav: "Académico",
        styles: [],
        scripts: ["/teacher/exams.js"],
        search: true,
        markup: `
<div class="main-container">

        

        <section class="info-section">

            <div class="section-header">
                <h2>Examenes</h2>
                <button id="btn-add-exam" data-permission="exams.create" class="btn-primary"> + Nuevo Examen </button>
            </div>
            <div class="table-container">
                <table class="style-table">
                    <thead>
                        <tr>
                            <th scope="col">Id</th>
                            <th scope="col">Nombre</th>
                            <th scope="col">Descripcion</th>
                            <th scope="col">Acciones</th>
                        </tr>
                    </thead>

                    <tbody id="examsTableBody">
                        <tr>
                            <td colspan="9">
                                Cargando examenes...
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

        </section>

    </div>
        `
    },
    "/teacher/qualification.html": {
        title: "Calificaciones",
        all: ["students.read","contents.read","classes.read"],
        any: [],
        nav: null,
        styles: [],
        scripts: ["/teacher/qualification.js"],
        search: false,
        markup: `
<div class="main-container">

        

        <section class="info-section">

            <div class="section-header">
                <h2>Calificaciones de Alumno</h2>
            </div>

            <div class="table-container">

                <table class="style-table">
                    <thead>
                        <tr>
                            <th scope="col">Modulo</th>
                            <th scope="col">Calificación</th>
                            <th scope="col">Acciones</th>
                        </tr>
                    </thead>

                    <tbody id="qualificationsTableBody">
                        <tr>
                            <td colspan="4">
                                Cargando calificaciones...
                            </td>
                        </tr>
                    </tbody>

                </table>
                <br>
            </div>

            <div class="section-header">
                <h2>Trabajos de Alumno</h2>
            </div>

            <div class="table-container">

                <table class="style-table">
                    <thead>
                        <tr>
                            <th scope="col">Modulo</th>
                            <th scope="col">Trabajo</th>
                            <th scope="col">Evidencia</th>
                            <th scope="col">Fecha de entrega</th>
                            <th scope="col">Calificación</th>
                            <th scope="col">Acciones</th>
                        </tr>
                    </thead>

                    <tbody id="jobsTableBody">
                        <tr>
                            <td colspan="5">
                                Cargando trabajos...
                            </td>
                        </tr>
                    </tbody>

                </table>

            </div>

        </section>

    </div>

    

    <div class="modal-image" id="imageModal" onclick="closeImage()">
        <img id="payImage">
    </div>
        `
    }
};
