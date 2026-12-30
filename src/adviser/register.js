const roleRegister = new URLSearchParams(window.location.search).get('roleRegister');
const scopeRegister = new URLSearchParams(window.location.search).get("scopeRegister");
const institutionalRegister = new URLSearchParams(location.search).get('community') === 'institutional';
const userSession = sessionStorage.getItem("userId");
const teamSession = sessionStorage.getItem("team_id");

async function loadRoles() {
    try {
        const roleSelect = document.getElementById("role");
        const btnBulk = document.getElementById('btn-bulk');

        const response = await fetch(apiUrl + '/api/roles/assignable', { credentials: 'include' });
        if (!response.ok) throw new Error('No se pudieron consultar los roles');
        const roles = await response.json();
        const assignable = scopeRegister ? roles.filter(r => r.scope === scopeRegister) : institutionalRegister ? roles.filter(r => r.scope !== 'self') : roles;
        roleSelect.replaceChildren(new Option('Selecciona rol', ''), ...assignable.map(r => { const option = new Option(r.name, r.id); option.dataset.scope = r.scope; return option; }));
        roleSelect.value = roleRegister || '';
        if (!roleSelect.value && assignable.length === 1) roleSelect.value = assignable[0].id;
        const studentRoles = assignable.filter(r => r.scope === 'self');
        if (!roleSelect.value && !scopeRegister && !roleRegister && studentRoles.length === 1) roleSelect.value = studentRoles[0].id;
        roleSelect.style.display = 'block';
        btnBulk.hidden = institutionalRegister || !can('users.import');
        toggleStudentFields();
    } catch (error) {
        console.error('Error al cargar roles:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar roles. Por favor, inténtalo de nuevo más tarde.");
    }
}
loadRoles();

async function loadCourses() {
    try {
        if (institutionalRegister || roleRegister || (scopeRegister && scopeRegister !== 'self')) {
            return;
        }
        const select = document.getElementById("courseId");
        if (can('students.create') && can('courses.read')) {
            const query = '?available=true'; // El backend filtra por los equipos y cursos autorizados.
            const response = await fetch(`${apiUrl}/api/courses${query}`,
                {
                    credentials: 'include'
                }
            );
            const courses = await response.json();

            if (!response.ok || !Array.isArray(courses)) throw new Error('No se pudieron consultar los cursos');
            select.replaceChildren(new Option('Seleccionar Curso', ''));
            for (const course of courses) {
                const option = new Option([course.name, course.description].filter(Boolean).join(' - '), course.id);
                option.dataset.teamId = course.team_id || teamSession;
                select.add(option);
            }
            filterAdvisers();

        }
    } catch (error) {
        console.error('Error al cargar cursos:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar cursos. Por favor, inténtalo de nuevo más tarde.");
    }
}
loadCourses();

async function loadAdvisers() {
    try {
        if (!institutionalRegister && can('students.create') && can('users.read') && (!scopeRegister || scopeRegister === 'self')) {
            const adviserSelect = document.getElementById("adviserId");
            const response = await fetch(`${apiUrl}/api/users?scope=adviser`,
                {
                    credentials: 'include'
                }
            );
            const advisers = await response.json();

            if (!response.ok || !Array.isArray(advisers)) throw new Error('No se pudieron consultar los asesores');
            adviserSelect.replaceChildren(new Option('Seleccionar Asesor', ''));
            for (const adviser of advisers) {
                const option = new Option([adviser.first_name, adviser.last_name, adviser.second_last_name].filter(Boolean).join(' '), adviser.id);
                option.dataset.teamId = adviser.team_id || teamSession;
                adviserSelect.add(option);
            }
            filterAdvisers();

        }
    } catch (error) {
        console.error('Error al cargar asesores:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar asesores. Por favor, inténtalo de nuevo más tarde.");
    }
}
loadAdvisers();

function filterAdvisers() {
    const course = document.getElementById('courseId');
    const adviser = document.getElementById('adviserId');
    const team = course.selectedOptions[0]?.dataset.teamId || teamSession;
    for (const option of adviser.options) {
        option.hidden = !!option.value && option.dataset.teamId !== team;
        option.disabled = option.hidden;
    }
    if (adviser.selectedOptions[0]?.disabled) adviser.value = '';
}
document.getElementById('courseId').addEventListener('change', filterAdvisers);
document.getElementById("role").addEventListener("change", toggleStudentFields);
function toggleStudentFields() {
    const role = document.getElementById("role").value;
    const course = document.getElementById("courseId");
    const adviser = document.getElementById("adviserId");

    if (document.getElementById("role").selectedOptions[0]?.dataset.scope === "self" && can('students.create')) {
        course.style.display = "block";
        adviser.style.display = "block";
    } else {
        course.style.display = "none";
        adviser.style.display = "none";
        course.value = "";
        adviser.value = "";
    }
}
toggleStudentFields();

document.getElementById("registerForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const submitButton = e.target.querySelector('button[type="submit"]');
    const nick_name = document.getElementById("register_nick_name").value.trim();
    try {
        submitButton.disabled = true;
        submitButton.style.opacity = ".7";
        const roleSelected = document.getElementById("role").value;
        if (document.getElementById('role').selectedOptions[0]?.dataset.scope === 'self' && can('students.create')) {
            if (!document.getElementById("courseId").value) {
                showError("Selecciona un curso para el estudiante");
                return;
            }
            if (!document.getElementById("adviserId").value) {
                showError("Selecciona un asesor para el estudiante");
                return;
            }
        }

        const userRequest = {
            nick_name,
            password: document.getElementById("register_password").value,
            first_name: document.getElementById("first_name").value,
            last_name: document.getElementById("last_name").value,
            second_last_name: document.getElementById("second_last_name").value,
            curp: document.getElementById("curp").value,
            email: document.getElementById("email").value,
            phone: document.getElementById("phone").value,
            role: roleSelected,
            team_id: document.getElementById('courseId').selectedOptions[0]?.dataset.teamId || teamSession
        }
        const userResponse = await fetch(
            `${apiUrl}/api/users`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: 'include',
                body: JSON.stringify(userRequest)
            }
        );
        const userData = await userResponse.json();

        if (!userResponse.ok) {
            showError(`Error al registrar ${userData.message}`);
            return;
        }

        if (document.getElementById('role').selectedOptions[0]?.dataset.scope === 'self' && can('students.create')) {
            const student = {
                user_id: userData.id,
                course_id: document.getElementById("courseId").value,
                adviser_id: document.getElementById("adviserId").value
            }
            const studentResponse = await fetch(`${apiUrl}/api/students`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: 'include',
                body: JSON.stringify(student)
            });
            const studentData = await studentResponse.json();

            if (!studentResponse.ok) {
                console.error('Error al registrar estudiante:', {
                    message: studentData.message,
                    stack: studentData.stack
                });
                await showError("Usuario registrado pero ERROR al registrar estudiante");
                return;
            }
        }
        await showSuccess("Registro exitoso");
        registerForm.reset();
    } catch (error) {
        console.error('Error al registrar:', {
            nick_name,
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError(`Error al registrar ${error}`);
    } finally {
        submitButton.disabled = false;
        submitButton.style.opacity = "1";
    }
});

onViewReady(() => {
    const btnBulk = document.getElementById('btn-bulk');
    if (btnBulk) {
        btnBulk.addEventListener('click', () => {
            window.location.href = '../coordinator/bulk-register.html';
        });
    }
});

function togglePassword() {
    const password = document.getElementById("register_password");
    const icon = document.getElementById("togglePassword");

    if (password.type === "password") {
        password.type = "text";
        icon.textContent = "🙈";
    } else {
        password.type = "password";
        icon.textContent = "👁️";
    }
}