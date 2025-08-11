// GSAP is now open source! Load from the official CDN
document.addEventListener('DOMContentLoaded', function () {
    // Load GSAP and SplitText if not already loaded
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
    gsapScript.src =
        'https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js';
    document.head.appendChild(gsapScript);

    gsapScript.onload = function () {
        loadSplitText();
    };
}

function loadSplitText() {
    const splitTextScript = document.createElement('script');
    splitTextScript.src =
        'https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/SplitText.min.js';
    document.head.appendChild(splitTextScript);

    splitTextScript.onload = function () {
        initializeSplitTextAnimation();
    };
}

function initializeSplitTextAnimation() {
    const title = document.querySelector('.animated-title');

    if (!title) {
        console.error('Title element not found');
        return;
    }

    // Register SplitText plugin
    gsap.registerPlugin(SplitText);

    // Split the text into words and characters for better control
    const splitText = SplitText.create('.animated-title', {
        type: 'words, chars',
        charsClass: 'char',
        wordsClass: 'word',
    });

    const chars = splitText.chars;
    const words = splitText.words;

    // "Wheel Picker" character breakdown:
    // W(0) h(1) e(2) e(3) l(4) [space](5) P(6) i(7) c(8) k(9) e(10) r(11)
    const startChars = chars.slice(0, 2); // "Wh" (indices 0,1)
    const middleChars = chars.slice(2, 6); // "eel " (indices 2,3,4,5) - excluding space visually but including for spacing
    const endChars = chars.slice(6); // "Picker" (indices 6,7,8,9,10,11)

    // Add classes for styling
    startChars.forEach((char) => char.classList.add('char-group-start'));
    middleChars.forEach((char) => char.classList.add('char-group-middle'));
    endChars.forEach((char) => char.classList.add('char-group-end'));

    // Calculate positions dynamically
    let originalPositions = {};
    let titleRect = title.getBoundingClientRect();
    let titleCenterX = titleRect.width / 2;

    // Store original positions of all characters
    chars.forEach((char, index) => {
        let rect = char.getBoundingClientRect();
        let titleOffset = rect.left - titleRect.left;
        originalPositions[index] = {
            x: titleOffset,
            centerOffset: titleOffset - titleCenterX,
        };
    });

    // Calculate natural spacing and positions for each character
    const charWidths = chars.map((char) => char.getBoundingClientRect().width);
    const charPositions = chars.map((char) => {
        const rect = char.getBoundingClientRect();
        return rect.left - titleRect.left;
    });

    // Calculate total width of start and end groups
    let startGroupWidth = startChars.reduce((width, char) => {
        return width + char.getBoundingClientRect().width;
    }, 0);

    let endGroupWidth = endChars.reduce((width, char) => {
        return width + char.getBoundingClientRect().width;
    }, 0);

    // Calculate target positions for "Whicker" state (combined word)
    let combinedWidth = startGroupWidth + endGroupWidth;
    let targetStartX = (titleRect.width - combinedWidth) / 2;
    let targetEndX = targetStartX + startGroupWidth;

    // Calculate individual character target positions within groups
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
        const charIndex = 6 + i; // endChars start at index 6
        endCharTargets.push(currentEndX - originalPositions[charIndex].x);
        currentEndX += charWidth;
    });

    // Create the main animation timeline
    const mainTimeline = gsap.timeline({ paused: true });

    // Phase 1: Animate out middle characters with fun staggered exit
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

    // Phase 2: Move start and end characters to center (with proper delay)
    mainTimeline.to(
        startChars,
        {
            x: (i) => startCharTargets[i],
            duration: 0.6,
            ease: 'power3.out',
        },
        '+=0.15' // Wait for middle chars to mostly exit
    );

    mainTimeline.to(
        endChars,
        {
            x: (i) => endCharTargets[i],
            duration: 0.6,
            ease: 'power3.out',
        },
        '<' // Start at the same time as startChars
    );

    // Start the animation after a delay
    setTimeout(() => {
        mainTimeline.play();
    }, 800);

    // Hover interaction variables
    let isHovered = false;
    let isAnimationComplete = false;
    let hoverTimeout = null;
    let currentHoverTimeline = null;
    let currentLeaveTimeline = null;

    // Track when main animation completes
    mainTimeline.eventCallback('onComplete', () => {
        isAnimationComplete = true;
    });

    // Mouse enter event - reveal original text like sliding doors
    title.addEventListener('mouseenter', function () {
        if (!isAnimationComplete) return;

        // Clear any existing hover timeout
        if (hoverTimeout) {
            clearTimeout(hoverTimeout);
            hoverTimeout = null;
        }

        // Cancel any current leave animation
        if (currentLeaveTimeline) {
            currentLeaveTimeline.kill();
            currentLeaveTimeline = null;
        }

        // Add hover intent delay to prevent accidental triggers
        hoverTimeout = setTimeout(() => {
            if (isHovered) return; // Already hovering

            isHovered = true;

            // Cancel any existing hover animation
            if (currentHoverTimeline) {
                currentHoverTimeline.kill();
            }

            // Create hover timeline - separate the characters like sliding doors
            currentHoverTimeline = gsap.timeline();

            // Move start characters back to original positions
            currentHoverTimeline.to(startChars, {
                x: 0,
                duration: 0.35,
                ease: 'power3.out',
            });

            // Move end characters back to original positions
            currentHoverTimeline.to(
                endChars,
                {
                    x: 0,
                    duration: 0.35,
                    ease: 'power3.out',
                },
                '<'
            ); // Simultaneous with start chars

            // Reveal middle characters with de-emphasis and improved timing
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
                '-=0.5' // Reduced delay for better flow
            );
        }, 120); // 120ms hover intent delay for better responsiveness
    });

    // Mouse leave event - return to "Whicker" state
    title.addEventListener('mouseleave', function () {
        // Clear any pending hover timeout immediately
        if (hoverTimeout) {
            clearTimeout(hoverTimeout);
            hoverTimeout = null;
        }

        // Cancel any current hover animation
        if (currentHoverTimeline) {
            currentHoverTimeline.kill();
            currentHoverTimeline = null;
        }

        // Reset hover state
        isHovered = false;

        // Cancel any existing leave animation
        if (currentLeaveTimeline) {
            currentLeaveTimeline.kill();
        }

        // Create new leave timeline
        currentLeaveTimeline = gsap.timeline();

        // Hide middle characters first with improved timing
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

        // Move characters back to center positions (with proper delay)
        currentLeaveTimeline.to(
            startChars,
            {
                x: (i) => startCharTargets[i],
                duration: 0.5,
                ease: 'power3.out',
            },
            '+=0.1' // Wait for middle chars to mostly exit
        );

        currentLeaveTimeline.to(
            endChars,
            {
                x: (i) => endCharTargets[i],
                duration: 0.5,
                ease: 'power3.out',
            },
            '<' // Start at the same time as startChars
        );

        // Clear the leave timeline when complete
        currentLeaveTimeline.eventCallback('onComplete', () => {
            currentLeaveTimeline = null;
        });
    });

    // Add cleanup function for better animation management
    function resetAnimation() {
        // Kill all active timelines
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

        // Reset states
        isHovered = false;

        // Immediately return to collapsed state if animation is complete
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

    // Handle window resize to recalculate positions
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            // Reset animations before recalculating
            resetAnimation();

            // Recalculate positions on resize
            titleRect = title.getBoundingClientRect();
            titleCenterX = titleRect.width / 2;

            chars.forEach((char, index) => {
                let rect = char.getBoundingClientRect();
                let titleOffset = rect.left - titleRect.left;
                originalPositions[index] = {
                    x: titleOffset,
                    centerOffset: titleOffset - titleCenterX,
                };
            });
        }, 100);
    });

    // Additional event handlers for better UX
    // Reset animation on focus loss (e.g., when user tabs away)
    window.addEventListener('blur', resetAnimation);

    // Reset animation if page becomes hidden
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            resetAnimation();
        }
    });
}
