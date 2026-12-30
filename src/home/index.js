const apiUrl = window.IUC_CONFIG.apiUrl;
const showPrice = false;

function initializeMenu() {
    const nav = document.getElementById("publicNav");
    const hamburger = document.getElementById("hamburger");
    const mobile = window.matchMedia("(max-width: 820px)");

    function setMenu(open) {
        nav.classList.toggle("is-open", open);
        hamburger.setAttribute("aria-expanded", String(open));
        hamburger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    }
    hamburger.addEventListener("click", () => {
        setMenu(!nav.classList.contains("is-open"));
    });
    nav.addEventListener("click", e => {
        if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("click", e => {
        if (!nav.contains(e.target) && !hamburger.contains(e.target)) setMenu(false);
    });
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && nav.classList.contains("is-open")) {
            setMenu(false);
            hamburger.focus();
        }
    });
    window.addEventListener("resize", () => {
        if (!mobile.matches) setMenu(false);
    });
}
function initializeSession() {
    const loginModal = document.getElementById("loginModal");
    const loginButton = document.getElementById("openLogin");
    const nick_name = document.getElementById("nickname");
    const password = document.getElementById("password");
    const text_error = document.getElementById("loginError");
    const form = document.getElementById("loginForm");
    const submit = form.querySelector('button[type="submit"]');
    const close = () => {
        loginModal.style.display = "none";
        loginButton.focus();
    };
    document.getElementById("closeLogin").addEventListener("click", close);
    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && loginModal.style.display === "flex") close();
    });
    loginButton.addEventListener("click", () => {
        nick_name.value = "";
        password.value = "";
        text_error.textContent = "";
        loginModal.style.display = "flex";
        nick_name.focus();
    });
    loginModal.addEventListener("click", (e) => {
        if (e.target === loginModal) {
            close();
        }
    });
    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (submit.disabled) return;
        submit.disabled = true;
        text_error.textContent = "";
        try {
            const response = await fetch(`${apiUrl}/api/users/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    credentials: "include",
                    body: JSON.stringify({
                        nick_name: nick_name.value.trim(),
                        password: password.value.trim()
                    })
                }
            );
            const data = await response.json();
            if (!response.ok) {
                text_error.textContent = "Usuario o Contraseña Incorrectos";
                return;
            }
            sessionStorage.setItem("role", data.role);
            sessionStorage.setItem("userId", data.user_id);
            sessionStorage.setItem("team_id", data.team_id);
            sessionStorage.setItem("permissions", JSON.stringify(data.permissions || []));
            sessionStorage.setItem("scope", data.scope || "");
            sessionStorage.setItem("team_ids", JSON.stringify(data.team_ids || []));
            window.location.href = '/app';
        } catch (error) {
            console.error('Login:', {
                message: error?.message ?? String(error),
                stack: error?.stack
            });
            text_error.textContent = "Error de conexión. Por favor, inténtalo de nuevo más tarde.";
        } finally {
            submit.disabled = false;
        }
    });
}

initializeMenu();
initializeSession();
document.getElementById("currentYear").textContent = new Date().getFullYear();

/* =========================
   CARRUSEL DE EVENTOS
========================= */

const eventSlides = document.querySelectorAll(".event-slide");
const eventPrev = document.getElementById("eventPrev");
const eventNext = document.getElementById("eventNext");
const eventIndicators = document.getElementById("eventIndicators");

let currentEvent = 0;
let eventInterval;

/* Crear indicadores */
eventSlides.forEach((slide, index) => {
    const indicator = document.createElement("button");
    indicator.classList.add("event-indicator");
    if (index === 0) {
        indicator.classList.add("active");
    }
    indicator.addEventListener("click", () => {
        showEvent(index);
        restartEventInterval();
    });
    eventIndicators.appendChild(indicator);
});
function showEvent(index) {
    if (index >= eventSlides.length) {
        currentEvent = 0;
    } else if (index < 0) {
        currentEvent = eventSlides.length - 1;
    } else {
        currentEvent = index;
    }
    eventSlides.forEach((slide, index) => {
        slide.classList.toggle(
            "active",
            index === currentEvent
        );
    });
    const indicators = document.querySelectorAll(".event-indicator");
    indicators.forEach((indicator, index) => {
        indicator.classList.toggle(
            "active",
            index === currentEvent
        );
    });
}
eventPrev.addEventListener("click", () => {
    showEvent(currentEvent - 1);
    restartEventInterval();
});
eventNext.addEventListener("click", () => {
    showEvent(currentEvent + 1);
    restartEventInterval();
});
function startEventInterval() {
    eventInterval = setInterval(() => {
        showEvent(currentEvent + 1);
    }, 5000);
}
function restartEventInterval() {
    clearInterval(eventInterval);
    startEventInterval();
}
startEventInterval();

function openWhatsApp(phone) {
    const message = "Solicito información sobre el curso.";
    const webUrl =
        `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    setTimeout(() => {
        window.open(webUrl, "_blank");
    }, 100);
}
