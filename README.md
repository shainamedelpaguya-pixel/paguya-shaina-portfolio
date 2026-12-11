# Shaina Medel C. Paguya | Personal Portfolio

**Author:** Shaina Medel C. Paguya, BSIT 4th Year, Section AIBR1
**School:** Caraga State University, College of Computing and Information Sciences
**Course:** IT 110 Final Project

- **Live site:** https://shainamedelpaguya-pixel.github.io/paguya-shaina-portfolio/
- **Repository:** https://github.com/shainamedelpaguya-pixel/paguya-shaina-portfolio

## Description

A JSON-driven personal portfolio website. All of the content (personal information, about me, skills, projects, education, social links and contact email) is stored in `data/portfolio.json`. The page loads this file with `fetch()` and builds every section with JavaScript, so the HTML holds only the page structure. To update the portfolio, you edit the JSON file. The HTML and JavaScript stay the same.

## Technologies

- HTML5 (semantic elements: `header`, `nav`, `main`, `section`, `article`, `footer`)
- CSS3 (Flexbox, Grid, custom properties, media queries at 900px and 720px)
- Vanilla JavaScript (`fetch()`, `async`/`await`, array methods, `IntersectionObserver`)
- JSON (static data file)
- GitHub Pages (hosting)

No frameworks or libraries are used.

## Features

- **JSON-driven content:** each section is rendered from the arrays in `data/portfolio.json`.
- **Loading and error states:** a loading message is shown while the data loads. If the file cannot be loaded or is not valid JSON, a readable error message appears with a "Try again" button.
- **Mobile hamburger menu:** a real `<button>` with `aria-expanded`. It closes after a link is chosen or when Escape is pressed.
- **Active navigation highlight:** the current section is highlighted in the menu while scrolling (`IntersectionObserver`).
- **Back-to-top button:** appears after scrolling down the page.
- **Project filter and live search:** the filter buttons are built automatically from the projects' technologies, and the search box filters by title, description or technology as you type.
- **Responsive layout:** works on desktop, tablet and mobile with no horizontal scrolling. On mobile the hero stacks with the photo first.
- **Accessibility:** skip link, visible `:focus-visible` outlines, alt text on every image, semantic landmarks, and support for reduced motion.

## Folder structure

```
.
├── index.html              # Page structure only (empty placeholders)
├── README.md
├── data/
│   └── portfolio.json      # All portfolio content
├── css/
│   └── style.css
├── js/
│   └── script.js           # fetch, rendering and interactive features
├── images/
│   ├── profile.jpg
│   ├── project1.jpg
│   ├── project2.jpg
│   └── project3.jpg
├── projects/
│   └── calculator/         # Calculator lab activity
│       ├── index.html
│       ├── style.css
│       └── script.js
└── screenshots/
    ├── desktop.png
    └── mobile.png
```

## How to add a project

1. Put the project image in the `images/` folder (for example `images/project4.jpg`).
2. Open `data/portfolio.json` and add a new object to the end of the `projects` array. Put a comma after the previous project's closing `}`:

   ```json
   {
     "title": "My New Project",
     "description": "A short description of what the project does.",
     "image": "images/project4.jpg",
     "imageAlt": "Screenshot of My New Project",
     "technologies": ["HTML", "CSS", "JavaScript"],
     "link": "https://github.com/shainamedelpaguya-pixel/my-new-project"
   }
   ```

3. Save and refresh the page. The new card appears automatically, and any new technology gets its own filter button. You do not need to change the HTML or JavaScript.

Skills, education records and social links work the same way: add a new object to the `skills`, `education` or `socialLinks` array.

The JSON must stay valid: use double quotes, no comments and no trailing commas.

## Running it locally

`fetch()` does not work when `index.html` is opened directly from the file system (`file://`). Run the site through a local server instead, for example:

- VS Code: right-click `index.html` and choose **Open with Live Server**, or
- Python: run `python -m http.server` in this folder and open http://localhost:8000

## Screenshots

### Desktop

![Desktop view of the portfolio](screenshots/desktop.png)

### Mobile

![Mobile view of the portfolio](screenshots/mobile.png)
