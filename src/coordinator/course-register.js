const courseId = new URLSearchParams(window.location.search).get('id');
const coordinatorSelect = document.getElementById('coordinatorId');
async function loadCoordinators() {
    if (scope() === 'coordinator' && !courseId) {
        coordinatorSelect.replaceChildren(new Option('Mi coordinación', sessionStorage.getItem('userId')));
        coordinatorSelect.disabled = true;
        return;
    }
    const response = await fetch(apiUrl+'/api/users?scope=coordinator&state=active',{credentials:'include'});
    if(!response.ok)throw new Error('No se pudieron consultar coordinadores');
    const coordinators = await response.json();
    coordinatorSelect.replaceChildren(new Option('Selecciona coordinación',''),
        ...coordinators.map(user=>new Option([user.first_name,user.last_name,user.second_last_name].filter(Boolean).join(' '),user.id)));
}


async function loadSquads() {
    try {
        const response = await fetch(`${apiUrl}/api/squads?state=active`,
            {
                credentials: 'include'
            }
        );
        const squads = await response.json();
        const select = document.getElementById("squadId");

        select.innerHTML = `
            <option value="">
                Seleccionar Escuela
            </option>
        `;
        squads.forEach(squad => {
            select.innerHTML += `
                <option value="${squad.id}">
                    ${squad.cct} - ${squad.name}
                </option>
            `;
        });
    } catch (error) {
        console.error('cargar escuelas:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar las escuelas. Por favor, inténtalo de nuevo más tarde.");
    }
}

async function loadContents() {
    try {
        const response = await fetch(`${apiUrl}/api/contents?state=active`,
            {
                credentials: 'include'
            }
        );
        const contents = await response.json();
        const select = document.getElementById("contentId");

        select.innerHTML = `
            <option value="">
                Seleccionar Contenido
            </option>
        `;
        contents.forEach(content => {
            select.innerHTML += `
                <option value="${content.id}">
                    ${content.name}
                </option>
            `;
        });
    } catch (error) {
        console.error('cargar contenidos:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar los contenidos. Por favor, inténtalo de nuevo más tarde.");
    }
}

async function loadAdvisers() {
    try {
        const response = await fetch(`${apiUrl}/api/users?scope=adviser&state=active`,
            {
                credentials: 'include'
            }
        );
        const advisers = await response.json();
        const select = document.getElementById("adviserId");

        select.innerHTML = `
            <option value="">
                Seleccionar Asesor
            </option>
        `;
        advisers.forEach(adviser => {
            select.innerHTML += `
                <option value="${adviser.id}">
                    ${adviser.first_name} ${adviser.last_name} ${adviser.second_last_name}
                </option>
            `;
        });
    } catch (error) {
        console.error('cargar asesores:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar los asesores. Por favor, inténtalo de nuevo más tarde.");
    }
}

async function loadTeachers() {
    try {
        const response = await fetch(`${apiUrl}/api/users?scope=teacher&state=active`,
            {
                credentials: 'include'
            }
        );
        const teachers = await response.json();
        const select = document.getElementById("teacherId");

        select.innerHTML = `
            <option value="">
                Seleccionar Docente
            </option>
        `;
        teachers.forEach(teacher => {
            select.innerHTML += `
                <option value="${teacher.id}">
                    ${teacher.first_name} ${teacher.last_name} ${teacher.second_last_name}
                </option>
            `;
        });
    } catch (error) {
        console.error('cargar docentes:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar los docentes. Por favor, inténtalo de nuevo más tarde.");
    }
}

async function loadCourse() {
    try {
        if (!courseId) {
            return;
        }
        document.getElementById('courseBtn').textContent = 'Actualizar Curso';
        document.getElementById('costInscription').hidden = false;
        document.getElementById('costQuota').hidden = false;
        document.getElementById('costReinscription').hidden = false;
        document.getElementById('costReinscription').hidden = false;
        document.getElementById('costTitle').hidden = false;
        document.getElementById('costTitleTwo').hidden = false;
        document.getElementById('costInscriptionText').hidden = false;
        document.getElementById('costQuotaText').hidden = false;
        document.getElementById('costReinscriptionText').hidden = false;
        document.getElementById('costReinscriptionText').hidden = false;
        document.getElementById('costTitleText').hidden = false;
        document.getElementById('costTitleTwoText').hidden = false;
        const buttonRemove = document.getElementById('button-remove');
        buttonRemove.hidden = !can('courses.delete');


        const response = await fetch(`${apiUrl}/api/courses?id=${courseId}`,
            {
                credentials: 'include'
            }
        );
        if (!response.ok) {
            throw new Error('Error al obtener el curso');
        }

        const jsonResponse = await response.json();
        const course = jsonResponse[0];
        if(!course)throw new Error('Curso no encontrado');
        if(!Array.from(coordinatorSelect.options).some(o=>o.value===course.coordinator_id)) {
            coordinatorSelect.add(new Option(course.coordinator_id,course.coordinator_id));
        }
        coordinatorSelect.value=course.coordinator_id;
        coordinatorSelect.disabled=true; // La reasignación es una operación distinta.


        document.getElementById("name").value = course.name
        document.getElementById("description").value = course.description
        document.getElementById("type").value = course.type
        document.getElementById("squadId").value = course.squad_id
        document.getElementById("contentId").value = course.content_id
        document.getElementById("adviserId").value = course.adviser_id
        document.getElementById("teacherId").value = course.teacher_id
        document.getElementById("offerCostInscription").value = course.offer_cost_inscription
        document.getElementById("offerCostQuota").value = course.offer_cost_quota
        document.getElementById("offerCostReinscription").value = course.offer_cost_reinscription
        document.getElementById("offerCostTitle").value = course.offer_cost_title
        document.getElementById("offerCostTitleTwo").value = course.offer_cost_title_two
        document.getElementById("costInscription").value = course.cost_inscription
        document.getElementById("costQuota").value = course.cost_quota
        document.getElementById("costReinscription").value = course.cost_reinscription
        document.getElementById("costTitle").value = course.cost_title
        document.getElementById("costTitleTwo").value = course.cost_title_two
        document.getElementById("numberQuota").value = course.number_quota
        document.getElementById("rvoe").value = course.rvoe
        document.getElementById("dateInit").value = course.date_init
        document.getElementById("dateEnd").value = course.date_end
        document.getElementById("hours_week").value = course.hours_week
        document.getElementById("call_link").value = course.call_link

    } catch (error) {
        console.error('cargar curso:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar el curso. Por favor, inténtalo de nuevo más tarde.");
    }
}

async function removeCourse() {
    try {
        if (!courseId) { return; }
        if (!await showConfirm(`¿Deseas eliminar el curso?`)) {
            return;
        }
        const response = await fetch(
            `${apiUrl}/api/courses?id=${courseId}`,
            {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: 'include'
            }
        );
        if (!response.ok) {
            throw new Error("Error al eliminar curso");
        }
        await showSuccess("Se elimina curso");
        document.getElementById("courseForm").reset();
    } catch (error) {
        console.error('Eliminar curso:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError(`Error al eliminar ${error?.message}`);
    }
}

async function init() {
    await Promise.all([
        loadCoordinators(),
        loadSquads(),
        loadContents(),
        loadAdvisers(),
        loadTeachers()
    ]);
    await loadCourse();
}
init().catch(error=>showError(error.message));

document.getElementById("courseForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitButton = e.target.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    submitButton.style.opacity = ".7";

    const body = {
        coordinator_id: coordinatorSelect.value,
        name: document.getElementById("name").value,
        description: document.getElementById("description").value,
        type: document.getElementById("type").value,
        squad_id: document.getElementById("squadId").value,
        content_id: document.getElementById("contentId").value,
        adviser_id: document.getElementById("adviserId").value,
        teacher_id: document.getElementById("teacherId").value,
        offer_cost_inscription: Number(document.getElementById("offerCostInscription").value),
        offer_cost_quota: Number(document.getElementById("offerCostQuota").value),
        offer_cost_reinscription: Number(document.getElementById("offerCostReinscription").value),
        offer_cost_title: Number(document.getElementById("offerCostTitle").value),
        offer_cost_title_two: Number(document.getElementById("offerCostTitleTwo").value),
        cost_inscription: Number(document.getElementById("costInscription").value),
        cost_quota: Number(document.getElementById("costQuota").value),
        cost_reinscription: Number(document.getElementById("costReinscription").value),
        cost_title: Number(document.getElementById("costTitle").value),
        cost_title_two: Number(document.getElementById("costTitleTwo").value),
        number_quota: Number(document.getElementById("numberQuota").value),
        rvoe: document.getElementById("rvoe").value,
        date_init: document.getElementById("dateInit").value,
        date_end: document.getElementById("dateEnd").value,
        hours_week: document.getElementById("hours_week").value,
        call_link: document.getElementById("call_link").value
    };

    try {
        const query = courseId ? `?id=${courseId}` : ``;
        const response = await fetch(
            `${apiUrl}/api/courses${query}`,
            {
                method: courseId ? 'PATCH' : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: 'include',
                body: JSON.stringify(body)
            }
        );

        if (!response.ok) {
            throw new Error("Error al crear curso");
        }
        await showSuccess("Registro Exitoso");
        if (courseId) await loadCourse();
        else { const coordinator = coordinatorSelect.value; document.getElementById("courseForm").reset(); coordinatorSelect.value=coordinator; }
    } catch (error) {
        console.error('Registrar curso:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al Registrar");
    } finally {
        submitButton.disabled = false;
        submitButton.style.opacity = "1";
    }
});