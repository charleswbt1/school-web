const params = new URLSearchParams(window.location.search);
const courseId = params.get("course_id");
const contentId = params.get("content_id");
const teacherId = params.get("teacher_id");
let classeId;

async function loadModules() {
    try {
        const response = await fetch(`${apiUrl}/api/contents?id=${contentId}`,
            { credentials: 'include' }
        );
        const content = (await response.json())[0];
        const select = document.getElementById("moduleSelect");
        select.innerHTML = '';
        content.modules.forEach((module, index) => {
            select.innerHTML += `
            <option value="${module.id}" ${index === 0 ? "selected" : ""}>
                ${module.name}
            </option>
        `;
        });
        loadClasses();
    } catch (error) {
        console.error('Error al cargar módulos:', {
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar módulos. Por favor, inténtalo de nuevo más tarde.");
    }
}
loadModules();


const mediaClassContainer = document.getElementById("mediaClassContainer");
document.getElementById("addClassBtn").addEventListener("click", addMedia);

const materialClassContainer = document.getElementById("materialClassContainer");
document.getElementById("addMaterialClassBtn").addEventListener("click", addMaterialClass);

const mediaClassJobContainer = document.getElementById("mediaClassJobContainer");
document.getElementById("addClassJobBtn").addEventListener("click", addClassJob);
document.getElementById("addExamJobBtn").addEventListener("click", () => {
    addClassJob({ name: 'EXAMEN' });
});

async function loadClasses() {
    classeId = null;
    const moduleId = document.getElementById("moduleSelect").value;
    if (!moduleId) return;

    const response = await fetch(`${apiUrl}/api/classes?course_id=${courseId}&module_id=${moduleId}`,
        { credentials: 'include' }
    );
    if (!response.ok) return;

    const data = await response.json();

    mediaClassContainer.innerHTML = "";
    materialClassContainer.innerHTML = "";
    mediaClassJobContainer.innerHTML = "";
    if (!data || data.length === 0) {
        addMedia();
        addClassJob();
        addMaterialClass();
        return;
    }
    classeId = data[0].id;
    data[0].medias?.forEach(media => addMedia(media));
    data[0].jobs?.forEach(job => addClassJob(job));
    data[0].materials?.forEach(material => addMaterialClass(material));
}
document.getElementById("moduleSelect").addEventListener("change", loadClasses);

function addMedia(media = {}) {
    const div = document.createElement("div");
    div.className = "media-item";
    div.innerHTML = `
        <input
            type="date"
            class="media-date"
            value="${media.date || ""}"
            required>
        <input
            type="text"
            class="media-link"
            placeholder="https://..."
            value="${media.link || ""}"
            required>
        <button
            type="button"
            class="delete-media">
            🗑️
        </button>
    `;
    div.querySelector(".delete-media").addEventListener("click", () => div.remove());
    mediaClassContainer.appendChild(div);
}
function addClassJob(classJob = {}) {
    const isExam = classJob?.name === 'EXAMEN';
    const div = document.createElement("div");
    div.className = "media-item";
    div.innerHTML = `
        <label class="link-label" hidden>${classJob?.link || ""}</label>
        <input class="job-file" type="file" accept="image/*,.pdf" hidden>
        <label 
            class="file-btn"
            style="display:${classJob.link || isExam ? "none" : "block"};"
        >
            Seleccionar Archivo
        </label>
        <img 
            class="preview-image" 
            style="display:${classJob.link && !isExam ? "block" : "none"};" 
            alt="Vista previa"
            src=${classJob?.link
            ? classJob?.link.endsWith(".pdf")
                ? "https://storage.googleapis.com/school-source/web/pdf_image.png"
                : classJob.link
            : ""}
        >
        <label style="display:${!isExam ? "block" : "none"};">Nombre</label>
        <input
            type="text"
            class="media-name-text"
            style="display:${!isExam ? "block" : "none"};"
            value="${classJob?.name || ""}"
            required>
        <label>${isExam ? "Examen_ID" : "Descripción"}</label>
        <input
            type="text"
            class="media-text"
            value="${classJob?.description || ""}"
            required>
        <label>Fecha de Entrega</label>
        <input
            type="date"
            class="media-date"
            value="${classJob?.delivery_date || ""}"
            required>
        <button
            type="button"
            class="delete-job">
            🗑️
        </button>
    `;

    const fileInput = div.querySelector(".job-file");
    const fileButton = div.querySelector(".file-btn");
    const preview = div.querySelector(".preview-image");

    fileButton.addEventListener("click", () => { fileInput.click(); });
    fileInput.addEventListener("change", () => {
        const file = fileInput.files[0];
        if (!file) return;
        if (file.type === "application/pdf") {
            preview.src = "https://storage.googleapis.com/school-source/web/pdf_image.png";
            preview.style.display = "block";
            preview.onclick = () => { window.open(URL.createObjectURL(file), "_blank"); };
        } else {
            const url = URL.createObjectURL(file);
            preview.src = url;
            preview.style.display = "block";
            preview.onclick = () => viewImage(url);
        }
    });
    preview.addEventListener("click", () => {
        if (classJob.link) {
            viewImage(classJob.link);
        }
    });

    div.querySelector(".delete-job").addEventListener("click", async () => {
        if (classJob.link) {
            const response = await fetch(`${apiUrl}/api/files`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: 'include',
                body: JSON.stringify({
                    url: classJob.link
                })
            });
            if (response.ok) {
                await showSuccess("Documento eliminado del servidor. no olvides guardar los cambios.");
            }
        }
        div.remove();
    });
    mediaClassJobContainer.appendChild(div);
}
function addMaterialClass(material = {}) {
    const div = document.createElement("div");
    div.className = "media-item";
    div.innerHTML = `
        <label class="material-label" hidden>${material?.link || ""}</label>
        <input class="material-file" type="file" accept="image/*,.pdf" hidden>
        <label 
            class="file-btn"
            style="display:${material.link ? "none" : "block"};"
        >
            Seleccionar Archivo
        </label>
        <img 
            class="preview-image" 
            style="display:${material.link ? "block" : "none"};" 
            alt="Vista previa"
            src=${material?.link
            ? material?.link.endsWith(".pdf")
                ? "https://storage.googleapis.com/school-source/web/pdf_image.png"
                : material.link
            : ""}
        >
        <label>Nombre</label>
        <input
            type="text"
            class="material-name-text"
            value="${material?.name || ""}"
            required>
        <label>Descripción</label>
        <input
            type="text"
            class="material-text"
            value="${material?.description || ""}"
            required>
        <button
            type="button"
            class="material-delete">
            🗑️
        </button>
    `;

    const fileInput = div.querySelector(".material-file");
    const fileButton = div.querySelector(".file-btn");
    const preview = div.querySelector(".preview-image");

    fileButton.addEventListener("click", () => { fileInput.click(); });
    fileInput.addEventListener("change", () => {
        const file = fileInput.files[0];
        if (!file) return;
        if (file.type === "application/pdf") {
            preview.src = "https://storage.googleapis.com/school-source/web/pdf_image.png";
            preview.style.display = "block";
            preview.onclick = () => { window.open(URL.createObjectURL(file), "_blank"); };
        } else {
            const url = URL.createObjectURL(file);
            preview.src = url;
            preview.style.display = "block";
            preview.onclick = () => viewImage(url);
        }
    });
    preview.addEventListener("click", () => {
        if (material.link) {
            viewImage(material.link);
        }
    });

    div.querySelector(".material-delete").addEventListener("click", async () => {
        if (material.link) {
            const response = await fetch(`${apiUrl}/api/files`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: 'include',
                body: JSON.stringify({
                    url: material.link
                })
            });
            if (response.ok) {
                await showSuccess("Documento eliminado del servidor. no olvides guardar los cambios.");
            }
        }
        div.remove();
    });
    materialClassContainer.appendChild(div);
}

