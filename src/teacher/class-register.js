const params = new URLSearchParams(window.location.search);
const courseId = params.get("course_id");
const contentId = params.get("content_id");
const teacherId = params.get("teacher_id");
let classeId;
let savingClasses = false;
let loadedModuleId = null;
function mayWriteClass(){return can(classeId?"classes.update":"classes.create");}
function syncClassActions(){
    const allowed=mayWriteClass();
    for(const id of ["addClassBtn","addMaterialClassBtn","addClassJobBtn","addExamJobBtn","saveClassBtn"]) document.getElementById(id).hidden=!allowed;
    for(const el of document.querySelectorAll("#mediaClassContainer input,#materialClassContainer input,#mediaClassJobContainer input")) el.disabled=!allowed || el.type==="file"&&!can("files.upload");
    for(const el of document.querySelectorAll(".delete-media,.delete-job,.material-delete,.file-btn")) el.hidden=!allowed || el.classList.contains("file-btn")&&!can("files.upload");
}
let originalFiles = new Set();
const previewUrls = new Set();
const pendingUploads = new WeakMap();

function isStoredFile(url) {
    return typeof url === 'string' && /^https?:\/\//i.test(url);
}

function releasePreview(url) {
    if (url && previewUrls.delete(url)) URL.revokeObjectURL(url);
}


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
        await loadClasses();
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
document.getElementById("addClassBtn").addEventListener("click", () => { if (!savingClasses) addMedia(); });

const materialClassContainer = document.getElementById("materialClassContainer");
document.getElementById("addMaterialClassBtn").addEventListener("click", () => { if (!savingClasses) addMaterialClass(); });

const mediaClassJobContainer = document.getElementById("mediaClassJobContainer");
document.getElementById("addClassJobBtn").addEventListener("click", () => { if (!savingClasses) addClassJob(); });
document.getElementById("addExamJobBtn").addEventListener("click", () => {
    if (!savingClasses) addClassJob({ name: 'EXAMEN' });
});

