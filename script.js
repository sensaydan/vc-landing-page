const navToggle = document.querySelector('.nav-toggle');
const siteNav = document.querySelector('.site-nav');
const form = document.getElementById('contact-form');
const formMessage = document.getElementById('form-message');
const year = document.getElementById('year');
const revealItems = document.querySelectorAll('.reveal');

if (year) {
  year.textContent = new Date().getFullYear();
}

if (navToggle && siteNav) {
  navToggle.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
  });

  siteNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    });
  });
}

if (form && formMessage) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !email || !message) {
      setFormMessage('Please complete all fields.', '#ff8f8f');
      return;
    }

    if (!emailValid) {
      setFormMessage('Please enter a valid email address.', '#ff8f8f');
      return;
    }

    setFormMessage('Sending...', '#d6b36f');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, message })
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        setFormMessage(result.error || 'Something went wrong. Please email dan@sensay.io directly.', '#ff8f8f');
        return;
      }

      setFormMessage('Sent. Dan should receive it in his inbox shortly.', '#73e0d1');
      form.reset();
    } catch (error) {
      setFormMessage('Network error. Please email dan@sensay.io directly.', '#ff8f8f');
    }
  });
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('visible'));
}

function setFormMessage(message, color) {
  formMessage.textContent = message;
  formMessage.style.color = color;
}
