const coursesContainer = document.getElementById("coursesContainer");
const contentModal = document.getElementById("contentModal");
const contentData = document.getElementById("contentData");
const closeContentButton = document.getElementById("closeContent");
let detailTrigger = null;

function courseNode(tag, text = "", className = "") {
    const element = document.createElement(tag);
    element.textContent = text ?? "";
    if (className) element.className = className;
    return element;
}

async function loadCourses() {
    coursesContainer.replaceChildren(courseNode("p", "Cargando cursos…"));
    try {
        const response = await fetch(`${apiUrl}/api/courses/availables`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const courses = await response.json();
        if (!Array.isArray(courses)) throw new Error("Respuesta de cursos inválida");
        const categorias = [
            { nombre: "BACHILLERATO", icono: "📘" },
            { nombre: "LICENCIATURA", icono: "🎓" },
            { nombre: "ESPECIALIDAD", icono: "🏥" },
            { nombre: "ESPECIALIDAD MAESTRÍA", icono: "🎖️" }
        ];
        coursesContainer.replaceChildren();
        for (const categoria of categorias) {
            const cursos = courses.filter(course =>
                String(course?.type ?? "").toUpperCase() === categoria.nombre
            );
            if (!cursos.length) continue;
            const section = courseNode("section", "", "category-section");
            section.id = categoria.nombre;
            const grid = courseNode("div", "", "category-grid");
            section.append(courseNode("h2", `${categoria.icono} ${categoria.nombre}`, "category-title"), grid);
            for (const course of cursos) {
                const card = courseNode("div", "", "course-card");
                const imageBox = courseNode("div", "", "course-image-container");
                if (course.image) {
                    const image = courseNode("img", "", "course-image");
                    image.src = course.image;
                    image.alt = course.name || "Curso";
                    image.loading = "lazy";
                    imageBox.append(image);
                }
                card.append(imageBox, courseNode("h3", course.name), courseNode("p", course.description));
                if (course.model === "sync") {
                    card.append(courseNode("p", `Clases: ${course.date_init ?? ""} - ${course.date_end ?? ""}`));
                }
                if (showPrice) {
                    const price = courseNode("p", "Aprovecha de ");
                    price.append(courseNode("s", `$${course.cost_quota}`), " a: ",
                        courseNode("strong", `$${course.offer_cost_quota}`));
                    card.append(price);
                }
                const actions = courseNode("div", "", "course-actions");
                const button = courseNode("button", "Detalles", "info-btn content-btn");
                button.type = "button";
                button.dataset.content = course.id;
                actions.append(button);
                card.append(actions);
                grid.append(card);
            }
            coursesContainer.append(section);
        }
        if (!coursesContainer.children.length) {
            coursesContainer.append(courseNode("p", "No hay cursos disponibles por el momento."));
        }
    } catch (error) {
        console.error("Cargar cursos:", { message: error.message, stack: error.stack });
        coursesContainer.replaceChildren(courseNode("p", "No se pudieron cargar los cursos. Inténtalo más tarde.", "message-error"));
    }
}

function closeCourseDetails() {
    contentModal.style.display = "none";
    detailTrigger?.focus();
}

closeContentButton.addEventListener("click", closeCourseDetails);
contentModal.addEventListener("click", e => {
    if (e.target === contentModal) closeCourseDetails();
});
document.addEventListener("keydown", e => {
    if (e.key === "Escape" && contentModal.style.display === "flex") closeCourseDetails();
});

coursesContainer.addEventListener("click", async event => {
    const button = event.target.closest(".content-btn");
    if (!button || button.disabled) return;
    const courseId = button.dataset.content;
    button.disabled = true;
    detailTrigger = button;
    try {
        const response = await fetch(`${apiUrl}/api/courses/detail?id=${encodeURIComponent(courseId)}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const modules = courseNode("div", "", "modules-container");
        for (const module of data.modules || []) {
            const card = courseNode("div", "", "module-card");
            const topics = courseNode("ul", "", "topics-list");
            for (const topic of module.topics || []) topics.append(courseNode("li", topic.name));
            card.append(courseNode("h3", module.name), topics);
            modules.append(card);
        }
        const adviserPhone = String(data.adviser?.phone ?? "").replace(/\D/g, "");
        const inscription = courseNode("div", "", "module-card");
        inscription.append(courseNode("h3", "Inscripción"));
        if (adviserPhone) {
            inscription.append(courseNode("p", "Para inscribirte, ponte en contacto con el asesor:"),
                courseNode("strong", adviserPhone), document.createElement("br"));
            const whatsapp = courseNode("button", "Contactar por WhatsApp", "info-btn");
            whatsapp.type = "button";
            whatsapp.addEventListener("click", () => openWhatsApp(adviserPhone));
            inscription.append(whatsapp);
        } else {
            inscription.append(courseNode("p", "El número de contacto no está disponible por el momento."));
        }
        modules.append(inscription);
        contentData.replaceChildren(courseNode("h2", "Plan de estudios"), modules);
    } catch (error) {
        console.error("Cargar detalles del curso:", { courseId, message: error.message, stack: error.stack });
        contentData.replaceChildren(courseNode("h2", "Detalles del curso"),
            courseNode("p", "No se pudieron cargar los detalles. Inténtalo más tarde.", "message-error"));
    } finally {
        button.disabled = false;
        contentModal.style.display = "flex";
        closeContentButton.focus();
    }
});

loadCourses();
