/* Safe Haven Spa Bida — interactive features
   IMPORTANT: Replace WHATSAPP_NUMBER with the spa's number in international format.
   Nigeria example: 2348012345678 (no +, spaces or leading zero).
*/
const WHATSAPP_NUMBER = "2340000000000"; // REPLACE with [CLIENT PHONE NUMBER]
const DEFAULT_WHATSAPP_TEXT = "Hello Safe Haven Spa Bida, I would like to make an enquiry.";

document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  const navItems = [...document.querySelectorAll(".nav-link")];
  const backTop = document.getElementById("backTop");

  // Mobile navigation
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  });
  navItems.forEach(link => link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }));

  // Scroll effects, back-to-top and active navigation
  const sections = [...document.querySelectorAll("main section[id]")];
  const onScroll = () => {
    backTop.classList.toggle("visible", window.scrollY > 500);
    let current = "home";
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 150) current = section.id;
    });
    navItems.forEach(link => {
      link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  backTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Reveal elements as they enter the viewport
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

  // FAQ accordion
  document.querySelectorAll(".faq-question").forEach(button => {
    button.addEventListener("click", () => {
      const item = button.closest(".faq-item");
      const wasOpen = item.classList.contains("open");
      document.querySelectorAll(".faq-item").forEach(other => {
        other.classList.remove("open");
        other.querySelector(".faq-question").setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  // Testimonials slider
  const reviews = [...document.querySelectorAll(".testimonial")];
  const dots = [...document.querySelectorAll(".dot")];
  let reviewIndex = 0;
  const showReview = index => {
    reviewIndex = (index + reviews.length) % reviews.length;
    reviews.forEach((review, i) => review.classList.toggle("active", i === reviewIndex));
    dots.forEach((dot, i) => dot.classList.toggle("active", i === reviewIndex));
  };
  document.getElementById("prevReview").addEventListener("click", () => showReview(reviewIndex - 1));
  document.getElementById("nextReview").addEventListener("click", () => showReview(reviewIndex + 1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => showReview(i)));

  // Gallery lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };
  document.querySelectorAll(".gallery-item").forEach(item => {
    item.addEventListener("click", () => {
      lightboxImage.src = item.dataset.full;
      lightboxImage.alt = item.querySelector("img").alt;
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    });
  });
  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", event => { if (event.key === "Escape") closeLightbox(); });

  // WhatsApp booking form — no server or database required
  const form = document.getElementById("bookingForm");
  const status = document.getElementById("formStatus");
  const dateInput = document.getElementById("date");
  const today = new Date();
  const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().split("T")[0];
  dateInput.min = localToday;

  const whatsappUrl = message =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  document.getElementById("whatsappFloat").href = whatsappUrl(DEFAULT_WHATSAPP_TEXT);

  form.addEventListener("submit", event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    if (!/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
      status.textContent = "The spa WhatsApp number has not been configured yet. Please update WHATSAPP_NUMBER in script.js.";
      return;
    }

    const data = new FormData(form);
    const message = [
      "Hello Safe Haven Spa Bida, I would like to request an appointment.",
      "",
      `Name: ${data.get("name")}`,
      `Phone: ${data.get("phone")}`,
      `Service: ${data.get("service")}`,
      `Preferred date: ${data.get("date")}`,
      `Preferred time: ${data.get("time")}`,
      `Additional message: ${data.get("message") || "None"}`,
      "",
      "Please let me know if this time is available. Thank you."
    ].join("\n");

    status.textContent = "Opening WhatsApp with your booking details…";
    window.open(whatsappUrl(message), "_blank", "noopener,noreferrer");
  });
});
