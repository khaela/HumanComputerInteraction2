
// ==========================================
// HUMAN COMPUTER INTERACTION
// DESIGN DETECTIVE
// Professor: Khaela May Lee, MIT
// ==========================================


// ==========================================
// APPLICATION CONFIGURATION
// ==========================================

const app = document.querySelector("#app");
const counter = document.querySelector("#counter");
const progress = document.querySelector("#progress");
const progressFill = document.querySelector(".progress-fill");

const TOTAL = items.length;
const STORAGE_KEY = "hci-design-detective-v6";


// ==========================================
// UPDATE COURSE TITLE
// ==========================================

document.title =
    "Design Detective | Human Computer Interaction";

document.querySelectorAll(".course, .site-footer small")
    .forEach(element => {

        element.textContent = element.textContent.replace(
            /Human Computer Interaction\s*2/gi,
            match => match === match.toUpperCase()
                ? "HUMAN COMPUTER INTERACTION"
                : "Human Computer Interaction"
        );

    });


// ==========================================
// HELPER FUNCTIONS
// ==========================================

function escapeHTML(value) {

    return String(value).replace(
        /[&<>"']/g,
        character => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[character])
    );

}


function answerLabel(answer) {

    return answer === "good"
        ? "Good Design"
        : "Bad Design";

}


function generateCertificateID() {

    const randomID =
        globalThis.crypto?.randomUUID?.();

    if (randomID) {

        return "HCI-" +
            randomID.substring(0, 8).toUpperCase();

    }

    return "HCI-" +
        Date.now().toString(36).toUpperCase() +
        "-" +
        Math.random()
            .toString(36)
            .substring(2, 6)
            .toUpperCase();

}


function formatDate(value) {

    return new Date(value).toLocaleDateString(
        "en-PH",
        {
            year: "numeric",
            month: "long",
            day: "numeric",
            timeZone: "Asia/Manila"
        }
    );

}


function scrollToTop() {

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// ==========================================
// SESSION STORAGE
// ==========================================

let state = null;

try {

    const savedState =
        sessionStorage.getItem(STORAGE_KEY);

    if (savedState) {

        state = JSON.parse(savedState);

    }

} catch {

    state = null;

}


// Validate saved session

if (
    !state ||
    typeof state.name !== "string" ||
    typeof state.section !== "string" ||
    !state.name.trim() ||
    !state.section.trim() ||
    !Array.isArray(state.answers) ||
    state.answers.length > TOTAL ||
    !state.answers.every(
        answer =>
            answer === "good" ||
            answer === "bad"
    ) ||
    typeof state.id !== "string" ||
    state.total !== TOTAL ||
    (
        state.answers.length === TOTAL &&
        !Number.isFinite(
            Date.parse(state.completed)
        )
    )
) {

    state = null;

}


function saveProgress() {

    try {

        sessionStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(state)
        );

    } catch {

        // Continue even if browser storage
        // is unavailable.

    }

}


function clearProgress() {

    try {

        sessionStorage.removeItem(STORAGE_KEY);

    } catch {}

}


// ==========================================
// PROGRESS INDICATOR
// ==========================================

function updateProgress() {

    if (!state) {

        counter.hidden = true;
        progress.hidden = true;

        return;

    }

    counter.hidden = false;
    progress.hidden = false;

    const completed = state.answers.length;

    const completionProgress = Math.round(
        completed / TOTAL * 100
    );

    counter.innerHTML = `

        Completed

        <strong>
            ${completed} / ${TOTAL}
        </strong>

    `;

    progressFill.style.width =
        `${completionProgress}%`;

    progress.setAttribute(
        "aria-valuenow",
        completionProgress
    );

}


// ==========================================
// WELCOME PAGE
// ==========================================

