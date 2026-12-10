import { NEWSLETTER_STORAGE_KEY } from '../data/products.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Mount the top dispatch announcement ticker with prev/next cycling.
 */
export function mountAnnouncementBar({ textEl, prevBtn, nextBtn, messages = [] }) {
  if (!textEl || !messages.length) return { destroy: () => {} };
  let index = 0;

  const render = () => {
    textEl.textContent = messages[index];
  };

  const step = (delta) => {
    index = (index + delta + messages.length) % messages.length;
    render();
  };

  const onPrev = () => step(-1);
  const onNext = () => step(1);
  prevBtn?.addEventListener('click', onPrev);
  nextBtn?.addEventListener('click', onNext);

  render();
  const timerId = window.setInterval(() => step(1), 6000);

  return {
    destroy: () => {
      window.clearInterval(timerId);
      prevBtn?.removeEventListener('click', onPrev);
      nextBtn?.removeEventListener('click', onNext);
    },
  };
}

/**
 * Mount the 3-slide RAWSTATE archive manifesto carousel.
 */
export function mountManifestoCarousel({
  imgEl,
  codeEl,
  titleEl,
  captionEl,
  dotsEl,
  prevBtn,
  nextBtn,
  slides = [],
}) {
  if (!slides.length) return { destroy: () => {} };
  let index = 0;

  const render = () => {
    const slide = slides[index];
    if (imgEl) {
      imgEl.src = slide.image;
      imgEl.alt = slide.alt;
    }
    if (codeEl) codeEl.textContent = slide.code;
    if (titleEl) titleEl.textContent = slide.title;
    if (captionEl) captionEl.textContent = slide.caption;
    if (dotsEl) {
      dotsEl.replaceChildren();
      slides.forEach((item, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = `carousel-dot${idx === index ? ' is-active' : ''}`;
        dot.setAttribute('aria-label', `Show slide ${idx + 1}: ${item.title}`);
        dot.addEventListener('click', () => {
          index = idx;
          render();
        });
        dotsEl.appendChild(dot);
      });
    }
  };

  const onPrev = () => {
    index = (index - 1 + slides.length) % slides.length;
    render();
  };
  const onNext = () => {
    index = (index + 1) % slides.length;
    render();
  };

  prevBtn?.addEventListener('click', onPrev);
  nextBtn?.addEventListener('click', onNext);
  render();

  return {
    destroy: () => {
      prevBtn?.removeEventListener('click', onPrev);
      nextBtn?.removeEventListener('click', onNext);
    },
  };
}

/**
 * Mount the footer newsletter registration form with email validation.
 */
export function mountNewsletterForm({ form, input, feedback }) {
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = (input?.value ?? '').trim();
    if (!EMAIL_PATTERN.test(email)) {
      if (feedback) feedback.textContent = 'ENTER A VALID EMAIL FOR DROP 05 DISPATCH';
      return;
    }

    try {
      window.localStorage?.setItem(NEWSLETTER_STORAGE_KEY, email);
    } catch {
      // Ignore storage access errors.
    }

    if (input) input.value = '';
    if (feedback) feedback.textContent = `SUBSCRIBED // ${email.toUpperCase()} REGISTERED`;
  });
}
