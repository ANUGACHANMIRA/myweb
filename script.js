// ============================================================
// BACKEND CONFIGURATION (For GitHub Pages)
// 1. Go to https://web3forms.com/ and enter your email.
// 2. Copy the Access Key they email you and paste it below.
// 3. Every heart rating + WhatsApp number will be sent to you!
// ============================================================
const WEB3FORMS_ACCESS_KEY = "919b425f-6b91-4211-9aca-0a2b0e165810";

const RATING_LABELS = {
  1: "Just curious 🙂",
  2: "Pretty nice!",
  3: "Really like it ✨",
  4: "Super sweet! 🥰",
  5: "10/10! 💕"
};

document.addEventListener("DOMContentLoaded", () => {
  // 1. Scroll progress bar
  const scrollProgress = document.getElementById("scrollProgress");
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = `${progress}%`;
  }, { passive: true });

  // 2. Smooth scroll reveal
  const reveals = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  reveals.forEach((el) => observer.observe(el));

  // 3. Modal & 5-Heart Rating Logic
  const modal = document.getElementById("feedbackModal");
  const openRatingBtn = document.getElementById("openRatingBtn");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const doneModalBtn = document.getElementById("doneModalBtn");

  const stepRating = document.getElementById("stepRating");
  const stepWhatsapp = document.getElementById("stepWhatsapp");
  const stepThanks = document.getElementById("stepThanks");

  const heartBtns = document.querySelectorAll(".heart-btn");
  const ratingLabel = document.getElementById("ratingLabel");
  const feedbackNote = document.getElementById("feedbackNote");
  const nextToWhatsappBtn = document.getElementById("nextToWhatsappBtn");

  const whatsappInput = document.getElementById("whatsappInput");
  const skipSubmitBtn = document.getElementById("skipSubmitBtn");
  const finalSubmitBtn = document.getElementById("finalSubmitBtn");

  let selectedRating = 0;

  function openModal() {
    stepRating.classList.remove("hidden");
    stepWhatsapp.classList.add("hidden");
    stepThanks.classList.add("hidden");
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  openRatingBtn.addEventListener("click", openModal);
  closeModalBtn.addEventListener("click", closeModal);
  doneModalBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  heartBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedRating = Number(btn.dataset.value);
      heartBtns.forEach((b) => {
        b.classList.toggle("active", Number(b.dataset.value) <= selectedRating);
      });
      ratingLabel.textContent = RATING_LABELS[selectedRating] || "";
      nextToWhatsappBtn.disabled = false;
    });
  });

  nextToWhatsappBtn.addEventListener("click", () => {
    stepRating.classList.add("hidden");
    stepWhatsapp.classList.remove("hidden");
  });

  async function submitFeedback(includeWhatsapp) {
    const whatsapp = includeWhatsapp ? whatsappInput.value.trim() : "";
    const note = feedbackNote.value.trim();

    const payload = {
      rating: `${selectedRating} / 5 Hearts`,
      note: note || "(No message)",
      whatsapp: whatsapp || "(Not shared)",
      submittedAt: new Date().toISOString()
    };

    // Save locally as backup
    const saved = JSON.parse(localStorage.getItem("anuga_feedback") || "[]");
    saved.push(payload);
    localStorage.setItem("anuga_feedback", JSON.stringify(saved));

    // Send to Web3Forms backend if configured
    if (WEB3FORMS_ACCESS_KEY && WEB3FORMS_ACCESS_KEY !== "YOUR_WEB3FORMS_ACCESS_KEY") {
      try {
        finalSubmitBtn.disabled = true;
        skipSubmitBtn.disabled = true;
        await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            subject: `New Crush Feedback: ${selectedRating}/5 Hearts!`,
            from_name: "Anuga Intro Website",
            rating: payload.rating,
            message: payload.note,
            whatsapp_number: payload.whatsapp
          })
        });
      } catch (err) {
        console.error("Submission error:", err);
      } finally {
        finalSubmitBtn.disabled = false;
        skipSubmitBtn.disabled = false;
      }
    }

    stepWhatsapp.classList.add("hidden");
    stepThanks.classList.remove("hidden");
  }

  skipSubmitBtn.addEventListener("click", () => submitFeedback(false));
  finalSubmitBtn.addEventListener("click", () => submitFeedback(true));
});
