document.addEventListener('DOMContentLoaded', () => {
    // FAQ Accordion
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const isActive = item.classList.contains('active');
            
            // Close all other items
            document.querySelectorAll('.accordion-item').forEach(otherItem => {
                otherItem.classList.remove('active');
            });
            
            // Toggle current item
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });

    // Testimonials Carousel Improved (3D Mode)
    const carousel = document.getElementById('testimonials-carousel');
    if (carousel) {
        const track = carousel.querySelector('.carousel-track');
        const slides = Array.from(track.children);
        const nextButton = carousel.querySelector('.nav-btn.next');
        const prevButton = carousel.querySelector('.nav-btn.prev');
        const indicators = Array.from(carousel.querySelectorAll('.indicator'));
        const container = carousel.querySelector('.carousel-track-container');
        
        let currentSlideIndex = 0;
        let slideInterval;
        const intervalTime = 6000;
        
        // Swipe variables (Only for Touch)
        let isDragging = false;
        let startPos = 0;
        let currentTranslate = 0;
        let prevTranslate = 0;

        // Detection
        const isTouchDevice = () => {
            return (('ontouchstart' in window) ||
               (navigator.maxTouchPoints > 0) ||
               (navigator.msMaxTouchPoints > 0));
        };
        console.log(`[Carousel Debug] Touch device detected: ${isTouchDevice()}`);

        const updateCarousel = (index) => {
            // Normalize index
            if (index >= slides.length) index = 0;
            if (index < 0) index = slides.length - 1;
            
            currentSlideIndex = index;
            
            // Apply 3D Classes
            slides.forEach((slide, i) => {
                slide.classList.remove('active', 'prev-slide', 'next-slide');
                slide.setAttribute('aria-hidden', 'true');
                
                if (i === currentSlideIndex) {
                    slide.classList.add('active');
                    slide.setAttribute('aria-hidden', 'false');
                } else if (i === (currentSlideIndex - 1 + slides.length) % slides.length) {
                    slide.classList.add('prev-slide');
                } else if (i === (currentSlideIndex + 1) % slides.length) {
                    slide.classList.add('next-slide');
                }
            });

            // Update indicators
            indicators.forEach((indicator, i) => {
                indicator.classList.toggle('active', i === currentSlideIndex);
            });
        };

        const nextSlide = () => updateCarousel(currentSlideIndex + 1);
        const prevSlide = () => updateCarousel(currentSlideIndex - 1);

        // Swipe Logic (Strictly Touch Only)
        const touchStart = (event) => {
            if (event.type.includes('mouse')) return; // Bloqueia mouse swipe
            isDragging = true;
            startPos = event.touches[0].clientX;
            clearInterval(slideInterval);
        };

        const touchMove = (event) => {
            if (!isDragging || event.type.includes('mouse')) return;
            const currentPosition = event.touches[0].clientX;
            currentTranslate = currentPosition - startPos;
        };

        const touchEnd = (event) => {
            if (event.type.includes('mouse')) return;
            isDragging = false;
            if (currentTranslate < -50) nextSlide();
            else if (currentTranslate > 50) prevSlide();
            currentTranslate = 0;
            startInterval();
        };

        // Event Listeners
        nextButton.addEventListener('click', () => {
            nextSlide();
            resetInterval();
        });

        prevButton.addEventListener('click', () => {
            prevSlide();
            resetInterval();
        });

        indicators.forEach((indicator, index) => {
            indicator.addEventListener('click', () => {
                updateCarousel(index);
                resetInterval();
            });
        });

        // Touch events only
        container.addEventListener('touchstart', touchStart, { passive: true });
        container.addEventListener('touchmove', touchMove, { passive: true });
        container.addEventListener('touchend', touchEnd);

        // Keyboard Navigation
        window.addEventListener('keydown', (e) => {
            // Only if carousel is in viewport (simplified check)
            const rect = carousel.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                if (e.key === 'ArrowLeft') prevSlide();
                if (e.key === 'ArrowRight') nextSlide();
            }
        });

        const startInterval = () => {
            clearInterval(slideInterval);
            slideInterval = setInterval(nextSlide, intervalTime);
        };

        const resetInterval = () => {
            clearInterval(slideInterval);
            startInterval();
        };

        // Pause on Hover (Desktop)
        carousel.addEventListener('mouseenter', () => clearInterval(slideInterval));
        carousel.addEventListener('mouseleave', startInterval);

        updateCarousel(0);
        startInterval();
    }

    // Reveal animations on scroll
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('section, .protocol-item, .benefit-card, .module-card');
    animatedElements.forEach(el => {
        el.classList.add('reveal-on-scroll');
        observer.observe(el);
    });
});
