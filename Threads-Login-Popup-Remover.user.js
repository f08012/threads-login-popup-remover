// ==UserScript==
// @name         Threads Login Popup Remover
// @namespace    https://github.com/f08012/threads-login-popup-remover
// @version      4.3.3
// @description  未登入時閱讀 Threads 分享的公開貼文與留言：移除強制登入彈窗與阻擋操作的遮罩，恢復捲動與點擊
// @author       Baituu
// @license      MIT
// @homepageURL  https://github.com/f08012/threads-login-popup-remover
// @supportURL   https://github.com/f08012/threads-login-popup-remover/issues
// @downloadURL  https://github.com/f08012/threads-login-popup-remover/raw/main/Threads-Login-Popup-Remover.user.js
// @updateURL    https://github.com/f08012/threads-login-popup-remover/raw/main/Threads-Login-Popup-Remover.user.js
// @match        https://*.threads.com/*
// @match        https://*.threads.net/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
    'use strict';
    let wallDetected = false;
    let scheduled = false;

    const loginPattern =
        /透過\s*Threads\s*暢所欲言|加入\s*Threads|Join Threads|Log in|登入\s*Threads/i;

    function setStyle(el, name, value) {
        if (!el) return;

        if (
            el.style.getPropertyValue(name) !== value ||
            el.style.getPropertyPriority(name) !== 'important'
        ) {
            el.style.setProperty(name, value, 'important');
        }
    }

    function isFullscreen(el) {
        const r = el.getBoundingClientRect();

        return (
            r.width >= window.innerWidth * 0.90 &&
            r.height >= window.innerHeight * 0.90
        );
    }

    function disableOverlay(el) {
        setStyle(el, 'pointer-events', 'none');
        setStyle(el, 'visibility', 'hidden');
        setStyle(el, 'display', 'none');
    }

    // 移除登入視窗及其外層容器
    function removeLoginWall() {
        const scrollview = document.getElementById('scrollview');

        document.querySelectorAll(
            '[role="dialog"], [aria-modal="true"]'
        ).forEach(dialog => {

            if (!loginPattern.test(dialog.textContent || '')) {
                return;
            }

            if (!wallDetected) {
                wallDetected = true;
                document.activeElement?.blur();
                console.log('[Threads Fix] Login wall detected');
            }

            let target = dialog;
            let parent = dialog.parentElement;

            // 向上尋找登入牆的獨立外層容器
            while (
                parent &&
                parent !== document.body &&
                parent !== document.documentElement
            ) {
                if (scrollview && parent.contains(scrollview)) {
                    break;
                }

                if (
                    parent.querySelector(
                        'main, [role="main"], #scrollview'
                    )
                ) {
                    break;
                }

                if (isFullscreen(parent)) {
                    target = parent;
                }

                parent = parent.parentElement;
            }

            disableOverlay(target);
        });
    }

    // 移除仍然攔截滑鼠的全螢幕遮罩
    function removeRemainingOverlays() {
        const scrollview = document.getElementById('scrollview');

        if (!scrollview) return;

        const points = [
            [window.innerWidth * 0.5, window.innerHeight * 0.5],
            [window.innerWidth * 0.25, window.innerHeight * 0.5],
            [window.innerWidth * 0.75, window.innerHeight * 0.5]
        ];

        points.forEach(([x, y]) => {
            let el = document.elementFromPoint(x, y);
            let candidate = null;

            while (
                el &&
                el !== document.body &&
                el !== document.documentElement
            ) {
                if (
                    el.contains(scrollview) ||
                    scrollview.contains(el)
                ) {
                    break;
                }

                const css = getComputedStyle(el);

                if (
                    isFullscreen(el) &&
                    css.pointerEvents !== 'none' &&
                    ['fixed', 'absolute', 'relative']
                        .includes(css.position) &&
                    !el.querySelector('main, [role="main"], #scrollview') &&
                    (
                        loginPattern.test(el.textContent || '') ||
                        (
                            el.textContent.trim() === '' &&
                            Number(css.zIndex) > 0
                        )
                    )
                ) {
                    candidate = el;
                }

                el = el.parentElement;
            }

            if (candidate) {
                disableOverlay(candidate);
                console.log('[Threads Fix] Overlay removed', candidate);
            }
        });
    }

    // 恢復原生捲動
    function restoreScrolling() {
        const html = document.documentElement;
        const body = document.body;
        const scrollview = document.getElementById('scrollview');

        setStyle(html, 'pointer-events', 'auto');
        setStyle(body, 'pointer-events', 'auto');

        setStyle(html, 'touch-action', 'auto');
        setStyle(body, 'touch-action', 'auto');

        if (scrollview) {
            setStyle(scrollview, 'overflow-y', 'auto');
            setStyle(scrollview, 'scrollbar-width', 'auto');
            setStyle(scrollview, 'pointer-events', 'auto');
            setStyle(scrollview, 'touch-action', 'auto');

            let el = scrollview;

            while (el) {
                if (el.hasAttribute('inert')) {
                    el.removeAttribute('inert');
                }

                if (el.getAttribute('aria-hidden') === 'true') {
                    el.removeAttribute('aria-hidden');
                }

                el = el.parentElement;
            }

            if (scrollview.scrollHeight > scrollview.clientHeight) {
                setStyle(html, 'overflow-y', 'hidden');
                setStyle(body, 'overflow-y', 'hidden');
            } else {
                setStyle(html, 'overflow-y', 'auto');
                setStyle(body, 'overflow-y', 'visible');
            }

        } else {
            setStyle(html, 'overflow-y', 'auto');
            setStyle(body, 'overflow-y', 'visible');
        }
    }

    // 恢復右側捲動條
    function restoreScrollbar() {
        if (document.getElementById('threads-fix-scrollbar')) {
            return;
        }

        const style = document.createElement('style');

        style.id = 'threads-fix-scrollbar';

        style.textContent = `
            #scrollview {
                scrollbar-width: auto !important;
            }

            #scrollview::-webkit-scrollbar,
            html::-webkit-scrollbar {
                display: block !important;
                width: 10px !important;
            }

            #scrollview::-webkit-scrollbar-thumb,
            html::-webkit-scrollbar-thumb {
                background: rgba(128,128,128,.65) !important;
                border-radius: 8px !important;
            }

            #scrollview::-webkit-scrollbar-track,
            html::-webkit-scrollbar-track {
                background: transparent !important;
            }
        `;

        document.head.appendChild(style);
    }

    function update() {
        if (!document.body) return;

        removeLoginWall();

        if (!wallDetected) return;

        removeRemainingOverlays();
        restoreScrolling();
        restoreScrollbar();
    }

    function scheduleUpdate() {
        if (scheduled) return;

        scheduled = true;

        requestAnimationFrame(() => {
            scheduled = false;
            update();
        });
    }

    function init() {
        const observer = new MutationObserver(scheduleUpdate);

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: [
                'style',
                'class',
                'inert',
                'aria-hidden',
                'aria-modal'
            ]
        });

        window.addEventListener('resize', scheduleUpdate);

        update();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
