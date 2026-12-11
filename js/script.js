/* ==========================================================
   Portfolio script
   - Loads all content from data/portfolio.json with fetch()
   - Renders every section generically from the JSON arrays
   - Extra features: mobile menu, active nav on scroll,
     back-to-top button, project filter + live search
   ========================================================== */

"use strict";

const DATA_URL = "data/portfolio.json";

/* ---------- Small DOM helpers ---------- */

/**
 * Create an element with attributes and children.
 * Text is always set with textContent, so JSON text is never parsed as HTML.
 */
function createEl(tag, attributes = {}, children = []) {
  const element = document.createElement(tag);

  Object.entries(attributes).forEach(([name, value]) => {
    if (value === undefined || value === null || value === false) return;
    if (name === "className") element.className = value;
    else if (name === "text") element.textContent = value;
    else element.setAttribute(name, value === true ? "" : value);
  });

  children.forEach((child) => {
    if (child) element.append(child);
  });

  return element;
}

/** Return the value as an array, so missing or wrong JSON fields do not crash the page. */
function asArray(value) {
  return Array.isArray(value) ? value : [];
}

/** Links that leave the page (or open another page) open in a new tab safely. */
function makeExternal(link) {
  link.setAttribute("target", "_blank");
  link.setAttribute("rel", "noopener noreferrer");
  link.append(createEl("span", { className: "visually-hidden", text: " (opens in a new tab)" }));
  return link;
}

/* ---------- Icons for social links (fallback icon for any new platform) ---------- */

const ICONS = {
  email:
    '<path d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm0 2v.4l8 5 8-5V7H4zm16 2.8-7.5 4.7a1 1 0 0 1-1 0L4 9.8V17h16V9.8z"/>',
  github:
    '<path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.6 2.4 1.1 3 .9.1-.7.4-1.1.6-1.4-2.2-.3-4.6-1.1-4.6-5 0-1.1.4-2 1-2.7-.1-.3-.4-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7.6.7 1 1.6 1 2.7 0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A10 10 0 0 0 12 2z"/>',
  facebook:
    '<path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/>',
  link:
    '<path d="M10.6 13.4a1 1 0 0 0 1.4 1.4l4.9-4.9a3 3 0 0 0-4.2-4.2l-2 2a1 1 0 1 0 1.4 1.4l2-2a1 1 0 0 1 1.4 1.4l-4.9 4.9zm2.8-2.8a1 1 0 0 0-1.4-1.4l-4.9 4.9a3 3 0 0 0 4.2 4.2l2-2a1 1 0 1 0-1.4-1.4l-2 2a1 1 0 0 1-1.4-1.4l4.9-4.9z"/>'
};

function createIcon(platform) {
  const key = String(platform || "").toLowerCase();
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("fill", "currentColor");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.innerHTML = ICONS[key] || ICONS.link;
  return svg;
}

/* ---------- Loading and error states ---------- */

const statusBox = document.getElementById("status");
const mainEl = document.getElementById("main");

function showLoading() {
  document.body.classList.add("is-loading");
  document.body.classList.remove("has-error");
  mainEl.setAttribute("aria-busy", "true");
  statusBox.setAttribute("role", "status");
  statusBox.replaceChildren(
    createEl("div", { className: "loader" }, [
      createEl("div", { className: "spinner", "aria-hidden": "true" }),
      createEl("p", { text: "Loading portfolio..." })
    ])
  );
}

function showError(error) {
  document.body.classList.remove("is-loading");
  document.body.classList.add("has-error");
  mainEl.setAttribute("aria-busy", "false");
  statusBox.setAttribute("role", "alert");

  const hints = [
    createEl("p", {
      text: "Sorry, the portfolio content could not be loaded. Please check your connection and try again."
    })
  ];

  // fetch() is blocked when index.html is opened by double-clicking it.
  if (window.location.protocol === "file:") {
    hints.push(
      createEl("p", {
        text: "This page was opened directly from a file. Please run it through a local web server (for example the VS Code Live Server extension)."
      })
    );
  }

  const retryButton = createEl("button", { className: "btn btn-primary", type: "button", text: "Try again" });
  retryButton.addEventListener("click", loadPortfolio);

  statusBox.replaceChildren(
    createEl("div", { className: "error-box" }, [
      createEl("h2", { text: "Unable to load the portfolio" }),
      ...hints,
      createEl("p", { className: "error-detail", text: "Details: " + error.message }),
      retryButton
    ])
  );
}

function showContent() {
  document.body.classList.remove("is-loading", "has-error");
  mainEl.setAttribute("aria-busy", "false");
  statusBox.setAttribute("role", "status");
  statusBox.replaceChildren();
}

/* ---------- Render functions (one per section) ---------- */

function renderHeaderAndFooter(info) {
  const name = info.name || "";
  document.title = name ? name + " | Portfolio" : "Portfolio";
  document.getElementById("brand").textContent = name;
  document.getElementById("footer-text").textContent =
    "© " + new Date().getFullYear() + " " + name + ". All rights reserved.";
}

