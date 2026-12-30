const courseId = new URLSearchParams(window.location.search).get("id");
const documentTypes = [
    "curp",
    "acta",
    "certificado",
    "titulo",
    "cedula",
    "ine",
    "certificado-curso",
    "titulo-curso",
    "cedula-curso",
    "TODO"
];
let students;

async function loadPage() {
    try {
        const response = await fetch(`${apiUrl}/api/students/control?course_id=${courseId}`,
            {
                credentials: 'include'
            }
        );
        const data = await response.json();
        students = data.students;
        document.getElementById("course-name").textContent = data.course_name;
        const table = document.getElementById("studentsTable");

        table.innerHTML = `
            <thead>
                <tr>
                    <th rowspan="2">
                        #
                    </th>
                    <th rowspan="2">
                        NickName
                    </th>
                    <th rowspan="2">
                        Alumno
                    </th>
                    <th rowspan="2">
                        CURP
                    </th>
                    <th rowspan="2">
                        Teléfono
                    </th>
                    <th rowspan="2">
                        clave
                    </th>
                    <th rowspan="2">
                        IUC
                    </th>
                    <th colspan="${documentTypes.length}">
                        Documentos
                    </th>
                </tr>
                <tr>
                    ${documentTypes.map(type => `
                        <th>
                            ${type.toUpperCase()}
                        </th>
                    `).join("")}
                </tr>
            </thead>
            <tbody>

                ${data.students.map((student, index) => {

            const documents = documentTypes.map(type => {
                const document = student.documents.find(document => document.type === type);
                return `<td>
                ${document ?
                        `<span class="button-icon"
                        onclick="viewImage('${document.url}')"
                        title="Ver Documento ${type}">
                        🔍
                    </span>
                    <span class="button-icon"
                        onclick="deleteDocument('${student.id}','${type}','',this)" ${can('documents.delete')?'':'hidden'}
                        title="Eliminar Documento ${type}">
                        ❌
                    </span>` : ``

                    }
                    <span class="button-icon"
                        onclick="viewDocument('${student.id}','${type}')" ${can('documents.create')&&can('files.upload')?'':'hidden'}
                        title="Registrar Documento">
                        ⬆️
                    </span>
                    </td>`;


            }).join("");


            let rowClass = '';
            switch (student.state?.toLowerCase()) {
                case 'active': rowClass = 'row-active'; break;
                case 'inactive': rowClass = 'row-inactive'; break;
                case 'pending': rowClass = 'row-pending'; break;
            }

            return `
                        <tr class="${rowClass}">
                            <td>
                                ${index + 1}
                            </td>
                            <td>
                                ${student.nick_name}
                            </td>
                            <td>
                                ${student.name}
                            </td>
                            <td>
                                ${student.curp}
                            </td>
                            <td>
                                ${student.phone}
                            </td>
                            <td>
                                ${student.school_id || '-'}
                            </td>

                             <td class="iuc-cell">
                                <div class="iuc-actions">
                                    <span
                                        class="button-icon credential-icon"
                                        onclick="generateCredential('${student.id}', this)" ${can('documents.pdf')?'':'hidden'}
                                        title="Credencial">
                                        🪪
                                    </span>
                                    <span
                                        class="button-icon certificate-icon"
                                        onclick="showConstancyModal('${student.id}')" ${can('documents.pdf')?'':'hidden'}
                                        title="Constancia">
                                        📄
                                    </span>
                                    <span
                                        class="button-icon"
                                        onclick="editStudent('${student.id}')" ${can('students.update')&&can('users.update')?'':'hidden'}
                                        title="Editar Alumno">
                                        ✏️
                                    </span>
                                </div>
                            </td>
                            ${documents}
                        </tr>
                    `;
        }).join("")}
            </tbody>
        `;
    } catch (error) {
        console.error('Error al cargar la página:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError(`Error al cargar la página`);
    }
}
loadPage();

/* CREDENCIAL */
async function generateCredential(studentId, button) {
    try {
        button.style.pointerEvents = "none";
        button.style.opacity = ".5";
        const response = await fetch(
            `${apiUrl}/api/files/pdf`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: 'include',
                body: JSON.stringify({
                    student_id: studentId,
                    type: "credential"
                })
            }
        );

        if (!response.ok) {
            throw new Error((await response.json()).message);
        }
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `credencial-${studentId}.pdf`;
        a.click();

        URL.revokeObjectURL(url);

    } catch (error) {
        console.error('Error al generar credencial:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError(`Error al Generar Credencial - ${error.message}`);
    } finally {
        button.style.pointerEvents = "auto";
        button.style.opacity = "1";
    }
}

/*CONSTANCIA*/
const constancyModal = document.getElementById("constancyModal");
function showConstancyModal(studentId) {
    const student = students.find(s => s.id === studentId);
    document.getElementById("constancyStudentId").value = student.id;
    document.getElementById("constancyWhom").value = 'A quien corresponda:';
    document.getElementById("constancyAdditionalText").value = '';
    constancyModal.style.display = "flex";
}
constancyModal.addEventListener("click", (e) => {
    const form = document.getElementById("constancyForm");
    if (form.dataset.loading === "true") return;

    if (e.target === constancyModal) {
        constancyModal.style.display = "none";
    }
});
document.getElementById("constancyForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (form.dataset.loading === "true") return;
    const studentId = document.getElementById("constancyStudentId").value;
    const whom = document.getElementById("constancyWhom").value;
    const additionalText = document.getElementById("constancyAdditionalText").value;
    try {
        form.dataset.loading = "true";
        form.style.pointerEvents = "none";
        form.style.opacity = ".5";
        form.setAttribute("aria-busy", "true");
        const response = await fetch(
            `${apiUrl}/api/files/pdf`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: 'include',
                body: JSON.stringify({
                    student_id: studentId,
                    type: "constancy",
                    whom,
                    additional_text: additionalText?.trim() || ''
                })
            }
        );
        if (!response.ok) {
            throw new Error((await response.json()).message);
        }
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `constancia-${studentId}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
    } catch (error) {
        console.error('Error al generar constancia:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        showError(`Error al Generar Constancia - ${error.message}`);
    } finally {
        delete form.dataset.loading;
        form.style.pointerEvents = "";
        form.style.opacity = "";
        form.removeAttribute("aria-busy");
    }
    constancyModal.style.display = "none";
});

/*Editar Alumno*/
const editStudentModal = document.getElementById("editStudentModal");
function editStudent(studentId) {
    const student = students.find(s => s.id === studentId);

    document.getElementById("editStudentId").value = student.id;
    document.getElementById("editUserId").value = student.user_id;
    document.getElementById("editFirstName").value = student.first_name;
    document.getElementById("editLastName").value = student.last_name;
    document.getElementById("editSecondLastName").value = student.second_last_name;
    document.getElementById("editCurp").value = student.curp;
    document.getElementById("editPhone").value = student.phone;
    document.getElementById("editSchoolId").value = student.school_id;
    document.getElementById("studentState").value = student.state;
    editStudentModal.style.display = "flex";

    const buttonPassword = document.getElementById("button-password");
    buttonPassword.addEventListener("click", (e) => {
        if (e.target === buttonPassword) {
            resetPassword(student.user_id, student.nick_name);
        }
    });
}
editStudentModal.addEventListener("click", (e) => {
    if (e.target === editStudentModal) {
        editStudentModal.style.display = "none";
    }
});
document.getElementById("editStudentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const studentId = document.getElementById("editStudentId").value;
    const userId = document.getElementById("editUserId").value;

    const userBody = {
        first_name: document.getElementById("editFirstName").value,
        last_name: document.getElementById("editLastName").value,
        second_last_name: document.getElementById("editSecondLastName").value,
        curp: document.getElementById("editCurp").value,
        phone: document.getElementById("editPhone").value
    };

    const studentBody = {
        school_id: document.getElementById("editSchoolId").value,
        state: document.getElementById("studentState").value
    }

    const response = await fetch(
        `${apiUrl}/api/students?id=${studentId}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: 'include',
            body: JSON.stringify(studentBody)
        }
    );

    const userResponse = await fetch(
        `${apiUrl}/api/users?id=${userId}`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: 'include',
            body: JSON.stringify(userBody)
        }
    );

    if (!response.ok || !userResponse.ok) {
        console.error('Error al actualizar estudiante:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("No se pudo actualizar");
        return;
    }
    editStudentModal.style.display = "none";
    await showSuccess("Se actualizó correctamente");
    loadPage();
});
async function resetPassword(userId, nickName) {
    editStudentModal.style.display = "none";
    if (!await showConfirm(`¿Deseas reiniciar la contraseña de ${nickName}?`)) {
        return;
    }
    const requestBody = {
        user_id: userId,
        nick_name: nickName
    }
    const response = await fetch(
        `${apiUrl}/api/users/reset-password`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: 'include',
            body: JSON.stringify(requestBody)
        }
    );

    if (!response.ok) {
        await showError("No se pudo actualizar");
        return;
    }
    const data=await response.json();
    await showSuccess("Contraseña temporal: "+data.temporary_password+"\nCompártela de forma privada.");
}