/* ==========================================================================
   CS 493 · Django Web Engineering — curriculum data
   Single source of truth for the sidebar, routing metadata, the search
   fallback and the content checker. Keep one item per line: scripts read it.
   ========================================================================== */

export const course = {
  code: "CS 493",
  title: "Django Web Engineering",
  tagline:
    "An upper-level, project-driven course in building, testing, securing and shipping Django applications.",
  institution: "Department of Computer Science",
  term: "Self-paced · 16 teaching weeks",
  stack: {
    framework: "Django 5.2 LTS",
    python: "Python 3.12 or newer",
    database: "SQLite in development, PostgreSQL in production",
    tooling: "pytest, Ruff, Docker, GitHub Actions",
  },
  modules: [
    {
      id: "m0",
      label: "Module 0 · Orientation",
      title: "Orientation",
      blurb: "How the course works, what you will build, and getting your machine ready.",
      items: [
        { kind: "page", id: "syllabus", title: "Syllabus & course design", summary: "Outcomes, weekly schedule, assessment, grading, and how to study this course.", moduleLabel: "Module 0" },
        { kind: "page", id: "setup", title: "Lab 0: set up your machine", summary: "Python, virtual environments, an editor, Git and a verification script that proves your toolchain works.", moduleLabel: "Module 0" },
      ],
    },
    {
      id: "m1",
      label: "Module 1 · Foundations",
      title: "Foundations",
      blurb: "What a web framework is, how Django handles a request, and how HTML leaves your server.",
      items: [
        { kind: "chapter", week: 1, number: 1, id: "01-the-web-before-frameworks", title: "The web before frameworks", level: "Beginner", minutes: 90, summary: "HTTP from a socket up, WSGI, and what Django actually does for you. Build a server by hand, then in Django.", build: "CampusHub v0.1 — a hand-written WSGI server, then a Django view", moduleLabel: "Module 1" },
        { kind: "chapter", week: 2, number: 2, id: "02-anatomy-of-a-django-project", title: "Anatomy of a Django project", level: "Beginner", minutes: 95, summary: "Projects vs apps, settings, URLconf, views, the MVT request lifecycle, manage.py and the dev server.", build: "CampusHub v0.2 — project, app, routes and a course list", moduleLabel: "Module 1" },
        { kind: "chapter", week: 3, number: 3, id: "03-templates-and-static-files", title: "Templates & static files", level: "Beginner", minutes: 100, summary: "The Django template language, inheritance, context, escaping, static files and template debugging.", build: "CampusHub v0.3 — a real layout, course cards and CSS", moduleLabel: "Module 1" },
      ],
    },
    {
      id: "m2",
      label: "Module 2 · Data",
      title: "Data & the ORM",
      blurb: "Models, migrations, the ORM, relationships and how to design a schema that survives contact with users.",
      items: [
        { kind: "chapter", week: 4, number: 4, id: "04-models-and-migrations", title: "Models & migrations", level: "Beginner", minutes: 110, summary: "Model fields, migrations as versioned schema, the admin, the shell, and evolving a schema safely.", build: "CampusHub v0.4 — Department, Term and Course models plus admin", moduleLabel: "Module 2" },
        { kind: "chapter", week: 5, number: 5, id: "05-querysets-in-depth", title: "QuerySets in depth", level: "Intermediate", minutes: 120, summary: "Field lookups, F() and Q(), joins, aggregation, annotations, N+1 queries and transactions.", build: "CampusHub v0.5 — search, filtering, detail pages and course stats", moduleLabel: "Module 2" },
        { kind: "chapter", week: 6, number: 6, id: "06-data-modelling-and-relationships", title: "Data modelling & relationships", level: "Intermediate", minutes: 115, summary: "Normalisation, one-to-many, many-to-many with a through model, constraints, indexes and seed data.", build: "CampusHub v0.6 — Enrollment with capacity rules and management commands", moduleLabel: "Module 2" },
      ],
    },
    {
      id: "m3",
      label: "Module 3 · Interaction",
      title: "Interaction",
      blurb: "Forms, URL design, class-based views and the authentication system.",
      items: [
        { kind: "chapter", week: 7, number: 7, id: "07-forms-and-validation", title: "Forms & validation", level: "Intermediate", minutes: 115, summary: "Forms, ModelForms, the four layers of validation, CSRF, messages, file uploads and formsets.", build: "CampusHub v0.7 — create courses, enroll, and give useful feedback", moduleLabel: "Module 3" },
        { kind: "chapter", week: 8, number: 8, id: "08-urls-views-and-class-based-views", title: "URLs, views & class-based views", level: "Intermediate", minutes: 110, summary: "URL design, reverse(), namespaces, generic views, mixins, pagination and when not to use CBVs.", build: "CampusHub v0.8 — slugs, namespaces, ListView/DetailView and pagination", moduleLabel: "Module 3" },
        { kind: "chapter", week: 9, number: 9, id: "09-auth-users-and-permissions", title: "Auth, users & permissions", level: "Intermediate", minutes: 120, summary: "The auth system, a custom user model, login flows, permissions, groups, ownership checks and password reset.", build: "CampusHub v0.9 — Student/Lecturer accounts and role-aware dashboards", moduleLabel: "Module 3" },
      ],
    },
    {
      id: "m4",
      label: "Module 4 · Engineering quality",
      title: "Engineering quality",
      blurb: "Tests, configuration, security and performance — the difference between a demo and software.",
      items: [
        { kind: "chapter", week: 10, number: 10, id: "10-testing-and-quality", title: "Testing & code quality", level: "Intermediate", minutes: 130, summary: "The test pyramid, pytest-django, factories, testing views and forms, coverage, TDD and CI gates.", build: "CampusHub v1.0 — a 60-test suite and a green CI pipeline", moduleLabel: "Module 4" },
        { kind: "chapter", week: 11, number: 11, id: "11-settings-static-media-and-logging", title: "Settings, static, media & logging", level: "Intermediate", minutes: 105, summary: "Split settings, environment variables, static and media in development and production, logging, error pages.", build: "CampusHub v1.1 — twelve-factor configuration and syllabus uploads", moduleLabel: "Module 4" },
        { kind: "chapter", week: 12, number: 12, id: "12-security", title: "Security engineering", level: "Advanced", minutes: 125, summary: "Threat modelling, XSS, CSRF, SQL injection, IDOR, clickjacking, secrets, headers and a review checklist.", build: "CampusHub v1.2 — an audited, hardened release", moduleLabel: "Module 4" },
        { kind: "chapter", week: 13, number: 13, id: "13-performance-and-caching", title: "Performance & caching", level: "Advanced", minutes: 120, summary: "Measure first: query budgets, indexes, select_related, caching layers, Redis, and async views.", build: "CampusHub v1.3 — p95 under 120 ms with a query budget test", moduleLabel: "Module 4" },
      ],
    },
    {
      id: "m5",
      label: "Module 5 · Services",
      title: "Services & integration",
      blurb: "APIs, background work and modern front-end integration.",
      items: [
        { kind: "chapter", week: 14, number: 14, id: "14-rest-apis-with-drf", title: "REST APIs with Django REST Framework", level: "Advanced", minutes: 135, summary: "Serializers, viewsets, routers, permissions, token auth, pagination, filtering, schema docs and versioning.", build: "CampusHub v1.4 — a documented /api/v1 with token auth", moduleLabel: "Module 5" },
        { kind: "chapter", week: 15, number: 15, id: "15-background-jobs-with-celery", title: "Background jobs with Celery", level: "Advanced", minutes: 120, summary: "Queues, tasks, retries, idempotency, scheduling, transactional outbox patterns and monitoring workers.", build: "CampusHub v1.5 — confirmation emails and a nightly enrolment report", moduleLabel: "Module 5" },
        { kind: "chapter", week: 16, number: 16, id: "16-frontend-integration-with-htmx", title: "Front-end integration with HTMX", level: "Advanced", minutes: 110, summary: "Progressive enhancement, HTMX partials, JSON endpoints, CORS, session vs token auth and SPA trade-offs.", build: "CampusHub v1.6 — live seat counts and inline enrolment", moduleLabel: "Module 5" },
      ],
    },
    {
      id: "m6",
      label: "Module 6 · Ship it",
      title: "Ship it",
      blurb: "Containers, deployment pipelines, observability and the operational habits employers expect.",
      items: [
        { kind: "chapter", week: 17, number: 17, id: "17-deployment-with-docker", title: "Deployment with Docker", level: "Advanced", minutes: 135, summary: "Dockerfile, Compose, PostgreSQL, Gunicorn, WhiteNoise, health checks, migrations on deploy and CI/CD.", build: "CampusHub v1.7 — one command from clone to running stack", moduleLabel: "Module 6" },
        { kind: "chapter", week: 18, number: 18, id: "18-observability-and-operations", title: "Observability & operations", level: "Advanced", minutes: 110, summary: "Structured logs, error tracking, metrics, backups, zero-downtime migrations, runbooks and on-call basics.", build: "CampusHub v1.8 — a monitored, documented release", moduleLabel: "Module 6" },
      ],
    },
    {
      id: "m7",
      label: "Module 7 · Capstones",
      title: "Capstones",
      blurb: "Three portfolio-grade projects with briefs, milestones, rubrics and interview preparation.",
      items: [
        { kind: "page", id: "capstone-1-tutorly", title: "Capstone 1 · Tutorly (multi-tenant SaaS)", summary: "A tutoring marketplace with organisations, payments, invoicing and role-based access.", moduleLabel: "Capstone" },
        { kind: "page", id: "capstone-2-pulse", title: "Capstone 2 · Pulse (data platform)", summary: "Ingest event data, run nightly pipelines and serve fast dashboards with strict query budgets.", moduleLabel: "Capstone" },
        { kind: "page", id: "capstone-3-critique", title: "Capstone 3 · Critique (peer review)", summary: "A collaborative peer-review platform with notifications, moderation and file uploads.", moduleLabel: "Capstone" },
        { kind: "page", id: "capstone-rubric", title: "Rubric, presentation & portfolio", summary: "How capstones are graded, how to demo, and how to turn the work into an interview story.", moduleLabel: "Capstone" },
      ],
    },
    {
      id: "m8",
      label: "Module 8 · Reference",
      title: "Reference",
      blurb: "Quick-reference material you will come back to.",
      items: [
        { kind: "page", id: "cheatsheet", title: "Django cheat sheet", summary: "Commands, models, ORM, templates, views, settings and testing in one page.", moduleLabel: "Reference" },
        { kind: "page", id: "glossary", title: "Glossary", summary: "Every term the course uses, defined plainly and linked back to its chapter.", moduleLabel: "Reference" },
        { kind: "page", id: "resources", title: "Resources & interview prep", summary: "Documentation worth reading, books, communities, and the questions employers actually ask.", moduleLabel: "Reference" },
      ],
    },
  ],
};

/* Derived helpers -------------------------------------------------------- */

export const flatChapters = course.modules
  .flatMap((mod) => mod.items.filter((i) => i.kind === "chapter").map((i) => ({ ...i, module: mod.id, moduleLabel: i.moduleLabel })))
  .sort((a, b) => a.number - b.number);

export const allPages = course.modules.flatMap((mod) =>
  mod.items.filter((i) => i.kind === "page").map((i) => ({ ...i, module: mod.id }))
);

export const chapterCount = flatChapters.length;
