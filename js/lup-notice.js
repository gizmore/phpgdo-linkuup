/* Confirm the cookie note in place. Without JavaScript the link does the same with a reload. */
(() => {
    'use strict';
    const notice = document.getElementById('lup-notice');
    const ok = notice?.querySelector('.lup-notice-ok');
    if (!ok) return;
    ok.addEventListener('click', (event) => {
        event.preventDefault();
        const url = new URL(ok.href);
        url.searchParams.delete('_ref');
        fetch(url, {credentials: 'same-origin'}).then((response) => {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            notice.remove();
        }).catch(() => location.assign(ok.href));
    });
})();
