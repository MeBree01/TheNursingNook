
/* =========================================
   THE NURSING NOOK
   Version 1.0 - Interactive Features
   ========================================= */


/* CAMPUS ROOMS */

const rooms = [
    [
        'classroom',
        'The Classroom',
        'Learn & review',
        '📚',
        '#f1e1e6',
        [
            'Fundamentals of Nursing',
            'Chapter reviews',
            'Study guides'
        ]
    ],
    [
        'medroom',
        'The Med Room',
        'Medication practice',
        '💊',
        '#e4eadd',
        [
            'Medication matching',
            'Dosage calculations',
            'IV station',
            'Medication safety'
        ]
    ],
    [
        'simulation',
        'Simulation Lab',
        'Virtual patients & skills',
        '🩺',
        '#e9e1f2',
        [
            'Virtual patient encounters',
            'Clinical skills sequencing'
        ]
    ],
    [
        'exams',
        'Exam Center',
        'Test your knowledge',
        '📋',
        '#f3e6d6',
        [
            'NCLEX-style practice',
            'Tutor mode',
            'Exam mode'
        ]
    ],
    [
        'games',
        'The Game Lounge',
        'Play, practice & master',
        '🎮',
        '#e2e9f1',
        [
            'Flashcard Frenzy',
            'Dosage Master',
            'Nursing Shift',
            'Skill Sprint'
        ]
    ],
    [
        'profile',
        'My Study Nook',
        'Your personal space',
        '♡',
        '#f1e2e7',
        []
    ]
];


/* DAILY NURSING CHALLENGES */

const questions = [
    [
        'Which routine measure helps prevent transmission of infection?',
        [
            'Appropriate hand hygiene',
            'Wearing gloves at all times',
            'Keeping all doors closed'
        ],
        0,
        'Hand hygiene helps prevent transmission. Gloves do not replace hand hygiene.'
    ],
    [
        'Which action supports patient identification?',
        [
            'Use room number alone',
            'Use two approved patient identifiers',
            'Ask another patient'
        ],
        1,
        'Two approved identifiers help ensure care is provided to the correct patient.'
    ],
    [
        'Which action supports fall prevention?',
        [
            'Leave the call light out of reach',
            'Encourage all patients to walk alone',
            'Keep the call light within reach'
        ],
        2,
        'Accessible call lights help patients request assistance.'
    ],
    [
        'What does subjective data describe?',
        [
            'A patient’s reported symptoms',
            'A measured temperature',
            'A measured pulse'
        ],
        0,
        'Subjective data are reported experiences, such as pain or nausea.'
    ]
];


/* STUDENT DATA AND SAVED PROGRESS */

const key = 'nursing-nook-v1';

let state = {
    name: '',
    notes: '',
    xp: 0,
    days: {}
};

try {
    const saved = JSON.parse(
        localStorage.getItem(key)
    );

    if (saved && saved.days) {
        state = {
            ...state,
            ...saved
        };
    }
} catch (e) {
    console.log('Starting a new study nook.');
}

let storageOK = true;

function save() {
    try {
        localStorage.setItem(
            key,
            JSON.stringify(state)
        );

        storageOK = true;

    } catch (e) {
        storageOK = false;

        const footer = document.querySelector('footer');

        footer.textContent =
            'Browser storage unavailable. Progress may not survive a reload.';
    }
}


/* DATE AND DAILY RESET SYSTEM */

function dateKey(d = new Date()) {

    return `${d.getFullYear()}-${String(
        d.getMonth() + 1
    ).padStart(2, '0')}-${String(
        d.getDate()
    ).padStart(2, '0')}`;

}

function today() {

    return state.days[dateKey()] ??= {
        goals: [false, false, false],
        answer: null,
        earned: [false, false, false],
        active: false
    };

}

function activity() {
    today().active = true;
    save();
}


/* STUDY STREAK SYSTEM */

function streak() {

    let d = new Date();
    let n = 0;

    if (!state.days[dateKey(d)]?.active) {
        d.setDate(d.getDate() - 1);
    }

    while (state.days[dateKey(d)]?.active) {

        n++;

        d.setDate(d.getDate() - 1);

    }

    return n;

}


/* EXPERIENCE AND STUDENT RANKS */

function rank() {

    if (state.xp >= 5000) {
        return 'Nook Master';
    }

    if (state.xp >= 3000) {
        return 'Clinical Champion';
    }

    if (state.xp >= 1500) {
        return 'Skill Specialist';
    }

    if (state.xp >= 750) {
        return 'Clinical Learner';
    }

    if (state.xp >= 250) {
        return 'Nursing Explorer';
    }

    return 'Future Nurse';

}