async function loadClasses() {
    loadedModuleId = null;
    const moduleId = document.getElementById("moduleSelect").value;
    if (!moduleId) return;

    const response = await fetch(`${apiUrl}/api/classes?course_id=${courseId}&module_id=${moduleId}`,
        { credentials: 'include' }
    );
    if (!response.ok) throw new Error("No se pudieron cargar las clases.");

    const data = await response.json();
    if (document.getElementById("moduleSelect").value !== moduleId) return;
    classeId = data?.[0]?.id || null;
    loadedModuleId = moduleId;
    originalFiles = new Set([
        ...(data?.[0]?.jobs || []),
        ...(data?.[0]?.materials || [])
    ].map(item => item.link).filter(isStoredFile));
    for (const url of previewUrls) releasePreview(url);

    mediaClassContainer.innerHTML = "";
    materialClassContainer.innerHTML = "";
    mediaClassJobContainer.innerHTML = "";
    if (!data || data.length === 0) {
        if(mayWriteClass()){addMedia();addClassJob();addMaterialClass();}
        syncClassActions();
        return;
    }
    classeId = data[0].id;
    data[0].medias?.forEach(media => addMedia(media));
    data[0].jobs?.forEach(job => addClassJob(job));
    data[0].materials?.forEach(material => addMaterialClass(material));
    syncClassActions();
}
document.getElementById("moduleSelect").addEventListener("change", () => {
    if (!savingClasses) loadClasses().catch(error => showError(error.message));
});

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
    syncClassActions();
}
function addClassJob(classJob = {}) {
    const isExam = classJob?.name === 'EXAMEN';
    const div = document.createElement("div");
    div.className = "media-item";
    div.innerHTML = `
        <label class="link-label" hidden>${classJob?.link || ""}</label>
        <input class="job-file" type="file" accept="image/*,.pdf" hidden>
        <label class="file-btn" style="display:${isExam ? "none" : ""};">
            ${classJob.link ? "Cambiar Archivo" : "Seleccionar Archivo"}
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

    bindFilePreview(div, ".job-file", isExam ? "" : classJob.link);
    div.querySelector(".delete-job").addEventListener("click", () => {
        if (savingClasses) return;
        div.remove();
    });
    mediaClassJobContainer.appendChild(div);
    syncClassActions();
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

    bindFilePreview(div, ".material-file", material.link);
    div.querySelector(".material-delete").addEventListener("click", () => {
        if (savingClasses) return;
        div.remove();
    });
    materialClassContainer.appendChild(div);
    syncClassActions();
}

function bindFilePreview(div, selector, originalUrl) {
    const input = div.querySelector(selector);
    const button = div.querySelector(".file-btn");
    const preview = div.querySelector(".preview-image");
    let localUrl;
    button.addEventListener("click", () => { if (!savingClasses && mayWriteClass() && can("files.upload")) input.click(); });
    input.addEventListener("change", () => {
        const file = input.files[0];
        if (!file) return;
        releasePreview(localUrl);
        localUrl = URL.createObjectURL(file);
        previewUrls.add(localUrl);
        preview.src = file.type === "application/pdf"
            ? "https://storage.googleapis.com/school-source/web/pdf_image.png" : localUrl;
        preview.style.display = "block";
        button.textContent = "Cambiar Archivo";
    });
    preview.addEventListener("click", () => {
        const file = input.files[0];
        if (file && localUrl) {
            if (file.type === "application/pdf") window.open(localUrl, "_blank", "noopener");
            else viewImage(localUrl);
        } else if (originalUrl) viewImage(originalUrl);
    });
}

async function resolveFile(input, oldUrl, type) {
    const file = input.files[0];
    if (!file) {
        if (!oldUrl) throw new Error("Selecciona un documento.");
        return oldUrl;
    }
    if (pendingUploads.has(file)) return pendingUploads.get(file);
    const url = await updateFile(file, type);
    pendingUploads.set(file, url);
    return url;
}

async function deleteStoredFile(url) {
    const response = await fetch(`${apiUrl}/api/files`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ url })
    });
    if (!response.ok) throw new Error(`No se pudo eliminar el archivo (${response.status})`);
}

document.getElementById("classForm").addEventListener("submit", saveClasses);
async function saveClasses(e) {
    e.preventDefault();
    if (savingClasses || !mayWriteClass()) return;
    const form = e.currentTarget;
    const moduleSelect = document.getElementById("moduleSelect");
    const moduleId = moduleSelect.value;
    if (!moduleId || loadedModuleId !== moduleId) {
        await showError("Espera a que se carguen las clases del módulo.");
        return;
    }
    const button = document.getElementById("saveClassBtn");
    const controls = [...new Set([...form.querySelectorAll("input, select, button, textarea"), moduleSelect, button])];
    const previousDisabled = controls.map(control => control.disabled);
    savingClasses = true;
    controls.forEach(control => control.disabled = true);
    button.style.opacity = ".5";
    form.setAttribute("aria-busy", "true");
    try {
        const medias = [...document.querySelectorAll("#mediaClassContainer .media-item")]
            .map(item => ({
                date: item.querySelector(".media-date").value,
                link: item.querySelector(".media-link").value
            }));
        const jobs = [];
        const materials = [];
        // Validar todos los documentos antes de iniciar las cargas.
        const jobRows = [...document.querySelectorAll("#mediaClassJobContainer .media-item")];
        const materialRows = [...document.querySelectorAll("#materialClassContainer .media-item")];
        for (const item of jobRows) {
            const name = item.querySelector(".media-name-text").value.trim();
            const description = item.querySelector(".media-text").value.trim();
            if (name === "EXAMEN" && !description.startsWith("EXA_")) throw new Error("Identificador de examen inválido.");
            if (!description.startsWith("EXA_") && !item.querySelector(".job-file").files[0] && !item.querySelector(".link-label").textContent.trim()) throw new Error("Selecciona el archivo del trabajo.");
        }
        for (const item of materialRows) {
            if (!item.querySelector(".material-file").files[0] && !item.querySelector(".material-label").textContent.trim()) throw new Error("Selecciona el archivo del material.");
        }
        for (const item of jobRows) {
            const description = item.querySelector(".media-text").value.trim();
            jobs.push({
                link: description.startsWith("EXA_") ? description : await resolveFile(
                    item.querySelector(".job-file"), item.querySelector(".link-label").textContent.trim(), "jobs"),
                name: item.querySelector(".media-name-text").value.trim(),
                description,
                delivery_date: item.querySelector(".media-date").value
            });
        }
        for (const item of materialRows) {
            materials.push({
                link: await resolveFile(item.querySelector(".material-file"), item.querySelector(".material-label").textContent.trim(), "materials"),
                name: item.querySelector(".material-name-text").value.trim(),
                description: item.querySelector(".material-text").value.trim()
            });
        }
        const request = { course_id: courseId, content_id: contentId, teacher_id: teacherId, module_id: moduleId, medias, jobs, materials };
        const query = classeId ? `?id=${encodeURIComponent(classeId)}` : "";
        const response = await fetch(`${apiUrl}/api/classes${query}`, {
            method: query ? "PATCH" : "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(request)
        });
        if (!response.ok) throw new Error("No se pudieron guardar las clases.");
        // Solo eliminar referencias antiguas después de confirmar el guardado.
        const currentFiles = new Set([...jobs, ...materials].map(item => item.link).filter(isStoredFile));
        const obsolete = [...originalFiles].filter(url => !currentFiles.has(url));
        originalFiles = currentFiles;
        loadedModuleId = null;
        const cleanup = await Promise.allSettled(obsolete.map(url=>can("files.delete")?deleteStoredFile(url):Promise.reject(new Error("Sin permiso para eliminar archivos"))));
        const failed = obsolete.filter((url, index) => cleanup[index].status === "rejected");
        if (failed.length) console.error("Archivos pendientes de eliminar:", failed);
        await loadClasses();
        if (failed.length) await showError("Clases guardadas, pero quedaron archivos anteriores pendientes de eliminar.");
        else await showSuccess("Clases guardadas correctamente.");
    } catch (error) {
        console.error("Guardar clases:", error);
        await showError(`Error al guardar clases - ${error.message}`);
    } finally {
        savingClasses = false;
        controls.forEach((control, index) => control.disabled = previousDisabled[index]);
        button.style.opacity = "1";
        form.removeAttribute("aria-busy");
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
    if (/\.pdf(?:[?#]|$)/i.test(imageUrl)) {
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
            status: uploadResponse.status
        });
        throw new Error("Fallo al subir documento");
    }
    const uploadData = await uploadResponse.json();
    if (!isStoredFile(uploadData.url)) throw new Error("El servidor no devolvió una URL válida.");
    return uploadData.url;
}