const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

requestAnimationFrame(() => document.body.classList.add("loaded"));

const nav = document.getElementById("nav");
const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 12);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
menuBtn.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
});
navLinks.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
    })
);

const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const siblings = [...entry.target.parentElement.children].filter((el) => el.classList.contains("reveal"));
            entry.target.style.transitionDelay = `${Math.max(0, siblings.indexOf(entry.target)) * 90}ms`;
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
        });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
);
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

document.querySelectorAll(".count").forEach((el) => {
    const target = Number(el.dataset.count);
    if (reduceMotion) {
        el.textContent = target;
        return;
    }
    const start = performance.now() + 500;
    const duration = 1200;
    const tick = (now) => {
        const progress = Math.min(1, Math.max(0, (now - start) / duration));
        el.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));
        if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
});

const sections = document.querySelectorAll("main section[id]");
const linkFor = (id) => navLinks.querySelector(`a[href="#${id}"]`);
const sectionObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            const link = linkFor(entry.target.id);
            if (link) link.classList.toggle("active", entry.isIntersecting);
        });
    },
    { rootMargin: "-45% 0px -50% 0px" }
);
sections.forEach((s) => sectionObserver.observe(s));

document.getElementById("year").textContent = new Date().getFullYear();

const form = document.getElementById("contactForm");
const note = document.getElementById("formNote");
form.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(form);
    const body = `${data.get("message")}\n\n— ${data.get("name")} (${data.get("email")})`;
    const href = `mailto:destiny@ihifix.sch.ng?subject=${encodeURIComponent(data.get("subject"))}&body=${encodeURIComponent(body)}`;
    window.location.href = href;
    note.textContent = "Opening your email app to send the message…";
    form.reset();
});
