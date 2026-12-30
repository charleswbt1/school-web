onViewReady(() => {
    loadContents();

    document.getElementById('btn-add').addEventListener('click', () => {
        window.location.href = 'content-create.html';
    });
});

async function loadContents() {
    try {
        const response = await fetch(`${apiUrl}/api/contents`,
            {
                credentials: 'include'
            }
        );

        if (!response.ok) {
            throw new Error('Error al obtener contenidos');
        }

        const contents = await response.json();
        const tbody = document.getElementById('contentsTableBody');

        if (!contents.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5">
                        No hay contenidos registrados
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = contents.map(content => `
            <tr>
                <td>${content.name}</td>
                <td>${content.description || ''}</td>
                <td>${content.modules?.length || 0}</td>
                <td>${content.state}</td>
                <td>
                    <button
                        onclick="editContent('${content.id}')" ${can('contents.update')?'':'hidden'}>
                        Editar
                    </button>
                
                </td>
            </tr>
        `).join('');

    } catch (error) {
        console.error('Error al cargar contenidos:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar contenidos. Por favor, inténtalo de nuevo más tarde.");
        document.getElementById(
            'contentsTableBody'
        ).innerHTML = `
            <tr>
                <td colspan="5">
                    Error al cargar contenidos
                </td>
            </tr>
        `;
    }
}

function editContent(id) {
    window.location.href = `content-edit.html?id=${id}`;
}