document.getElementById("classForm").addEventListener("submit", saveClasses);
async function saveClasses(e) {
    e.preventDefault();
    const button = document.getElementById("saveClassBtn");
    try {
        button.style.pointerEvents = "none";
        button.style.opacity = ".5";
        const moduleId = document.getElementById("moduleSelect").value;
        const medias = [...document.querySelectorAll("#mediaClassContainer .media-item")]
            .map(item => ({
                date: item.querySelector(".media-date").value,
                link: item.querySelector(".media-link").value
            }));
        const jobs = await Promise.all(
            [...document.querySelectorAll("#mediaClassJobContainer .media-item")]
                .map(async item => ({
                    link: item.querySelector(".media-text").value.startsWith('EXA_')
                        ? item.querySelector(".media-text").value
                        : item.querySelector(".link-label").textContent
                        || await updateFile(
                            item.querySelector(".job-file").files[0],
                            "jobs"
                        ),
                    name: item.querySelector(".media-name-text").value,
                    description: item.querySelector(".media-text").value,
                    delivery_date: item.querySelector(".media-date").value
                })));
        const materials = await Promise.all(
            [...document.querySelectorAll("#materialClassContainer .media-item")]
                .map(async item => ({
                    link: item.querySelector(".material-label").textContent
                        || await updateFile(
                            item.querySelector(".material-file").files[0],
                            "materials"
                        ),
                    name: item.querySelector(".material-name-text").value,
                    description: item.querySelector(".material-text").value
                })));

        const request = {
            course_id: courseId,
            content_id: contentId,
            teacher_id: teacherId,
            module_id: moduleId,
            medias,
            jobs,
            materials
        };
        const query = classeId ? `?id=${classeId}` : ``;
        const response = await fetch(
            `${apiUrl}/api/classes${query}`,
            {
                method: query ? 'PATCH' : "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: 'include',
                body: JSON.stringify(request)
            }
        );
        if (!response.ok) {
            await showError("No se pudieron guardar las clases.");
            return;
        }
        await showSuccess("Clases guardadas correctamente.");
        loadClasses();
    } catch (error) {
        console.error('Guardar clases:', {
            courseId,
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError(`Error al guardar clases - ${error.message}`);
    } finally {
        button.style.pointerEvents = "auto";
        button.style.opacity = "1";
    }
}

// Documents
const modalImage = document.getElementById("imageModal");
const payImage = document.getElementById("payImage");
function closeImage() {
    payImage.src = '';
    modalImage.style.display = "none";
}
function viewImage(imageUrl) {
    if (!imageUrl) return;
    if (imageUrl.endsWith(".pdf")) {
        window.open(imageUrl, "_blank");
    } else {
        payImage.src = imageUrl;
        modalImage.style.display = "flex";
    }
}

async function updateFile(file, type) {
    if (!file) {
        throw new Error("Selecciona un documento.");
    }

    const formData = new FormData();
    formData.append("reqFile", file);
    formData.append("directory", `courses/${courseId}/${type}`);
    const uploadResponse = await fetch(
        `${apiUrl}/api/files`,
        {
            method: "POST",
            credentials: 'include',
            body: formData
        }
    );
    if (!uploadResponse.ok) {
        console.error('Subir documento:', {
            file,
            type,
            courseId,
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        throw new Error("Fallo al subir documento");
    }
    const uploadData = await uploadResponse.json();
    return uploadData.url;
}