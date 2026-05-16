document.documentElement.classList.add("js");

const header = document.querySelector("[data-header]");
const navToggle = document.querySelector("[data-nav-toggle]");
const nav = document.querySelector("[data-nav]");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 18);
};

setHeaderState();
window.addEventListener("scroll", setHeaderState, { passive: true });

navToggle.addEventListener("click", () => {
  const isOpen = header.classList.toggle("is-open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

nav.addEventListener("click", (event) => {
  if (event.target instanceof HTMLAnchorElement) {
    header.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  }
});

const revealTargets = [
  ".intro > *",
  ".image-strip img",
  ".section-heading",
  ".service-card",
  ".split > *",
  ".steps li",
  ".studio > *",
  ".price-card",
  ".beach-packages",
  ".notes p",
  "blockquote",
  ".contact > *",
  ".contact-list a",
].flatMap((selector) => [...document.querySelectorAll(selector)]);

revealTargets.forEach((element, index) => {
  element.classList.add("reveal");
  element.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 70}ms`);

  if (element.matches("img, .service-card, .studio")) {
    element.classList.add("reveal-img");
  }
});

if (reduceMotion) {
  revealTargets.forEach((element) => element.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16, rootMargin: "0px 0px -8% 0px" },
  );

  revealTargets.forEach((element) => observer.observe(element));
}

const hero = document.querySelector(".hero");
const lens = document.querySelector(".hero-lens");

if (hero && lens && !reduceMotion) {
  const current = { x: 35, y: 47 };
  const target = { x: 35, y: 47 };

  hero.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    target.x = ((event.clientX - rect.left) / rect.width) * 100;
    target.y = ((event.clientY - rect.top) / rect.height) * 100;
  });

  hero.addEventListener("pointerleave", () => {
    target.x = 35;
    target.y = 47;
  });

  const moveLens = () => {
    current.x += (target.x - current.x) * 0.08;
    current.y += (target.y - current.y) * 0.08;
    lens.style.setProperty("--lens-x", `${current.x}%`);
    lens.style.setProperty("--lens-y", `${current.y}%`);
    requestAnimationFrame(moveLens);
  };

  moveLens();
}

const parallaxItems = [...document.querySelectorAll(".hero-visual img, .image-strip img, .studio img")];
let parallaxFrame = 0;

const updateParallax = () => {
  parallaxFrame = 0;

  if (reduceMotion) {
    return;
  }

  const viewportCenter = window.innerHeight / 2;
  parallaxItems.forEach((item) => {
    const rect = item.getBoundingClientRect();
    const itemCenter = rect.top + rect.height / 2;
    const distance = (viewportCenter - itemCenter) / window.innerHeight;
    const shift = Math.max(-18, Math.min(18, distance * 28));
    item.style.setProperty("--parallax-y", `${shift}px`);
  });
};

const requestParallax = () => {
  if (!parallaxFrame) {
    parallaxFrame = requestAnimationFrame(updateParallax);
  }
};

updateParallax();
window.addEventListener("scroll", requestParallax, { passive: true });
window.addEventListener("resize", requestParallax);
