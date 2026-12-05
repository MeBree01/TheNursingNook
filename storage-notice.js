(() => {
    'use strict';

    const key = 'nursing-nook-storage-notice-v1';

    const warning = 'Your notes, XP and study progress are saved in this browser. Clearing cookies and site data may erase them. Private browsing may discard them when closed. Other browsers, profiles and devices do not automatically share your progress. Keep a separate copy of important notes.';

    const style = document.createElement('style');

    style.textContent = `
      #nook-storage-dialog {
        width: min(460px, calc(100% - 32px));
        max-height: 90vh;
        overflow: auto;
        border: 1px solid #e8dcd8;
        border-radius: 22px;
        padding: 26px;
        background: #fcf8f4;
        color: #60434f;
        box-shadow: 0 12px 48px #60434f33;
      }

      #nook-storage-dialog::backdrop {
        background: #60434f66;
      }

      #nook-storage-dialog h2 {
        margin: 8px 0;
      }

      #nook-storage-dialog p {
        margin: 12px 0;
      }

      .nook-storage-warning {
        background: #f5ecdf;
        color: #705635;
        border: 1px solid #e5d5bd;
        border-radius: 14px;
        padding: 15px;
        margin: 16px 0;
        font-size: 14px;
      }

      .nook-storage-warning p {
        margin: 6px 0 0;
      }

      #nook-storage-dialog button {
        width: 100%;
        margin-top: 8px;
      }
    `;

    document.head.append(style);

    function notice() {
        const el = document.createElement('div');

        el.className = 'nook-storage-warning';

        const heading = document.createElement('strong');

        heading.textContent =
            '♡ A little heads-up about saved progress';

        const p = document.createElement('p');

        p.textContent = warning;

        el.append(heading, p);

        return el;
    }

    const app = document.getElementById('app');

    function updateReminder() {

        if (
            location.hash !== '#mynook' ||
            app.querySelector('[data-storage-reminder]')
        ) return;

        const page = app.querySelector('.notebook-page');

        if (!page) return;

        const el = notice();

        el.dataset.storageReminder = 'true';

        const hero = page.querySelector('.hero');

        if (hero) {
            hero.after(el);
        } else {
            page.prepend(el);
        }
    }

    new MutationObserver(updateReminder).observe(app, {
        childList: true,
        subtree: true
    });

    updateReminder();

    let acknowledged = false;

    try {
        acknowledged = localStorage.getItem(key) === 'yes';
    } catch (_) {}

    if (acknowledged) return;

    const dialog = document.createElement('dialog');

    dialog.id = 'nook-storage-dialog';

    dialog.setAttribute(
        'aria-labelledby',
        'nook-storage-title'
    );

    dialog.innerHTML = `
        <div style="text-align:center">

            <img
                src="favicon.svg"
                alt=""
                width="56"
                height="56"
            >

            <h2 id="nook-storage-title">
                Welcome to The Nursing Nook!
            </h2>

            <p>
                Your cozy little corner of nursing school. ♡
            </p>

        </div>

        <p>
            <strong>No account needed.</strong>
            Your study data stays in your browser rather
            than syncing to an account.
        </p>
    `;

    dialog.append(notice());

    const button = document.createElement('button');

    button.className = 'primary';

    button.textContent =
        'I understand — Let’s study! ♡';

    button.addEventListener('click', () => {

        try {
            localStorage.setItem(key, 'yes');
        } catch (_) {}

        dialog.close();
    });

    dialog.addEventListener('cancel', event => {
        event.preventDefault();
    });

    dialog.append(button);

    document.body.append(dialog);

    dialog.showModal();

})();