function renderHero(info) {
  const metaParts = [info.school, info.section ? "Section " + info.section : ""].filter(Boolean);
  document.getElementById("hero-meta").textContent = metaParts.join(" · ");
  document.getElementById("hero-name").textContent = info.name || "";
  document.getElementById("hero-title").textContent = info.title || "";
  document.getElementById("hero-tagline").textContent = info.tagline || "";

  const actions = document.getElementById("hero-actions");
  actions.replaceChildren();
  if (info.ctaText && info.ctaLink) {
    actions.append(createEl("a", { className: "btn btn-primary", href: info.ctaLink, text: info.ctaText }));
  }

  const photo = document.getElementById("hero-photo");
  photo.replaceChildren();
  if (info.profileImage) {
    photo.append(
      createEl("img", {
        src: info.profileImage,
        alt: info.profileImageAlt || "Profile photo of " + (info.name || "the portfolio owner"),
        width: "320",
        height: "320"
      })
    );
  }
}

function renderAbout(about = {}) {
  document
    .getElementById("about-text")
    .replaceChildren(...asArray(about.paragraphs).map((text) => createEl("p", { text })));

  document
    .getElementById("about-interests")
    .replaceChildren(
      ...asArray(about.interests).map((interest) =>
        createEl("li", {}, [createEl("span", { className: "chip", text: interest })])
      )
    );

  document
    .getElementById("about-goals")
    .replaceChildren(...asArray(about.goals).map((goal) => createEl("li", { text: goal })));
}

function renderSkills(skills) {
  const cards = asArray(skills).map((group) =>
    createEl("article", { className: "card skill-card" }, [
      createEl("h3", { className: "card-title", text: group.category }),
      createEl(
        "ul",
        { className: "skill-list" },
        asArray(group.items).map((item) => createEl("li", { text: item }))
      )
    ])
  );
  document.getElementById("skills-list").replaceChildren(...cards);
}

function renderEducation(education) {
  const capIcon = () => {
    const icon = createEl("div", { className: "education-icon", "aria-hidden": "true" });
    icon.innerHTML =
      '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" focusable="false"><path d="M12 3 1 9l11 6 9-4.9V17h2V9L12 3zm-6 9.8V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-3.2l-6 3.3-6-3.3z"/></svg>';
    return icon;
  };

  const cards = asArray(education).map((record) =>
    createEl("article", { className: "card education-card" }, [
      capIcon(),
      createEl("div", {}, [
        createEl("div", { className: "education-header" }, [
          createEl("h3", { className: "education-school", text: record.school }),
          record.period ? createEl("span", { className: "education-period", text: record.period }) : null
        ]),
        record.degree ? createEl("p", { className: "education-degree", text: record.degree }) : null,
        record.college ? createEl("p", { className: "education-college", text: record.college }) : null,
        record.description ? createEl("p", { className: "education-description", text: record.description }) : null
      ])
    ])
  );
  document.getElementById("education-list").replaceChildren(...cards);
}

function renderContact(info, socialLinks) {
  const emailBox = document.getElementById("contact-email");
  emailBox.replaceChildren();
  if (info.email) {
    emailBox.append(createEl("a", { href: "mailto:" + info.email, text: info.email }));
  }

  const items = asArray(socialLinks).map((social) => {
    const isEmail = String(social.url || "").startsWith("mailto:");
    const link = createEl("a", { className: "btn btn-outline", href: social.url }, [
      createIcon(social.platform),
      createEl("span", { text: social.label || social.platform })
    ]);
    if (!isEmail) makeExternal(link);
    return createEl("li", {}, [link]);
  });
  document.getElementById("social-links").replaceChildren(...items);
}

/* ---------- Projects: cards, filter buttons and live search ---------- */

const projectState = {
  activeFilter: "All",
  searchTerm: ""
};

function createProjectCard(project) {
  const technologies = asArray(project.technologies);

  const card = createEl("article", { className: "card project-card" }, [
    project.image
      ? createEl("img", {
          className: "project-image",
          src: project.image,
          alt: project.imageAlt || "Preview image of " + project.title,
          width: "640",
          height: "400",
          loading: "lazy"
        })
      : null,
    createEl("div", { className: "project-body" }, [
      createEl("h3", { className: "project-title", text: project.title }),
      createEl("p", { className: "project-description", text: project.description }),
      createEl(
        "ul",
        { className: "chip-list", "aria-label": "Technologies used" },
        technologies.map((tech) => createEl("li", {}, [createEl("span", { className: "chip", text: tech })]))
      ),
      project.link
        ? makeExternal(
            createEl("a", { className: "btn btn-primary", href: project.link }, [
              document.createTextNode("View project"),
              createEl("span", { className: "visually-hidden", text: ": " + project.title })
            ])
          )
        : null
    ])
  ]);

  // Saved on the element so filtering does not need to read the DOM text.
  card.dataset.technologies = JSON.stringify(technologies);
  card.dataset.search = [project.title, project.description, ...technologies].join(" ").toLowerCase();
  return card;
}

