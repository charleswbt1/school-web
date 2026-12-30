async function loadTable() {
    try {
        const response = await fetch(`${apiUrl}/api/users?scope=adviser`,
            {
                credentials: 'include'
            }
        );
        if (!response.ok) {
            throw new Error('Error al obtener asesores');
        }
        const jsonResponse = await response.json();
        const tbody = document.getElementById('table-body');

        if (!jsonResponse.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7">No hay asesores registrados</td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = jsonResponse.map(element => `
            <tr>
                <td>${element.nick_name}</td>
                <td>${element.first_name} ${element.last_name} ${element.second_last_name}</td>
                <td>${element.phone}</td>
                <td>${element.email}</td>
                <td>
                    ${can("users.update") ? `<label class="switch">
                        <input
                            type="checkbox"
                            class="status-switch"
                            data-userid="${element.id}"
                            ${element.state === "active" ? "checked" : ""}
                        >
                        <span class="slider"></span>
                    </label>` : element.state === 'active' ? 'Activo' : 'Inactivo'}
                </td>
            </tr>
        `).join('');
        addSwitchEvents();
    } catch (error) {
        console.error('Error al cargar la tabla de asesores:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar los asesores. Por favor, inténtalo de nuevo más tarde.");
        document.getElementById('table-body').innerHTML = `
            <tr>
                <td colspan="7">
                    Error al cargar los asesores
                </td>
            </tr>
        `;
    }
}

function addSwitchEvents() {

    document.querySelectorAll(".status-switch")
        .forEach(switchBtn => {

            switchBtn.addEventListener(
                "change",
                async () => {

                    const userId =
                        switchBtn.dataset.userid;

                    const state =
                        switchBtn.checked
                            ? "active"
                            : "inactive";

                    try {

                        const response = await fetch(
                            `${apiUrl}/api/users?id=${userId}`,
                            {
                                method: "PATCH",
                                headers: {
                                    "Content-Type": "application/json"
                                },
                                credentials: 'include',
                                body: JSON.stringify({
                                    state: state
                                })
                            }
                        );

                        if (!response.ok) {
                            throw new Error(
                                "Error al actualizar estado"
                            );
                        }

                    } catch (error) {
                        console.error('Error al actualizar estado del asesor:', {
                            message: error?.message ?? String(error),
                            stack: error?.stack
                        });
                        await showError("Error al actualizar estado del asesor");
                        switchBtn.checked = !switchBtn.checked;
                    }
                }
            );

        });
}

onViewReady(() => {
    loadTable();

    const btnAdd = document.getElementById('btn-add');

    if (btnAdd) {
        btnAdd.addEventListener('click', () => {
            window.location.href = '../adviser/register.html?scopeRegister=adviser';
        });
    }
});