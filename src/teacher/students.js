const courseId = new URLSearchParams(window.location.search).get('id');

async function loadStudents() {
    try {
        const response = await fetch(`${apiUrl}/api/students/data?course_id=${encodeURIComponent(courseId)}`,
            {
                credentials: 'include'
            }
        );
        if (!response.ok) throw new Error("No se pudo consultar alumnos");
        const students = await response.json();

        const tbody = document.getElementById("studentsTableBody");

        if (!students.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9">
                        No hay alumnos registrados
                    </td>
                </tr>
            `;
            return;
        }

        tbody.replaceChildren(...students.map(student => {
            const row = document.createElement('tr');
            const name = document.createElement('td');
            const state = document.createElement('div');
            state.className = 'portal-state-line';
            state.append(statusBadge(student.state));
            name.append(document.createTextNode(String(student.name ?? '')), state);
            const course = document.createElement('td');
            course.textContent = student.course_name ?? '';
            const notes = document.createElement('td');
            notes.textContent = `${student.notes?.length ?? 0} / ${student.modulesTotal ?? 0}`;
            const actions = document.createElement('td');
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = 'Calificaciones';
            button.hidden = !['students.read', 'contents.read', 'classes.read'].every(can);
            button.addEventListener('click', () => viewStudent(student.id, student.content_id));
            actions.append(button);
            row.append(name, course, notes, actions);
            return row;
        }));
    } catch (error) {
        console.error('Cargar alumnos:', {
            courseId,
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar alumnos");
        document.getElementById("studentsTableBody").innerHTML = `
            <tr>
                <td colspan="9">
                    Error al cargar alumnos
                </td>
            </tr>
        `;
    }
}

function viewStudent(id, contentId) {
    window.location.href = `qualification.html?id=${encodeURIComponent(id)}&content_id=${encodeURIComponent(contentId)}`;
}


loadStudents();