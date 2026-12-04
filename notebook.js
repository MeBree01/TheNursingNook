
/* =========================================
   THE NURSING NOOK
   Version 1.1 - Personal Notebook
   ========================================= */

const NookNotebook = (() => {

    const STORAGE_KEY = 'nursing-nook-notebook-v1';

    const subjects = [
        'Fundamentals of Nursing',
        'Dosage Calculations',
        'Pharmacology',
        'Personal',
        'Other'
    ];

    const types = [
        'Study notes',
        'Clinical reflection',
        'Important reminder',
        'Questions to review'
    ];

    let entries = [];

    try {
        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY)
        );

        if (Array.isArray(saved)) {
            entries = saved;
        }
    } catch (error) {
        console.error('Unable to load notebook.', error);
    }


    /* SAFE TEXT DISPLAY */

    function escapeHTML(value) {

        const element = document.createElement('div');

        element.textContent = String(value ?? '');

        return element.innerHTML;

    }


    /* SAVE NOTEBOOK */

    function save() {

        try {

            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(entries)
            );

            return true;

        } catch (error) {

            alert(
                'Your browser could not save this entry. ' +
                'Please export a backup before leaving.'
            );

            return false;

        }

    }


    /* CREATE UNIQUE ENTRY ID */

    function createID() {

        return crypto.randomUUID
            ? crypto.randomUUID()
            : Date.now().toString() +
              Math.random().toString(36).slice(2);

    }


    /* PRESERVE PREVIOUS STUDY NOTE */

    function migrateOldNote() {

        try {

            const old = JSON.parse(
                localStorage.getItem('nursing-nook-v1')
            );

            if (
                old?.notes?.trim() &&
                !entries.some(e => e.legacy)
            ) {

                entries.push({
                    id: createID(),
                    title: 'My first study note',
                    subject: 'Personal',
                    type: 'Study notes',
                    body: old.notes,
                    created: new Date().toISOString(),
                    updated: new Date().toISOString(),
                    favorite: false,
                    draft: false,
                    legacy: true
                });

                save();

            }

        } catch (error) {
            console.error(error);
        }

    }

    migrateOldNote();


    /* FORMAT ENTRY DATE */

    function formatDate(value) {

        return new Date(value).toLocaleDateString(
            undefined,
            {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
            }
        );

    }


    /* TEXT FORMATTING */

    function formatBody(value) {

        return escapeHTML(value)

            .replace(
                /\*\*([^*\n]+)\*\*/g,
                '<strong>$1</strong>'
            )

            .replace(
                /\*([^*\n]+)\*/g,
                '<em>$1</em>'
            )

            .replace(
                /__([^_\n]+)__/g,
                '<u>$1</u>'
            )

            .replace(
                /==([^=\n]+)==/g,
                '<mark>$1</mark>'
            );

    }


    /* MY STUDY NOOK - WRITING PAGE */

    function editor(container, entryID = null) {

        const existing = entries.find(
            e => e.id === entryID
        );

        container.innerHTML = `

            <section class="notebook-page">

                <span class="eyebrow">
                    YOUR PERSONAL WRITING SPACE
                </span>

                <h1>My Study Nook ♡</h1>

                <p class="muted">
                    A little space for everything
                    you're learning.
                </p>

                <div class="panel notebook-editor">

                    <h2>
                        ${existing
                            ? 'Edit your entry'
                            : 'Create a new entry'}
                    </h2>

                    <label class="field">

                        Entry title

                        <input
                            id="entry-title"
                            maxlength="150"
                            placeholder="Give your notes a title..."
                        >

                    </label>

                    <div class="notebook-fields">

                        <label class="field">

                            Subject

                            <select id="entry-subject">

                                ${subjects.map(s => `
                                    <option>${s}</option>
                                `).join('')}

                            </select>

                        </label>

                        <label class="field">

                            Entry type

                            <select id="entry-type">

                                ${types.map(t => `
                                    <option>${t}</option>
                                `).join('')}

                            </select>

                        </label>

                    </div>

                    <label for="entry-body">
                        Your notes
                    </label>

                    <div class="notebook-toolbar">

                        <button
                            data-format="bold"
                            title="Bold"
                        >
                            <b>B</b>
                        </button>

                        <button
                            data-format="italic"
                            title="Italic"
                        >
                            <i>I</i>
                        </button>

                        <button
                            data-format="underline"
                            title="Underline"
                        >
                            <u>U</u>
                        </button>

                        <button
                            data-format="highlight"
                            title="Highlight"
                        >
                            Highlight
                        </button>

                        <button
                            data-format="bullet"
                            title="Bullet point"
                        >
                            • List
                        </button>

                        <button id="preview-note">
                            Preview
                        </button>

                    </div>

                    <textarea
                        id="entry-body"
                        class="notebook-textarea"
                        rows="15"
                        placeholder="Write everything you want to remember..."
                    ></textarea>

                    <div id="note-preview" hidden></div>

                    <p id="word-count" class="muted"></p>

                    <div class="notebook-actions">

                        <button
                            class="primary"
                            id="save-entry"
                        >
                            ♡ Save entry
                        </button>

                        <button id="save-draft">
                            Save as draft
                        </button>

                        <a href="#mynook">
                            My saved entries →
                        </a>

                    </div>

                    <p id="entry-status" role="status"></p>

                    <p class="muted">
                        Do not include real patient names,
                        identifying details or confidential
                        clinical information.
                    </p>

                </div>

            </section>

        `;

        const title = container.querySelector('#entry-title');
        const subject = container.querySelector('#entry-subject');
        const type = container.querySelector('#entry-type');
        const body = container.querySelector('#entry-body');

        if (existing) {

            title.value = existing.title;
            subject.value = existing.subject;
            type.value = existing.type;
            body.value = existing.body;

        }


        /* WORD COUNT */

        function updateWordCount() {

            const words = body.value.trim()
                ? body.value.trim().split(/\s+/).length
                : 0;

            container.querySelector('#word-count')
                .textContent = words + ' words';

        }

        body.addEventListener('input', updateWordCount);

        updateWordCount();


        /* FORMATTING TOOLBAR */

        container.querySelectorAll('[data-format]')
            .forEach(button => {

                button.onclick = () => {

                    const start = body.selectionStart;
                    const end = body.selectionEnd;

                    const selected = body.value.slice(
                        start,
                        end
                    );

                    const formats = {
                        bold: ['**', '**'],
                        italic: ['*', '*'],
                        underline: ['__', '__'],
                        highlight: ['==', '=='],
                        bullet: ['\n• ', '']
                    };

                    const [before, after] =
                        formats[button.dataset.format];

                    const text =
                        selected || 'Your text';

                    body.setRangeText(
                        before + text + after,
                        start,
                        end,
                        'end'
                    );

                    body.focus();

                    body.setSelectionRange(
                        start + before.length,
                        start + before.length + text.length
                    );

                    updateWordCount();

                };

            });


        /* FORMATTED NOTE PREVIEW */

        container.querySelector('#preview-note')
            .onclick = () => {

                const preview =
                    container.querySelector('#note-preview');

                preview.hidden = !preview.hidden;

                preview.innerHTML =
                    formatBody(body.value);

            };


        /* SAVE ENTRY OR DRAFT */

        function saveEntry(isDraft) {

            const status =
                container.querySelector('#entry-status');

            if (!title.value.trim()) {

                status.textContent =
                    'Please give your entry a title.';

                title.focus();

                return;

            }

            if (!body.value.trim() && !isDraft) {

                status.textContent =
                    'Write something before saving.';

                body.focus();

                return;

            }

            const now = new Date().toISOString();

            const entry = {

                id: existing?.id || createID(),

                title: title.value.trim(),

                subject: subject.value,

                type: type.value,

                body: body.value,

                created: existing?.created || now,

                updated: now,

                favorite: existing?.favorite || false,

                legacy: existing?.legacy || false,

                draft: isDraft

            };

            const previous = entries.slice();

            const index = entries.findIndex(
                e => e.id === entry.id
            );

            if (index >= 0) {

                entries[index] = entry;

            } else {

                entries.push(entry);

            }

            if (!save()) {

                entries = previous;

                return;

            }

            location.hash = 'mynook';

        }

        container.querySelector('#save-entry')
            .onclick = () => saveEntry(false);

        container.querySelector('#save-draft')
            .onclick = () => saveEntry(true);

    }


    /* MY NOOK - PERSONAL LIBRARY */

    function library(container, student) {

        container.innerHTML = `

            <section class="notebook-page">

                <div class="hero">

                    <div>

                        <span class="eyebrow">
                            YOUR PERSONAL CORNER
                        </span>

                        <h1>My Nook ♡</h1>

                        <p>
                            Your notes, memories and
                            nursing journey.
                        </p>

                        <label class="field">

                            Your nickname

                            <input
                                id="nook-nickname"
                                maxlength="40"
                            >

                        </label>

                        <button
                            class="primary"
                            id="save-nickname"
                        >
                            Save nickname
                        </button>

                        <p id="nickname-status"></p>

                    </div>

                </div>

                <div class="stats" id="notebook-stats">
                </div>

                <div class="notebook-heading">

                    <h2>My notebooks</h2>

                    <a
                        href="#profile"
                        class="primary"
                    >
                        + New entry
                    </a>

                </div>

                <div class="notebook-filters">

                    <input
                        id="search-notes"
                        placeholder="Search your notes..."
                    >

                    <select id="filter-subject">

                        <option value="">
                            All subjects
                        </option>

                        ${subjects.map(s => `
                            <option>${s}</option>
                        `).join('')}

                    </select>

                    <select id="filter-type">

                        <option value="">
                            All entries
                        </option>

                        <option value="favorites">
                            Favorites ♡
                        </option>

                        <option value="drafts">
                            Drafts
                        </option>

                        ${types.map(t => `
                            <option>${t}</option>
                        `).join('')}

                    </select>

                    <select id="sort-notes">

                        <option value="newest">
                            Recently edited
                        </option>

                        <option value="oldest">
                            Oldest first
                        </option>

                        <option value="alphabetical">
                            Alphabetical
                        </option>

                    </select>

                </div>

                <div id="notebook-entries"></div>

                <div class="panel notebook-backup">

                    <h2>Keep your memories safe</h2>

                    <p class="muted">
                        Your notes are saved in this
                        browser. Export a backup so you
                        don't lose them.
                    </p>

                    <button id="export-notes">
                        ↓ Export notebook
                    </button>

                    <button id="import-notes">
                        ↑ Restore backup
                    </button>

                    <input
                        type="file"
                        id="backup-file"
                        accept=".json,application/json"
                        hidden
                    >

                </div>

            </section>

        `;


        /* PERSONAL NICKNAME */

        container.querySelector('#nook-nickname')
            .value = student.name || '';

        container.querySelector('#save-nickname')
            .onclick = () => {

                student.name = container
                    .querySelector('#nook-nickname')
                    .value.trim();

                try {

                    localStorage.setItem(
                        'nursing-nook-v1',
                        JSON.stringify(student)
                    );

                    container
                        .querySelector('#nickname-status')
                        .textContent = 'Nickname saved! ♡';

                } catch (error) {

                    container
                        .querySelector('#nickname-status')
                        .textContent = 'Unable to save.';

                }

            };


        /* NOTEBOOK STATISTICS */

        function updateStats() {

            const favorites = entries.filter(
                e => e.favorite
            ).length;

            const drafts = entries.filter(
                e => e.draft
            ).length;

            container.querySelector('#notebook-stats')
                .innerHTML = `

                    <div class="stat">
                        <strong>${entries.length - drafts}</strong>
                        <small>Saved entries</small>
                    </div>

                    <div class="stat">
                        <strong>${favorites}</strong>
                        <small>♡ Favorites</small>
                    </div>

                    <div class="stat">
                        <strong>${drafts}</strong>
                        <small>Unfinished drafts</small>
                    </div>

                `;

        }


        /* SEARCH, FILTER AND SORT */

        function renderEntries() {

            updateStats();

            const search = container
                .querySelector('#search-notes')
                .value.toLowerCase();

            const subject = container
                .querySelector('#filter-subject')
                .value;

            const type = container
                .querySelector('#filter-type')
                .value;

            const sort = container
                .querySelector('#sort-notes')
                .value;

            const filtered = entries.filter(e => {

                const matchesSearch = (
                    e.title + ' ' + e.body
                ).toLowerCase().includes(search);

                const matchesSubject =
                    !subject || e.subject === subject;

                const matchesType =

                    !type ||

                    (type === 'favorites'
                        ? e.favorite
                        : type === 'drafts'
                            ? e.draft
                            : e.type === type);

                return matchesSearch &&
                       matchesSubject &&
                       matchesType;

            });

            filtered.sort((a, b) => {

                if (sort === 'alphabetical') {

                    return a.title.localeCompare(b.title);

                }

                if (sort === 'oldest') {

                    return new Date(a.created) -
                           new Date(b.created);

                }

                return new Date(b.updated) -
                       new Date(a.updated);

            });

            const target = container
                .querySelector('#notebook-entries');

            target.replaceChildren();

            if (!filtered.length) {

                target.innerHTML = `

                    <div class="panel notebook-empty">

                        <h2>A little room to grow ♡</h2>

                        <p>No matching entries yet.</p>

                        <a
                            href="#profile"
                            class="primary"
                        >
                            Write a new entry
                        </a>

                    </div>

                `;

                return;

            }


            /* DISPLAY INDIVIDUAL ENTRIES */

            filtered.forEach(entry => {

                const card =
                    document.createElement('article');

                card.className = 'notebook-entry';

                card.innerHTML = `

                    <div class="notebook-heading">

                        <h3>
                            ${escapeHTML(entry.title)}
                        </h3>

                        <button
                            class="favorite-note"
                            title="Toggle favorite"
                            aria-pressed="${entry.favorite}"
                        >
                            ${entry.favorite ? '♥' : '♡'}
                        </button>

                    </div>

                    <div class="notebook-tags">

                        <span>
                            ${escapeHTML(entry.subject)}
                        </span>

                        <span>
                            ${escapeHTML(entry.type)}
                        </span>

                        ${entry.draft
                            ? '<span>Draft</span>'
                            : ''}

                    </div>

                    <p class="muted">

                        Created ${formatDate(entry.created)}

                        · Edited ${formatDate(entry.updated)}

                    </p>

                    <p class="entry-snippet">

                        ${escapeHTML(
                            entry.body.slice(0, 160)
                        )}

                        ${entry.body.length > 160
                            ? '…'
                            : ''}

                    </p>

                    <div class="full-note" hidden>

                        ${formatBody(entry.body)}

                    </div>

                    <div class="notebook-actions">

                        <button class="open-note">
                            Read entry
                        </button>

                        <button class="edit-note">
                            Edit
                        </button>

                        <button class="delete-note">
                            Delete
                        </button>

                    </div>

                `;


                /* OPEN AND CLOSE ENTRY */

                card.querySelector('.open-note')
                    .onclick = event => {

                        const full =
                            card.querySelector('.full-note');

                        full.hidden = !full.hidden;

                        card.querySelector('.entry-snippet')
                            .hidden = !full.hidden;

                        event.currentTarget.textContent =
                            full.hidden
                                ? 'Read entry'
                                : 'Close entry';

                    };


                /* FAVORITE ENTRY */

                card.querySelector('.favorite-note')
                    .onclick = () => {

                        entry.favorite = !entry.favorite;

                        if (!save()) {

                            entry.favorite = !entry.favorite;

                        }

                        renderEntries();

                    };


                /* EDIT ENTRY */

                card.querySelector('.edit-note')
                    .onclick = () => {

                        location.hash =
                            'profile/' + entry.id;

                    };


                /* DELETE ENTRY */

                card.querySelector('.delete-note')
                    .onclick = () => {

                        if (!confirm(
                            'Delete "' + entry.title +
                            '"? This cannot be undone.'
                        )) {

                            return;

                        }

                        const previous = entries.slice();

                        entries = entries.filter(
                            e => e.id !== entry.id
                        );

                        if (!save()) {

                            entries = previous;

                        }

                        renderEntries();

                    };

                target.append(card);

            });

        }


        /* CONNECT SEARCH AND FILTERS */

        container.querySelector('#search-notes')
            .addEventListener('input', renderEntries);

        [
            '#filter-subject',
            '#filter-type',
            '#sort-notes'

        ].forEach(id => {

            container.querySelector(id)
                .addEventListener('change', renderEntries);

        });


        /* EXPORT NOTEBOOK BACKUP */

        container.querySelector('#export-notes')
            .onclick = () => {

                const blob = new Blob(

                    [JSON.stringify(entries, null, 2)],

                    { type: 'application/json' }

                );

                const url = URL.createObjectURL(blob);

                const link = document.createElement('a');

                link.href = url;

                link.download =
                    'my-nursing-nook-notes.json';

                link.click();

                setTimeout(
                    () => URL.revokeObjectURL(url),
                    1000
                );

            };


        /* RESTORE NOTEBOOK BACKUP */

        const fileInput =
            container.querySelector('#backup-file');

        container.querySelector('#import-notes')
            .onclick = () => fileInput.click();

        fileInput.onchange = async () => {

            const file = fileInput.files[0];

            if (!file) return;

            try {

                const imported = JSON.parse(
                    await file.text()
                );

                if (!Array.isArray(imported)) {

                    throw new Error('Invalid backup');

                }

                const valid = imported.every(e =>

                    e &&

                    typeof e.id === 'string' &&

                    typeof e.title === 'string' &&

                    typeof e.body === 'string' &&

                    subjects.includes(e.subject) &&

                    types.includes(e.type) &&

                    Number.isFinite(Date.parse(e.created)) &&

                    Number.isFinite(Date.parse(e.updated))

                );

                if (!valid) {

                    throw new Error('Invalid entries');

                }

                if (!confirm(
                    'Import notes from this backup? ' +
                    'Your existing entries will be kept.'
                )) {

                    return;

                }

                const previous = entries.slice();

                imported.forEach(e => {

                    if (!entries.some(
                        old => old.id === e.id
                    )) {

                        entries.push({

                            id: createID(),

                            title: e.title,

                            subject: e.subject,

                            type: e.type,

                            body: e.body,

                            created: e.created,

                            updated: e.updated,

                            favorite: Boolean(e.favorite),

                            draft: Boolean(e.draft),

                            legacy: Boolean(e.legacy)

                        });

                    }

                });

                if (save()) {

                    alert('Notebook backup restored! ♡');

                } else {

                    entries = previous;

                }

                renderEntries();

            } catch (error) {

                alert(
                    'This file is not a valid notebook backup.'
                );

            } finally {

                fileInput.value = '';

            }

        };

        renderEntries();

    }


    /* CONNECT NOTEBOOK TO WEBSITE */

    return {
        editor,
        library
    };

})();