function renderWelcome() {

    counter.hidden = true;
    progress.hidden = true;

    app.innerHTML = `

        <section class="panel welcome">

            <span class="eyebrow">

                INTERACTIVE CLASSROOM ACTIVITY

            </span>

            <h2>Ready to investigate?</h2>

            <p>

                Explore the principles of Human Computer
                Interaction by examining ${TOTAL}
                different user interface designs.

            </p>

            <div class="instructions">

                <strong>Activity Instructions</strong>

                <ol>

                    <li>
                        Enter your complete name
                        and section.
                    </li>

                    <li>
                        Carefully observe each
                        interface design.
                    </li>

                    <li>
                        Identify whether the interface
                        demonstrates Good Design
                        or Bad Design.
                    </li>

                    <li>
                        Confirm your answer before
                        proceeding to the next challenge.
                    </li>

                    <li>
                        Complete all ${TOTAL}
                        challenges to unlock the
                        answer explanations.
                    </li>

                    <li>
                        Save your Certificate of Completion
                        as a PDF and submit it to
                        your professor.
                    </li>

                </ol>

            </div>

            <form id="start-form">

                <label>

                    Student Full Name

                    <input
                        type="text"
                        name="name"
                        class="student-input"
                        placeholder="Enter your complete name"
                        maxlength="100"
                        autocomplete="name"
                        required
                    >

                </label>

                <label>

                    Section

                    <input
                        type="text"
                        name="section"
                        class="student-input"
                        placeholder="Enter your section"
                        maxlength="50"
                        required
                    >

                </label>

                <button
                    type="submit"
                    class="primary"
                >

                    Start Challenge →

                </button>

            </form>

        </section>

    `;


    const startForm =
        document.querySelector("#start-form");


    startForm.addEventListener("submit", event => {

        event.preventDefault();

        const formData =
            new FormData(startForm);

        const name =
            String(formData.get("name")).trim();

        const section =
            String(formData.get("section")).trim();


        if (!name || !section) {

            alert(
                "Please enter your full name and section."
            );

            return;

        }


        state = {

            name: name,

            section: section,

            answers: [],

            total: TOTAL,

            id: generateCertificateID(),

            started: new Date().toISOString(),

            completed: null

        };


        saveProgress();

        render();

        scrollToTop();

    });

}


// ==========================================
// QUESTION PAGE
// ==========================================

function renderQuestion() {

    updateProgress();

    const index =
        state.answers.length;

    const question =
        items[index];

    const questionNumber =
        index + 1;

    const questionTitle =
        question[0];

    const scenario =
        question[1];

    const mockup =
        question[5];

    let selectedAnswer = null;


    app.innerHTML = `

        <div class="layout">

            <!-- QUESTION AND INTERFACE -->

            <section class="panel question">

                <span class="eyebrow">

                    CHALLENGE

                    ${String(questionNumber)
                        .padStart(2, "0")}

                    / ${TOTAL}

                </span>

                <h2
                    tabindex="-1"
                    id="question-title"
                >

                    ${escapeHTML(questionTitle)}

                </h2>

                <p>

                    ${escapeHTML(scenario)}

                </p>


                <div class="browser">

                    <div class="browserbar">

                        <span>● ● ●</span>

                        <span>Interface Preview</span>

                    </div>

                    <div class="mock">

                        ${mockup}

                    </div>

                </div>


                <small class="muted">

                    Illustrative interface for analysis.
                    The example itself is not interactive.

                </small>

            </section>


            <!-- ANSWER SELECTION -->

            <section class="panel decision">

                <span class="eyebrow">

                    YOUR VERDICT

                </span>

                <h2>

                    Is this good or bad design?

                </h2>

                <p>

                    Consider usability, accessibility,
                    efficiency, consistency and
                    user control.

                </p>


                <div
                    class="choices"
                    role="group"
                    aria-label="Select your answer"
                >

                    <button
                        type="button"
                        class="choice good"
                        data-choice="good"
                        aria-pressed="false"
                    >

                        ✓ Good Design

                    </button>


                    <button
                        type="button"
                        class="choice bad"
                        data-choice="bad"
                        aria-pressed="false"
                    >

                        ✕ Bad Design

                    </button>

                </div>


                <div
                    id="selection-status"
                    class="selection-status"
                    aria-live="polite"
                >

                    Please select your answer.

                </div>


                <p class="hint">

                    Your answer will be recorded
                    when you confirm your selection.

                    Answer explanations will only
                    appear after completing all
                    ${TOTAL} challenges.

                </p>


                <button
                    type="button"
                    class="primary"
                    id="next-button"
                    disabled
                >

                    ${
                        questionNumber === TOTAL
                        ? "Submit All Answers"
                        : "Next Challenge →"
                    }

                </button>


                <small class="muted">

                    Student:
                    ${escapeHTML(state.name)}

                    <br>

                    Section:
                    ${escapeHTML(state.section)}

                </small>

            </section>

        </div>

    `;


    const choiceButtons =
        app.querySelectorAll("[data-choice]");

    const nextButton =
        document.querySelector("#next-button");

    const selectionStatus =
        document.querySelector("#selection-status");



    // Select answer without immediate feedback

    choiceButtons.forEach(button => {

        button.addEventListener("click", () => {

            selectedAnswer =
                button.dataset.choice;


            choiceButtons.forEach(choice => {

                choice.setAttribute(
                    "aria-pressed",
                    String(choice === button)
                );

            });


            selectionStatus.textContent =
                "Selected: " +
                answerLabel(selectedAnswer);


            nextButton.disabled = false;

        });

    });



    // Confirm answer and proceed

    nextButton.addEventListener("click", () => {

        if (!selectedAnswer) {

            return;

        }


        if (state.answers.length !== index) {

            return;

        }


        nextButton.disabled = true;


        state.answers.push(selectedAnswer);


        if (state.answers.length === TOTAL) {

            state.completed =
                new Date().toISOString();

        }


        saveProgress();

        render();

        scrollToTop();

    });


    document.querySelector("#question-title")
        .focus({preventScroll: true});

}


