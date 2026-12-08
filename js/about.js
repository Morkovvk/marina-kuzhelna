// ===== КНОПКА ЗВУКУ =====
// Відео стартує беззвучно (інакше браузери не дають автозапуск),
// звук вмикається тільки після натискання.
// У кнопці два тексти (з перекладами в lang/*.json) — показуємо один з них.
document.querySelectorAll("[data-sound]").forEach((btn) => {
  const video = document.getElementById(btn.dataset.sound);
  const [labelOn, labelOff] = btn.querySelectorAll(".sound-btn__label");

  btn.addEventListener("click", () => {
    video.muted = !video.muted;
    if (!video.muted) video.play();

    btn.setAttribute("aria-pressed", !video.muted);
    labelOn.hidden = !video.muted;
    labelOff.hidden = video.muted;
  });
});

// ===== ПЕРЕГЛЯД ФОТО =====
// Клік по фото в сітці — відкрити на весь екран, далі гортати
// стрілками, клавіатурою (← →) або свайпом.
const lightbox = document.querySelector(".lightbox");

if (lightbox) {
  const items = [...document.querySelectorAll(".bento figure")];
  const bigImg = lightbox.querySelector(".lightbox__img");
  const caption = lightbox.querySelector(".lightbox__caption");
  const counter = lightbox.querySelector(".lightbox__counter");
  let current = 0;

  // показати фото з номером index (по колу: після останнього — перше)
  function fill(index) {
    current = (index + items.length) % items.length;
    const img = items[current].querySelector("img");
    bigImg.src = img.src;
    bigImg.alt = img.alt;
    caption.textContent = items[current].querySelector("figcaption").textContent;
    counter.textContent = `${current + 1} / ${items.length}`;
  }

  // те саме, але з коротким зникненням (клас is-switching у about.css)
  function goTo(index) {
    bigImg.classList.add("is-switching");
    setTimeout(() => {
      fill(index);
      bigImg.classList.remove("is-switching");
    }, 200);
  }

  function open(index) {
    fill(index);
    lightbox.showModal();
    document.documentElement.classList.add("no-scroll");
  }

  items.forEach((figure, index) => {
    // щоб фото можна було відкрити і з клавіатури (Tab, потім Enter)
    figure.tabIndex = 0;
    figure.setAttribute("role", "button");
    figure.addEventListener("click", () => open(index));
    figure.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open(index);
      }
    });
  });

  lightbox
    .querySelector(".lightbox__arrow--prev")
    .addEventListener("click", () => goTo(current - 1));
  lightbox
    .querySelector(".lightbox__arrow--next")
    .addEventListener("click", () => goTo(current + 1));
  lightbox
    .querySelector(".lightbox__close")
    .addEventListener("click", () => lightbox.close());

  // клік повз фото — закрити
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) lightbox.close();
  });

  lightbox.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") goTo(current - 1);
    if (e.key === "ArrowRight") goTo(current + 1);
  });

  // Esc закриває <dialog> сам; тут повертаємо прокрутку сторінці
  lightbox.addEventListener("close", () => {
    document.documentElement.classList.remove("no-scroll");
  });

  // свайп на телефоні
  let touchStartX = 0;
  lightbox.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.touches[0].clientX;
    },
    { passive: true },
  );
  lightbox.addEventListener("touchend", (e) => {
    const distance = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(distance) < 50) return;
    goTo(distance < 0 ? current + 1 : current - 1);
  });
}
