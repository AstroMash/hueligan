// GSAP title animation
document.addEventListener('DOMContentLoaded', function () {
    if (typeof gsap === 'undefined') {
        loadGSAP();
    } else if (typeof SplitText === 'undefined') {
        loadSplitText();
    } else {
        initializeSplitTextAnimation();
    }
});

function loadGSAP() {
    const gsapScript = document.createElement('script');
    gsapScript.src = 'https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js';
    document.head.appendChild(gsapScript);

    gsapScript.onload = function () {
        loadSplitText();
    };
}

function loadSplitText() {
    const splitTextScript = document.createElement('script');
    splitTextScript.src = 'https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js';
    document.head.appendChild(splitTextScript);

    splitTextScript.onload = function () {
        initializeSplitTextAnimation();
    };
}

function initializeSplitTextAnimation() {
    if (!document?.fonts?.ready) {
        // If fonts aren't ready, wait until they are and try again
        document.fonts.ready.then(() => {
            initializeSplitTextAnimation();
        });
        return;
    }

    const title = document.querySelector('.animated-title');

    if (!title) {
        // Title element not found; abort initialization quietly
        return;
    }

    const gsap = window.gsap;
    if (!gsap) {
        // GSAP library not found; abort initialization quietly
        return;
    }

    const SplitText = window.SplitText;
    if (!SplitText) {
        // SplitText plugin not found; abort initialization quietly
        return;
    }

    gsap.registerPlugin(SplitText);

    const splitText = SplitText.create('.animated-title', {
        type: 'words, chars',
        charsClass: 'char',
        wordsClass: 'word',
    });

    const chars = splitText.chars;

    // "Hueligan Playground" character breakdown
    const startChars = chars.slice(0, 2); // "Wh"
    const middleChars = chars.slice(2, 6); // "icke"
    const endChars = chars.slice(6); // "r Playground"

    startChars.forEach((char) => char.classList.add('char-group-start'));
    middleChars.forEach((char) => char.classList.add('char-group-middle'));
    endChars.forEach((char) => char.classList.add('char-group-end'));

    const originalPositions = {};
    let titleRect = title.getBoundingClientRect();
    let titleCenterX = titleRect.width / 2;

    chars.forEach((char, index) => {
        const rect = char.getBoundingClientRect();
        const titleOffset = rect.left - titleRect.left;
        originalPositions[index] = {
            x: titleOffset,
            centerOffset: titleOffset - titleCenterX,
        };
    });

    const startGroupWidth = startChars.reduce((width, char) => {
        return width + char.getBoundingClientRect().width;
    }, 0);

    const endGroupWidth = endChars.reduce((width, char) => {
        return width + char.getBoundingClientRect().width;
    }, 0);

    const combinedWidth = startGroupWidth + endGroupWidth;
    const targetStartX = (titleRect.width - combinedWidth) / 2;
    const targetEndX = targetStartX + startGroupWidth;

    const startCharTargets = [];
    const endCharTargets = [];

    let currentStartX = targetStartX;
    startChars.forEach((char, i) => {
        const charWidth = char.getBoundingClientRect().width;
        startCharTargets.push(currentStartX - originalPositions[i].x);
        currentStartX += charWidth;
    });

    let currentEndX = targetEndX;
    endChars.forEach((char, i) => {
        const charWidth = char.getBoundingClientRect().width;
        const charIndex = 6 + i;
        endCharTargets.push(currentEndX - originalPositions[charIndex].x);
        currentEndX += charWidth;
    });

    const mainTimeline = gsap.timeline({ paused: true });

    mainTimeline.to(middleChars, {
        opacity: 0,
        scaleX: 0,
        scaleY: 0.8,
        rotationY: 180,
        y: -20,
        transformOrigin: 'center',
        duration: 0.25,
        stagger: {
            amount: 0.2,
            from: 'center',
            ease: 'power2.out',
        },
        ease: 'back.in(2)',
    });

    mainTimeline.to(
        startChars,
        {
            x: (i) => startCharTargets[i],
            duration: 0.6,
            ease: 'power3.out',
        },
        '+=0.15'
    );

    mainTimeline.to(
        endChars,
        {
            x: (i) => endCharTargets[i],
            duration: 0.6,
            ease: 'power3.out',
        },
        '<'
    );

    setTimeout(() => {
        mainTimeline.play();
    }, 800);

    let isHovered = false;
    let isAnimationComplete = false;
    let hoverTimeout = null;
    let currentHoverTimeline = null;
    let currentLeaveTimeline = null;

    mainTimeline.eventCallback('onComplete', () => {
        isAnimationComplete = true;
    });

    title.addEventListener('mouseenter', function () {
        if (!isAnimationComplete) return;

        if (hoverTimeout) {
            clearTimeout(hoverTimeout);
            hoverTimeout = null;
        }

        if (currentLeaveTimeline) {
            currentLeaveTimeline.kill();
            currentLeaveTimeline = null;
        }

        hoverTimeout = setTimeout(() => {
            if (isHovered) return;

            isHovered = true;

            if (currentHoverTimeline) {
                currentHoverTimeline.kill();
            }

            currentHoverTimeline = gsap.timeline();

            currentHoverTimeline.to(startChars, {
                x: 0,
                duration: 0.35,
                ease: 'power3.out',
            });

            currentHoverTimeline.to(
                endChars,
                {
                    x: 0,
                    duration: 0.35,
                    ease: 'power3.out',
                },
                '<'
            );

            currentHoverTimeline.to(
                middleChars,
                {
                    opacity: 0.4,
                    scaleX: 1,
                    scaleY: 1,
                    rotationY: 0,
                    y: 0,
                    duration: 0.3,
                    stagger: {
                        amount: 0.12,
                        from: 'center',
                        ease: 'power2.out',
                    },
                    ease: 'back.out(1.4)',
                },
                '-=0.5'
            );
        }, 120);
    });

    title.addEventListener('mouseleave', function () {
        if (hoverTimeout) {
            clearTimeout(hoverTimeout);
            hoverTimeout = null;
        }

        if (currentHoverTimeline) {
            currentHoverTimeline.kill();
            currentHoverTimeline = null;
        }

        isHovered = false;

        if (currentLeaveTimeline) {
            currentLeaveTimeline.kill();
        }

        currentLeaveTimeline = gsap.timeline();

        currentLeaveTimeline.to(middleChars, {
            opacity: 0,
            scaleX: 0,
            scaleY: 0.8,
            rotationY: 180,
            y: -15,
            duration: 0.22,
            stagger: {
                amount: 0.15,
                from: 'center',
                ease: 'power2.out',
            },
            ease: 'back.in(1.5)',
        });

        currentLeaveTimeline.to(
            startChars,
            {
                x: (i) => startCharTargets[i],
                duration: 0.5,
                ease: 'power3.out',
            },
            '+=0.1'
        );

        currentLeaveTimeline.to(
            endChars,
            {
                x: (i) => endCharTargets[i],
                duration: 0.5,
                ease: 'power3.out',
            },
            '<'
        );

        currentLeaveTimeline.eventCallback('onComplete', () => {
            currentLeaveTimeline = null;
        });
    });

    function resetAnimation() {
        if (currentHoverTimeline) {
            currentHoverTimeline.kill();
            currentHoverTimeline = null;
        }
        if (currentLeaveTimeline) {
            currentLeaveTimeline.kill();
            currentLeaveTimeline = null;
        }
        if (hoverTimeout) {
            clearTimeout(hoverTimeout);
            hoverTimeout = null;
        }

        isHovered = false;

        if (isAnimationComplete) {
            gsap.set(middleChars, {
                opacity: 0,
                scaleX: 0,
                scaleY: 0.8,
                rotationY: 180,
                y: -20,
            });
            gsap.set(startChars, { x: (i) => startCharTargets[i] });
            gsap.set(endChars, { x: (i) => endCharTargets[i] });
        }
    }

    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            resetAnimation();

            titleRect = title.getBoundingClientRect();
            titleCenterX = titleRect.width / 2;

            chars.forEach((char, index) => {
                const rect = char.getBoundingClientRect();
                const titleOffset = rect.left - titleRect.left;
                originalPositions[index] = {
                    x: titleOffset,
                    centerOffset: titleOffset - titleCenterX,
                };
            });
        }, 100);
    });

    window.addEventListener('blur', resetAnimation);

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            resetAnimation();
        }
    });
}