// ==========================================
// ANSWER REVIEW
// ==========================================

function generateReview() {

    return items.map((question, index) => {

        const title =
            question[0];

        const correctAnswer =
            question[2];

        const principle =
            question[3];

        const explanation =
            question[4];

        const studentAnswer =
            state.answers[index];

        const isCorrect =
            studentAnswer === correctAnswer;


        return `

            <article class="${
                isCorrect
                ? "correct"
                : "incorrect"
            }">

                <div class="review-heading">

                    <strong>

                        ${index + 1}.
                        ${escapeHTML(title)}

                    </strong>

                    <strong class="${
                        isCorrect
                        ? "correct-text"
                        : "incorrect-text"
                    }">

                        ${
                            isCorrect
                            ? "✓ Correct"
                            : "✕ Needs Review"
                        }

                    </strong>

                </div>


                <p>

                    <strong>Your Answer:</strong>

                    ${answerLabel(studentAnswer)}

                </p>


                <p>

                    <strong>Correct Answer:</strong>

                    ${answerLabel(correctAnswer)}

                </p>


                <p>

                    <strong>UI/UX Principle:</strong>

                    ${escapeHTML(principle)}

                </p>


                <p>

                    ${escapeHTML(explanation)}

                </p>

            </article>

        `;

    }).join("");

}


// ==========================================
// CERTIFICATE GENERATION
// NO SCORE OR GRADE
// ==========================================

function generateCertificate() {

    return `

        <section
            class="certificate"
            id="certificate"
        >

            <div class="certificate-inner">

                <div class="cert-course">

                    HUMAN COMPUTER INTERACTION

                </div>


                <div class="certificate-emblem">

                    <span>★</span>

                </div>


                <h2>

                    Certificate of Completion

                </h2>


                <div class="presented-to">

                    PROUDLY PRESENTED TO

                </div>


                <div class="recipient">

                    ${escapeHTML(state.name)}

                </div>


                <p>

                    Section:
                    ${escapeHTML(state.section)}

                </p>


                <p class="cert-description">

                    For successfully completing
                    the interactive learning activity

                </p>


                <h3>

                    Design Detective

                </h3>


                <div class="cert-subtitle">

                    Good Design or Bad Design?

                </div>


                <p class="cert-description">

                    In recognition of active participation
                    in ${TOTAL} interface design challenges
                    exploring usability, accessibility,
                    user experience, and the fundamental
                    principles of Human Computer Interaction.

                </p>


                <p class="cert-date">

                    Date of Completion:
                    ${formatDate(state.completed)}

                </p>


                <div class="professor">

                    Khaela May Lee, MIT

                </div>


                <p>

                    Course Professor

                </p>


                <p class="certificate-id">

                    Certificate ID:
                    ${escapeHTML(state.id)}

                </p>

            </div>

        </section>

    `;

}