function renderProjectFilters(projects) {
  // Unique technologies from every project, so new ones get a button automatically.
  const technologies = [...new Set(projects.flatMap((project) => asArray(project.technologies)))].sort(
    (a, b) => a.localeCompare(b)
  );

  const buttons = ["All", ...technologies].map((tech) => {
    const button = createEl("button", {
      className: "filter-btn",
      type: "button",
      text: tech,
      "aria-pressed": String(tech === projectState.activeFilter)
    });
    button.dataset.filter = tech;
    return button;
  });

  document.getElementById("project-filters").replaceChildren(...buttons);
}

function applyProjectFilters() {
  const cards = [...document.querySelectorAll("#projects-list .project-card")];
  const term = projectState.searchTerm.trim().toLowerCase();

  let visibleCount = 0;
  cards.forEach((card) => {
    const technologies = JSON.parse(card.dataset.technologies);
    const matchesFilter =
      projectState.activeFilter === "All" || technologies.includes(projectState.activeFilter);
    const matchesSearch = term === "" || card.dataset.search.includes(term);
    const visible = matchesFilter && matchesSearch;
    card.hidden = !visible;
    if (visible) visibleCount += 1;
  });

  document.getElementById("project-count").textContent =
    "Showing " + visibleCount + " of " + cards.length + " project" + (cards.length === 1 ? "" : "s");

  const list = document.getElementById("projects-list");
  let empty = list.querySelector(".empty-message");
  if (visibleCount === 0) {
    if (!empty) {
      empty = createEl("p", { className: "empty-message" });
      list.append(empty);
    }
    empty.textContent = "No projects match your filter or search. Try another technology or keyword.";
  } else if (empty) {
    empty.remove();
  }
}

function renderProjects(projects) {
  const list = asArray(projects);
  document.getElementById("projects-list").replaceChildren(...list.map(createProjectCard));
  renderProjectFilters(list);
  applyProjectFilters();
}

function setupProjectControls() {
  const filters = document.getElementById("project-filters");
  const search = document.getElementById("project-search");

  // One listener on the group handles every filter button, including new ones.
  filters.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (!button) return;
    projectState.activeFilter = button.dataset.filter;
    filters.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn === button));
    });
    applyProjectFilters();
  });

  search.addEventListener("input", () => {
    projectState.searchTerm = search.value;
    applyProjectFilters();
  });
}

/* ---------- Feature: mobile hamburger menu ---------- */

function setupMobileMenu() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  const label = toggle.querySelector(".visually-hidden");

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    label.textContent = open ? "Close menu" : "Menu";
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  // Close after choosing a link.
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  // Close with Escape and return focus to the button.
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });

  // Reset when the screen becomes wide enough for the normal menu.
  window.matchMedia("(min-width: 721px)").addEventListener("change", (event) => {
    if (event.matches) setOpen(false);
  });
}

/* ---------- Feature: active navigation highlight on scroll ---------- */

function setupActiveNav() {
  const links = [...document.querySelectorAll(".nav-link")];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const setActive = (id) => {
    links.forEach((link) => {
      const isActive = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  if (!("IntersectionObserver" in window) || sections.length === 0) return;

  let currentId = sections[0].id;

  // The last section may be too short to reach the middle band, so it wins at the page bottom.
  const refresh = () => {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    setActive(atBottom ? sections[sections.length - 1].id : currentId);
  };

  // A section becomes active when it crosses a thin band in the middle of the screen.
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) currentId = entry.target.id;
      });
      refresh();
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );
  sections.forEach((section) => observer.observe(section));

  window.addEventListener("scroll", refresh, { passive: true });
}

/* ---------- Feature: back-to-top button ---------- */

function setupBackToTop() {
  const button = document.getElementById("back-to-top");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const update = () => {
    button.classList.toggle("is-visible", window.scrollY > 400);
  };

  window.addEventListener("scroll", update, { passive: true });
  update();

  button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reduceMotion.matches ? "auto" : "smooth" });
    // Move keyboard focus to the top so it is not left on a hidden button.
    document.getElementById("brand").focus({ preventScroll: true });
  });
}

/* ---------- Load the JSON and render the page ---------- */

async function loadPortfolio() {
  showLoading();

  try {
    const response = await fetch(DATA_URL, { cache: "no-cache" });

    if (!response.ok) {
      throw new Error("Could not load " + DATA_URL + " (HTTP " + response.status + " " + response.statusText + ").");
    }

    const data = await response.json();

    const info = data.personalInfo || {};
    renderHeaderAndFooter(info);
    renderHero(info);
    renderAbout(data.about);
    renderSkills(data.skills);
    renderProjects(data.projects);
    renderEducation(data.education);
    renderContact(info, data.socialLinks);

    showContent();
  } catch (error) {
    console.warn("Portfolio data could not be loaded:", error);
    showError(error instanceof SyntaxError ? new Error("The portfolio data file is not valid JSON.") : error);
  }
}

/* ---------- Start ---------- */

document.addEventListener("DOMContentLoaded", () => {
  setupMobileMenu();
  setupActiveNav();
  setupBackToTop();
  setupProjectControls();
  loadPortfolio();
});