/* WEBSITE NAVIGATION */

const app = document.querySelector('#app');
const nav = document.querySelector('#nav');

nav.innerHTML = [
    ['home', '⌂ Home'],

    ...rooms.map(r => [
        r[0],
        r[3] + ' ' + r[1]
    ])

].map(r => `

    <a href="#${r[0]}">
        ${r[1]}
    </a>

`).join('');

document.querySelector('#profile').onclick = () => {
    location.hash = 'profile';
};


/* STUDENT DASHBOARD STATISTICS */

function stats() {

    document.querySelector('#stats').innerHTML = [

        [
            streak() + ' days',
            '🔥 Study streak'
        ],

        [
            state.xp + ' XP',
            '✧ Experience'
        ],

        [
            rank(),
            '♡ Your rank'
        ]

    ].map(s => `

        <div class="stat">
            <strong>${s[0]}</strong>
            <small>${s[1]}</small>
        </div>

    `).join('');

}


/* HOME PAGE */

function home() {

    app.replaceChildren(
        document.querySelector('#home')
            .content.cloneNode(true)
    );


    /* PERSONALIZED GREETING */

    let hour = new Date().getHours();

    let greeting =
        hour < 12
            ? 'morning'
            : hour < 18
                ? 'afternoon'
                : 'evening';

    document.querySelector('#greeting').textContent =
        `Good ${greeting}, ${state.name || 'future nurse'}!`;


    /* INTERACTIVE CAMPUS CARDS */

    document.querySelector('#rooms').innerHTML =
        rooms.map(r => `

            <a
                class="room"
                style="background:${r[4]}"
                href="#${r[0]}"
            >

                <span class="symbol">
                    ${r[3]}
                </span>

                <h3>
                    ${r[1]} ↗
                </h3>

                <small>
                    ${r[2]}
                </small>

            </a>

        `).join('');

    stats();


    /* DAILY STUDY GOALS */

    const goals = [
        'Review 10 flashcards',
        'Practice a nursing skill',
        'Complete 5 practice questions'
    ];

    const day = today();

    function goalCount() {

        const n = day.goals.filter(Boolean).length;

        document.querySelector('#goalcount').textContent =
            n + ' of 3 completed';

        document.querySelector('#goalbar').value = n;

    }

    goals.forEach((g, i) => {

        const label = document.createElement('label');

        label.className = 'goal';

        const input = document.createElement('input');

        input.type = 'checkbox';
        input.checked = day.goals[i];

        const span = document.createElement('span');

        span.textContent = g;

        label.append(input, span);

        document.querySelector('#goals').append(label);

        input.onchange = () => {

            day.goals[i] = input.checked;

            if (input.checked && !day.earned[i]) {

                state.xp += 10;

                day.earned[i] = true;

                activity();

            }

            save();
            goalCount();
            stats();

        };

    });

    goalCount();


    /* DAILY CHALLENGE QUESTION */

    const d = new Date();

    const questionIndex = Math.floor(
        Date.UTC(
            d.getFullYear(),
            d.getMonth(),
            d.getDate()
        ) / 86400000
    ) % questions.length;

    const q = questions[questionIndex];

    document.querySelector('#question').textContent = q[0];


    /* DAILY CHALLENGE ANSWERS */

    function answers() {

        const target = document.querySelector('#answers');

        target.replaceChildren();

        q[1].forEach((a, i) => {

            const b = document.createElement('button');

            b.className = 'answer';

            b.textContent = a;

            if (day.answer !== null) {

                b.disabled = true;

                if (i === q[2]) {

                    b.classList.add('correct');

                } else if (i === day.answer) {

                    b.classList.add('wrong');

                }

            }

            b.onclick = () => {

                if (day.answer !== null) {
                    return;
                }

                day.answer = i;

                if (i === q[2]) {
                    state.xp += 20;
                }

                activity();
                answers();
                stats();

            };

            target.append(b);

        });

        document.querySelector('#feedback').textContent =

            day.answer === null

                ? ''

                : (
                    day.answer === q[2]
                        ? 'Correct! +20 XP. '
                        : 'Not quite. '
                ) + q[3];

    }

    answers();

}


/* PERSONAL STUDY NOOK */