// ==========================================
// FINAL COMPLETION PAGE
// NO NUMERICAL SCORE
// ==========================================

function renderResults() {

    counter.hidden = false;

    progress.hidden = false;


    counter.innerHTML = `

        Status

        <strong>

            Completed

        </strong>

    `;


    progressFill.style.width = "100%";

    progress.setAttribute(
        "aria-valuenow",
        "100"
    );


    app.innerHTML = `

        <!-- COMPLETION MESSAGE -->

        <section class="panel results">

            <span class="eyebrow">

                ACTIVITY COMPLETED

            </span>


            <div style="
                font-size:48px;
                margin-bottom:15px;
                color:#4ade80;
            ">

                ✓

            </div>


            <h2>

                Congratulations,
                ${escapeHTML(state.name)}!

            </h2>


            <p>

                You have successfully completed
                all ${TOTAL} interface design challenges.

            </p>


            <p>

                Thank you for participating in this
                interactive Human Computer Interaction
                learning activity.

            </p>


            <p>

                Your Certificate of Completion
                is now available.

            </p>

        </section>


        <!-- CERTIFICATE -->

        ${generateCertificate()}


        <!-- CERTIFICATE ACTIONS -->

        <div class="actions">

            <button
                type="button"
                class="primary"
                id="print-certificate"
            >

                Print / Save Certificate as PDF

            </button>


            <p
                class="hint"
                style="text-align:center;"
            >

                Select Save as PDF in the print dialog.
                Save your certificate and submit it
                to your professor as proof of participation.

            </p>

        </div>


        <!-- LEARNING FEEDBACK -->

        <section class="panel results review-panel">

            <span class="eyebrow">

                LEARNING FEEDBACK

            </span>


            <h2>

                Answer Review

            </h2>


            <p>

                Review your selected answers,
                the correct answers, and the
                UI/UX principles demonstrated
                in each challenge.

            </p>


            <p>

                Use these explanations to improve
                your understanding of effective
                interface design.

            </p>


            <div class="review">

                ${generateReview()}

            </div>


            <button
                type="button"
                class="secondary"
                id="restart-button"
            >

                Play Again

            </button>

        </section>

    `;



    // Print or save the certificate

    document.querySelector("#print-certificate")
        .addEventListener("click", () => {

            const originalTitle =
                document.title;


            document.title =
                "HCI_Certificate_" +
                state.name.replace(
                    /[^a-zA-Z0-9_-]+/g,
                    "_"
                );


            window.addEventListener(
                "afterprint",
                () => {

                    document.title =
                        originalTitle;

                },
                {once: true}
            );


            window.print();

        });



    // Restart activity

    document.querySelector("#restart-button")
        .addEventListener("click", () => {

            const confirmed = confirm(

                "Start a new attempt? " +

                "Make sure you have saved " +

                "your Certificate of Completion first."

            );


            if (!confirmed) {

                return;

            }


            state = null;

            clearProgress();

            render();

            scrollToTop();

        });

}


// ==========================================
// APPLICATION CONTROLLER
// ==========================================

function render() {

    if (!state) {

        renderWelcome();

        return;

    }


    if (state.answers.length >= TOTAL) {

        renderResults();

        return;

    }


    renderQuestion();

}


// ==========================================
// START APPLICATION
// ==========================================

render();
