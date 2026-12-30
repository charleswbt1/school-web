const urlParams = new URLSearchParams(window.location.search);
const studentId = urlParams.get("student_id");
const examId = urlParams.get("id");
const courseId = urlParams.get("course_id");
const jobId = urlParams.get("job_id");
let theme = '';

async function loadExam() {
    try {
        const response = await fetch(
            `${apiUrl}/api/exams/questions?exam_id=${encodeURIComponent(examId)}`,
            {
                credentials: 'include'
            }

        );
        if (!response.ok) throw new Error("No se pudo cargar el examen");
        const exam = await response.json();
        if (!Array.isArray(exam.questions) || !exam.questions.length) throw new Error("Examen sin preguntas");
        theme = typeof exam.theme === "string" && /^[A-Za-z0-9_-]{1,64}$/.test(exam.theme) ? exam.theme : "";

        document.getElementById("moduleName").textContent = exam.name;
        return exam;
    } catch (error) {
        console.error('Cargar examen:', {
            examId,
            message: error?.message ?? String(error),
            stack: error?.stack
        });
        await showError("Error al cargar el examen.");
    }
}

function showQuestion() {
    const question = exam.questions[current];
    document.getElementById("questionCounter").textContent = `Pregunta ${current + 1} / ${exam.questions.length}`;
    document.getElementById("questionText").textContent = question.question;
    document.getElementById("nextBtn").textContent =
        current === exam.questions.length - 1
            ? "Finalizar examen"
            : "Siguiente";

    const answers = document.getElementById("answersContainer");
    answers.replaceChildren();
    question.answers.forEach((answer, index) => {
        const label = document.createElement("label");
        label.className = "answer";
        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = "answer";
        radio.value = String(index);
        label.append(radio, document.createTextNode(String(answer.answer ?? "")));
        answers.append(label);
    });

    if (selectedAnswers[current]) {
        const radio = document.querySelector(
            `input[value="${selectedAnswers[current].selected}"]`
        );
        if (radio) {
            radio.checked = true;
        }
    }
}

function updateJourney() {
    const percent = ((current + 1) / exam.questions.length) * 100;
    document.getElementById("progressBar").style.width = percent + "%";
    document.getElementById("player").style.left = `calc(${percent}% - 20px)`;
}

function updateBackground() {
    const stage = Math.min(Math.floor(current / 4) + 1, 5);
    if (theme) {
        document.body.style.backgroundImage = `url('https://storage.googleapis.com/school-source/web/exam/${theme}${stage}.jpg')`;
    }
}

document.getElementById("nextBtn").addEventListener("click", nextQuestion);

let exam;
let current = 0;
const selectedAnswers = [];

async function init() {
    exam = await loadExam();
    if (!exam) {
        document.getElementById("nextBtn").disabled = true;
        document.getElementById("prevBtn").disabled = true;
        return;
    }
    updateJourney();
    showQuestion();
    updateBackground();
}

init();

document.getElementById("prevBtn").onclick = () => {

    if (!exam || current === 0 || current >= exam.questions.length) return;

    current--;

    updateJourney();
    showQuestion();
    updateBackground();
};

async function nextQuestion() {
    if (!exam || current >= exam.questions.length) return;

    const selected = document.querySelector(
        "input[name='answer']:checked"
    );

    if (!selected) {
        showError("Selecciona una respuesta.");
        return;
    }

    selectedAnswers[current] = {
        selected: Number(selected.value)
    };

    current++;

    if (current >= exam.questions.length) {
        finishExam();
        return;
    }

    updateJourney();
    showQuestion();
    updateBackground();
}

async function finishExam() {
    const submitButton = document.getElementById("nextBtn");
    submitButton.disabled = true;
    submitButton.style.opacity = ".7";
    try {

        const response = await fetch(
            `${apiUrl}/api/exams/evaluate`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: 'include',
                body: JSON.stringify({

                    exam_id: examId,
                    student_id: studentId,
                    job_id: jobId,
                    answers: selectedAnswers

                })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            await showError("Error al evaluar el examen.");
            return;
        }

        if (!result.approved) {
            await showError(`Obtuviste ${result.score} de ${exam.questions.length}\nCalificación: ${result.average.toFixed(1)}`);
        } else {
            // Obtener nuevamente el curso del alumno
            const courseResponse = await fetch(
                `${apiUrl}/api/courses/student?student_id=${studentId}`,
                { credentials: 'include' }
            );

            const courseInfo = await courseResponse.json();
            const totalModules = courseInfo.content.modules.length;
            const approvedModules = courseInfo.student.notes.filter(
                note => note.state === "aprobado"
            ).length;

            if (approvedModules === totalModules) {
                showFinalCelebration(
                    result.score,
                    exam.questions.length,
                    result.average,
                    `course.html?id=${studentId}`
                );
            } else {
                showCelebration(
                    exam.name,
                    result.score,
                    exam.questions.length,
                    result.average,
                    `course.html?id=${studentId}`
                );
            }
        }
    } catch (error) {
        await showError("No se pudo evaluar el examen. Intenta nuevamente.");
    } finally {
        current = exam.questions.length - 1;
        submitButton.disabled = false;
        submitButton.style.opacity = "1";
    }
}

let redirectUrl = "";

const messages = [
    "🚀 ¡Cada módulo terminado te acerca a tu meta!",
    "🏅 Los grandes profesionales nunca se rindieron.",
    "🎓 Sigue así, tu título está cada vez más cerca.",
    "💪 Excelente trabajo. Continúa aprendiendo.",
    "🌟 Hoy eres mejor que ayer.",
    "🔥 Tu esfuerzo dará grandes resultados.",
    "👏 Cada examen aprobado fortalece tu futuro."
];

function showCelebration(moduleName, score, total, average, url) {

    redirectUrl = url;
    const message = messages[Math.floor(Math.random() * messages.length)];

    document.getElementById("celebrationTitle").textContent =
        "🎉 ¡Felicidades!";

    document.getElementById("celebrationScore").textContent =
        `${score} de ${total}`;

    document.getElementById("celebrationAverage").textContent =
        average;

    document.getElementById("motivation").textContent = message;

    document.getElementById("celebrationModal").style.display = "flex";

    startConfetti();

}

function closeCelebration() {
    document.getElementById("celebrationModal").style.display = "none";
    window.location.href = redirectUrl;
}

function startConfetti() {
    const duration = 5000;
    const animationEnd = Date.now() + duration;
    const defaults = {
        startVelocity: 40,
        spread: 360,
        ticks: 80,
        zIndex: 99999
    };

    const interval = setInterval(() => {
        if (Date.now() > animationEnd) {
            clearInterval(interval);
            return;
        }

        confetti({
            ...defaults,
            particleCount: 8,
            origin: {
                x: Math.random(),
                y: Math.random() - 0.2
            }
        });
    }, 150);

}
/*FIN*/
function showFinalCelebration(score, total, average, url) {
    redirectUrl = url;
    document.getElementById("finalCelebrationModal").style.display = "flex";
    startConfetti();
}

function closeFinalCelebration() {
    document.getElementById("finalCelebrationModal").style.display = "none";
    window.location.href = redirectUrl;
}