function profile() {

    app.innerHTML = `

        <section class="panel roompage">

            <h1>My Study Nook ♡</h1>

            <p>
                Make this little corner your own.
            </p>

            <label class="field">

                Your nickname

                <input
                    id="name"
                    maxlength="40"
                    placeholder="Future nurse"
                >

            </label>

            <label class="field">

                Personal study notes

                <textarea
                    id="notes"
                    rows="8"
                    placeholder="What did you learn today?"
                ></textarea>

            </label>

            <button
                class="primary"
                id="saveprofile"
            >
                Save my nook
            </button>

            <p id="saved" role="status"></p>

            <p class="muted">
                Saved on this browser only.
                Do not enter real patient information.
            </p>

            <a href="#home">
                ← Back home
            </a>

        </section>

    `;

    document.querySelector('#name').value =
        state.name;

    document.querySelector('#notes').value =
        state.notes;

    document.querySelector('#saveprofile').onclick = () => {

        state.name = document.querySelector('#name')
            .value.trim();

        state.notes = document.querySelector('#notes')
            .value;

        save();

        document.querySelector('#saved').textContent =

            storageOK

                ? 'Your nook is saved! ♡'

                : 'Could not save to browser storage.';

    };

}


/* INDIVIDUAL CAMPUS ROOM PAGES */

function render() {

    let route = location.hash.slice(1) || 'home';

    if (
        !rooms.some(r => r[0] === route)
        && route !== 'home'
    ) {
        route = 'home';
    }


    /* HIGHLIGHT ACTIVE NAVIGATION */

    nav.querySelectorAll('a').forEach(a => {

        const active = a.hash === '#' + route;

        a.classList.toggle('active', active);

        if (active) {

            a.setAttribute('aria-current', 'page');

        } else {

            a.removeAttribute('aria-current');

        }

    });


    /* LOAD SELECTED PAGE */

    if (route === 'home') {

        home();

    } else if (route === 'profile') {

        profile();

    } else {

        const r = rooms.find(r => r[0] === route);

        app.innerHTML = `

            <section
                class="hero"
                style="background:${r[4]}"
            >

                <div>

                    <span class="eyebrow">
                        YOUR CAMPUS · ROOM PREVIEW
                    </span>

                    <h1>
                        ${r[3]} ${r[1]}
                    </h1>

                    <p>
                        ${r[2]}
                    </p>

                    <a
                        href="#home"
                        class="primary"
                    >
                        ← Back to campus
                    </a>

                </div>

            </section>

            <section class="roompage">

                <h2 style="margin-top:30px">
                    Coming to this room
                </h2>

                <p>
                    We're building this space one little
                    step at a time. These activities
                    are not available yet.
                </p>

                <div class="features">

                    ${r[5].map(f => `

                        <article>

                            <h3>${f}</h3>

                            <small>
                                In development
                            </small>

                        </article>

                    `).join('')}

                </div>

            </section>

        `;

    }

    window.scrollTo(0, 0);

}


/* REFRESH DAILY CONTENT AT MIDNIGHT */

let currentDate = dateKey();

setInterval(() => {

    if (dateKey() !== currentDate) {

        currentDate = dateKey();

        if (
            location.hash === '#home'
            || location.hash === ''
        ) {
            render();
        }

    }

}, 30000);


/* START THE WEBSITE */

window.addEventListener('hashchange', render);

render();

/* V1.1 - Notebook Navigation Update */

const originalRender = render;

document.querySelector('#profile').onclick = () => {
    location.hash = 'mynook';
};

window.removeEventListener('hashchange', originalRender);

render = function () {
    const route = location.hash.slice(1) || 'home';

    if (route === 'profile' || route.startsWith('profile/')) {
        const entryID = route.startsWith('profile/')
            ? route.slice('profile/'.length)
            : null;

        nav.querySelectorAll('a').forEach(a => {
            const active = a.hash === '#profile';
            a.classList.toggle('active', active);

            if (active) {
                a.setAttribute('aria-current', 'page');
            } else {
                a.removeAttribute('aria-current');
            }
        });

        NookNotebook.editor(app, entryID);
        window.scrollTo(0, 0);
        return;
    }

    if (route === 'mynook') {
        nav.querySelectorAll('a').forEach(a => {
            a.classList.remove('active');
            a.removeAttribute('aria-current');
        });

        NookNotebook.library(app, state);
        window.scrollTo(0, 0);
        return;
    }

    originalRender();
};

window.addEventListener('hashchange', render);

render();

/* END OF NOTEBOOK UPDATE */
