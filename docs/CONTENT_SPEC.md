# Content specification — CS 493 Django Web Engineering

Every chapter is an HTML fragment in `content/chapters/`, every non-chapter page in
`content/pages/`. The app injects the fragment into `<article class="lesson">` and adds the
table of contents, copy buttons, quiz grading, reading time and next/previous navigation.
**Write only the fragment.** A chapter never includes `<html>`, `<body>`, `<article>`,
`<style>`, `<script>` or its own copy of the site chrome.

Read `content/chapters/01-the-web-before-frameworks.html` as the reference implementation
of every convention below before writing anything.

---

## 1. Voice and standard

This is an upper-level university course, not a blog post. The reader has just finished a
first Python course: comfortable with functions, classes, loops, dicts, list comprehensions,
`try/except`, virtual environments, and Git basics. They have **not** built a web app before.

Write like a lecturer who has shipped Django in production and is teaching a small seminar:

- Second person, direct, no marketing adjectives. "You will" not "we humbly invite you to".
- Explain **why** before **how**. Every mechanism gets one sentence of motivation, then the
  precise version, then a worked example.
- Name the trade-off. When two approaches exist, say which one you would pick in production
  and why. "It depends" is only acceptable with the deciding factors listed.
- Define a term the first time it appears, in bold, in the same sentence that uses it.
- Never say "simply", "just", "obviously", or "easy". Debugging is the job.
- No filler section openers ("In this section we will explore..."). Start with the claim.
- Concrete numbers: status codes, byte counts, query counts, timeouts, limits.

**Real, runnable code only.** No pseudo-code in `.code` blocks, no invented Django APIs, no
`...` in the middle of a file the reader is meant to paste. If a file is long, show the part
that changes and say explicitly which lines it replaces. Every command must work in Git Bash,
PowerShell, zsh or bash — show the Windows variant when it differs.

**Django 5.2 LTS**, Python 3.12+. Do not use APIs removed in 5.x, and do not claim a feature
that does not exist. When a 6.x-only improvement matters, mention it in one sentence.

---

## 2. Required skeleton

```
<header class="lesson-head">
  <p class="eyebrow">Module N · Name <span class="dot"></span> <span>Week N</span></p>
  <h1>Chapter title (sentence case, no numbering)</h1>
  <p class="lede">2–3 sentences: the problem this chapter solves and what the reader
     will have working by the end.</p>
  <ul class="meta-row">
    <li>Chapter NN</li><li>Beginner | Intermediate | Advanced</li>
    <li>NN minutes</li><li>CampusHub vX.Y</li>
  </ul>
</header>

<section class="objectives">
  <h2>Learning objectives</h2>
  <p>By the end of this chapter you should be able to:</p>
  <ul>
    <li>Verb-first outcome, observable. 4–6 of them.</li>
  </ul>
</section>

<section class="prereq">
  <h2>Before you start</h2>
  <ul>
    <li>Chapter 04 complete, CampusHub v0.4 running.</li>
    <li>Anything to install, with the exact command.</li>
  </ul>
</section>

… lecture body: h2 sections, each a real argument …

<section class="quiz" data-quiz="NN">
  <h2>Checkpoint</h2>
  <p class="quiz__intro">Answer without looking back. Explanations appear after you choose.</p>
  <div class="quiz__q" data-answer="b"> … </div>
</section>

<section class="exercises">
  <h2>Exercises</h2>
  <div class="tier tier--warm"> … </div>
  <div class="tier tier--core"> … </div>
  <div class="tier tier--stretch"> … </div>
</section>

<section class="build">
  <h2>Build along: CampusHub vX.Y</h2>
  <p class="build__tag">campus_hub → …</p>
  … exact commands, file paths, complete file contents, a verification step …
</section>

<section class="further">
  <h2>Further reading</h2>
  <ul><li><a href="https://…">Title</a> — one line on why.</li></ul>
</section>

<footer class="lesson-foot">
  <p>Self-check: you can explain every item under Learning objectives without notes.</p>
  <button data-complete="NN">Mark chapter complete</button>
</footer>
```

Order is fixed. The quiz comes before the exercises, the build section comes last because it
is the synthesis.

---

## 3. Component contract

Use **only** these classes. They are already styled; anything else renders unstyled.

### Callouts
```html
<div class="callout callout--note">
  <p class="callout__title">Note</p>
  <p>Body. Can contain lists, inline code, links.</p>
</div>
```
Variants: `--note` (context), `--tip` (a better way), `--warn` (will bite you later),
`--trap` (common error, the exact message), `--deep` (the underlying mechanism).
Use 2–4 per chapter, at least one `--trap` and one `--deep`.

### Code blocks
```html
<div class="code" data-file="catalog/models.py" data-lang="python">
<pre><code class="language-python">from django.db import models
</code></pre>
</div>
```
`data-file` is the path the reader should open; `data-lang` drives both labelling and
highlighting (`python`, `bash`, `html`, `sql`, `json`, `yaml`, `ini`, `diff`, `text`,
`docker`). HTML-escape `<`, `>` and `&` inside code. Use `data-file="terminal"` for commands,
or `data-file="Project tree"` for trees. Minimum 5 code blocks per chapter.

### Diagram
```html
<figure class="figure">
<pre class="diagram">Browser ──HTTP──▶ WSGI server ──▶ Django ──▶ view</pre>
  <figcaption><b>Figure 1.</b> What the caption adds that the drawing cannot.</figcaption>
</figure>
```
Plain ASCII, monospace, ≤ 78 columns. One or two per chapter.

### Code-along steps
```html
<div class="codewalk">
  <p class="codewalk__title">Guided walkthrough</p>
  <div class="step">
    <p class="step__title"><span class="step__n">1</span> Create the app</p>
    <p>…</p>
    <div class="code" …>…</div>
  </div>
</div>
```

### Checkpoint with a solution
```html
<div class="checkpoint">
  <p class="checkpoint__title">Checkpoint</p>
  <p>Task the reader must do before continuing.</p>
  <details class="solution"><summary>Show solution</summary>
    <p>Explanation first, then the code.</p>
  </details>
</div>
```

### Quiz
```html
<div class="quiz__q" data-answer="c">
  <p class="quiz__prompt"><span class="quiz__n">1</span> Question text?</p>
  <div class="quiz__opts">
    <button type="button" class="quiz__opt" data-opt="a">First option</button>
    <button type="button" class="quiz__opt" data-opt="b">Second option</button>
    <button type="button" class="quiz__opt" data-opt="c">Third option</button>
    <button type="button" class="quiz__opt" data-opt="d">Fourth option</button>
  </div>
  <p class="quiz__explain">Why the right answer is right and the best distractor is wrong.</p>
</div>
```
Exactly one correct option. 3–5 questions per chapter. Distractors must be plausible errors
a real beginner makes, never joke answers. The explanation teaches; do not just restate.

### Exercises
```html
<div class="tier tier--warm">
  <p class="tier__label">Warm-up <span>10–15 min</span></p>
  <p>…</p>
</div>
<div class="tier tier--core">
  <p class="tier__label">Core <span>30–45 min</span></p>
  <p>…</p>
</div>
<div class="tier tier--stretch">
  <p class="tier__label">Stretch <span>1–2 h</span></p>
  <p>…</p>
</div>
```
Warm-up: recall/one-file change. Core: apply the chapter to a new case. Stretch: open-ended,
no single answer, something worth putting in a portfolio README.

### Build section
The spine of the course. Always contains: the exact shell commands, every file created or
changed with its complete new contents, one verification step with the expected output, and
a commit message. Keep the version tag in `p class="build__tag"`, e.g.
`campus_hub → catalog/models.py, catalog/admin.py`.

### Small grids and tables
`.grid-2` / `.grid-3` of `.card` (with optional `.card__kicker`, `h3`, `p`), plus `.stat-grid`
of `.stat` (`<b>value</b><span>label</span>`). Plain `<table>` is styled. `.pill`,
`.pill--green`, `.pill--amber`, `.pill--violet` for inline status labels.

---

## 4. The spine project: CampusHub

One project evolves from Chapter 1 to Chapter 18. Every chapter ends with a working,
committed version. Do not invent a different project, app or model name.

- Project package: `campus_hub`. Apps: `catalog` (courses, terms, enrolments), `accounts`
  (custom user), `api` (Chapter 14), project-level `templates/` and `static/`.
- Models and fields are fixed by the table below. Later chapters add fields; they never
  rename what an earlier chapter shipped.
- URL namespace `catalog:`; names `course_list`, `course_detail`, `course_create`,
  `course_update`, `enroll`, `my_enrollments`. `accounts:` names `login`, `logout`,
  `signup`, `dashboard`, `password_reset`.
- Templates: project-level `templates/base.html`; app templates under
  `catalog/templates/catalog/`.
- Every chapter's build step ends with `git add -A && git commit -m "…"`.

| Model | Introduced | Fields |
|---|---|---|
| `Department` | Ch 4 | `name`, `code` (unique, ≤ 8), `created_at` |
| `Term` | Ch 4 | `name`, `code` (unique), `starts_on`, `ends_on`, `is_active` |
| `Course` | Ch 4 | `term` FK, `department` FK, `code`, `title`, `description`, `credits`, `capacity`, `lecturer` FK (Ch 9), `is_published`, `created_at`; unique `(term, code)` |
| `Course.slug` | Ch 8 | added by migration + data migration, unique |
| `Enrollment` | Ch 6 | `student` FK → `settings.AUTH_USER_MODEL`, `course` FK, `status` (`enrolled`/`waitlisted`/`dropped`), `enrolled_at`; unique `(student, course)` |
| `User` | Ch 9 | `AbstractUser` + `role` (`student`/`lecturer`/`admin`), `display_name`; `AUTH_USER_MODEL = "accounts.User"` |

Chapter 9 replaces the default user model. That is a deliberate teaching moment: the course
drops and recreates the development database, and the chapter explains why real projects
create the custom user before their first migration. Chapter 4 must contain a `--warn`
callout pointing forward to this.

---

## 5. Chapter briefs

Write exactly your assigned chapters. Do not touch other chapters' files, `content/course.js`,
CSS or JavaScript. Cross-reference other chapters with `#/c/<id>` and pages with `#/p/<id>`.

**02 — Anatomy of a Django project** (`02-anatomy-of-a-django-project`)
`startproject` vs `startapp`; what each generated file is for; settings as a Python module;
the URLconf as a routing table; views as functions of the request; `HttpResponse` vs
`JsonResponse`; `manage.py` and `runserver` (including why it is not for production); the
full request lifecycle from socket to response and middleware's place in it; MVT vs MVC
honestly (Django's "view" is the controller); reading a `DisallowedHost`/`ModuleNotFoundError`
traceback. Build: `campus_hub` project, `catalog` app, `/` and `/health/`, hard-coded list of
courses rendered through `HttpResponse`, `.gitignore`, first commit.

**03 — Templates & static files** (`03-templates-and-static-files`)
DTL syntax (variables, filters, `{% for %}`, `{% if %}`, `{% url %}`), context dictionaries,
template inheritance with `{% block %}`, `{% include %}`, autoescaping and `|safe` (and why
you almost never want it), `{% static %}`, `STATICFILES_DIRS` vs `STATIC_ROOT`, `collectstatic`
in one paragraph, template lookup order, and `TemplateDoesNotExist` debugging. Build: `base.html`
with nav and footer, course cards, `app.css`, a 404 template.

**04 — Models & migrations** (`04-models-and-migrations`)
Why the ORM exists; fields and field options (`max_length`, `choices`, `default`,
`db_index`, `unique`); `null` vs `blank` (the classic interview question); `__str__`;
`Meta` ordering and constraints; migrations as versioned schema (`makemigrations` vs
`migrate`, `sqlmigrate`, squashing); `makemigrations --check` in CI; the admin as an internal
tool; `shell` and `shell_plus`-free exploration; seed data via `loaddata` or a management
command. Build: `Department`, `Term`, `Course`, admin registration, first migration,
`seed_catalog` management command.

**05 — QuerySets in depth** (`05-querysets-in-depth`)
QuerySets are lazy; evaluation points; field lookups (`__icontains`, `__gte`, `__in`,
`__isnull`, `__range`); `Q` objects and `F` expressions; `order_by`, slicing, `values`/
`values_list`; `select_related` vs `prefetch_related`; the N+1 problem measured with
`assertNumQueries`; `annotate`/`aggregate` (`Count`, `Avg`, `Max`); `exists()` vs `len()`;
`update()` and `bulk_create`; `transaction.atomic` and `select_for_update`; `explain()`.
Build: course search with a query string, department/term filters, a detail page, and a stats
bar computed in one query.

**06 — Data modelling & relationships** (`06-data-modelling-and-relationships`)
Normalisation in practice; `ForeignKey` (`on_delete` options and what each means);
`related_name` and reverse accessors; many-to-many and `through` models with extra fields;
`UniqueConstraint`, `CheckConstraint`, `Meta.indexes`; when to denormalise; migrations that
add non-nullable fields to populated tables (three-step pattern); data migrations; fixtures
vs factories. Build: `Enrollment` with `through`-style extra field, capacity check in a
service function using `transaction.atomic` and `select_for_update`, admin inline, and a
management command that enrols demo students.

**07 — Forms & validation** (`07-forms-and-validation`)
Where validation belongs (client, form, model, database); `forms.Form` vs `ModelForm`;
cleaning and `clean_<field>`; `ValidationError` and error display; widgets and `attrs`;
CSRF explained by what an attacker controls; `messages` framework; file uploads with
`MEDIA_ROOT` in development; formsets for multiple rows; `FormView` avoided until Chapter 8.
Build: `CourseForm`, create-course page, enrolment POST with capacity and duplicate handling,
flash messages, `empty_permitted`/inline errors styled.

**08 — URLs, views & class-based views** (`08-urls-views-and-class-based-views`)
URL design (nouns, trailing slashes, `path` converters, `re_path`), `reverse()` and
`{% url %}`, namespaces, `APPEND_SLASH`; function views and their explicit clarity; generic
views (`ListView`, `DetailView`, `CreateView`, `UpdateView`, `DeleteView`), `get_queryset`,
`get_context_data`, `success_url`/`get_success_url`; mixins and `LoginRequiredMixin`;
pagination with `Paginator`; when a CBV is worse than a function. Build: add `slug` with a
data migration, `get_absolute_url`, namespace `catalog:`, CBV list/detail/create/update,
pagination at 12 per page.

**09 — Auth, users & permissions** (`09-auth-users-and-permissions`)
`django.contrib.auth` architecture (`User`, `Group`, `Permission`, sessions); why a custom
user model from day one; `AbstractUser` vs `AbstractBaseUser`; `AUTH_USER_MODEL`; login/
logout views and `next`; `@login_required`, `LoginRequiredMixin`, `user_passes_test`;
`PermissionRequiredMixin` and `has_perm`; groups; object-level ownership checks written by
hand (and a pointer to `django-guardian`); password hashing (PBKDF2 default, Argon2 upgrade);
password reset email flow with the console backend; session security settings. Build:
`accounts` app, custom `User` with `role`, signup/login/logout, dashboard, lecturer-only
course editing, database reset walkthrough.

**10 — Testing & code quality** (`10-testing-and-quality`)
What to test and what not to; the pyramid applied to Django (model, form, view, integration);
`django.test.TestCase` vs `pytest-django`; `Client`, `reverse`, `assertContains`,
`assertRedirects`; `factory_boy` factories vs fixtures; testing permissions and edge cases;
`override_settings`; `assertNumQueries`; coverage with a threshold; TDD demonstrated on one
small feature; Ruff/formatting; pre-commit; CI workflow. Build: `tests/` layout, ~60 tests
across catalog and accounts, a GitHub Actions job running `ruff` + `pytest --cov` with a gate.

**11 — Settings, static, media & logging** (`11-settings-static-media-and-logging`)
Why one settings file fails; `config/settings/{base,local,production}.py` (rename carefully,
update `manage.py`, `wsgi.py`, `asgi.py`); `django-environ` and `.env`; `DEBUG=False`
consequences; `ALLOWED_HOSTS`; static in production (`STATIC_ROOT`, WhiteNoise) and media
storage as a separate concern; logging config with formatters and handlers, request IDs;
custom 404/500 templates and `handler404`; email backends; `SECRET_KEY` handling. Build:
settings package, `syllabus` file upload on `Course`, logging to console with a request id,
error templates, `.env.example`.

**12 — Security** (`12-security`)
Threat modelling a Django app in 30 minutes; the OWASP Top 10 mapped to Django defaults;
XSS and autoescaping, `|safe` and `mark_safe` hazards; CSRF mechanics and when exemption is
legitimate; SQL injection and why `.raw()`/`extra()` need parameters; IDOR and object-level
authorization (the #1 real-world Django bug); clickjacking, `X_FRAME_OPTIONS`, HSTS, secure
cookies, `SECURE_SSL_REDIRECT`; secrets in git; dependency auditing (`pip-audit`);
rate limiting; file upload validation; `check --deploy`; a written review checklist. Build:
a security review of CampusHub, fixes for three seeded vulnerabilities (an IDOR, an unsafe
`|safe`, a missing permission check), hardened settings, `pip-audit` in CI.

**13 — Performance & caching** (`13-performance-and-caching`)
Measure before optimizing: `django-debug-toolbar`, `assertNumQueries`, timing middleware;
indexes (`db_index`, composite, partial via `Index(condition=…)`); query reduction patterns;
`only()`/`defer()`; caching layers (per-site, per-view, template fragment, low-level),
`CACHE` backends and Redis, cache keys and invalidation, `vary_on_cookie`; pagination vs
`iterator()`; `CONN_MAX_AGE`; async views and when they actually help; a performance budget
in CI. Build: dashboard query budget, cached course list fragment with correct invalidation
on save, composite index, `assertNumQueries` tests.

**14 — REST APIs with DRF** (`14-rest-apis-with-drf`)
Resources, representations, and why "REST" is mostly about constraints; DRF installation and
`INSTALLED_APPS`; `Serializer` vs `ModelSerializer`, nested vs flat, `read_only_fields`,
validation in serializers; `APIView` → `GenericAPIView` → `ViewSet`; routers and URL shape;
authentication (session vs `TokenAuthentication` vs JWT — when each is right);
`permissions` and custom permission classes; pagination, filtering (`django-filter`), ordering;
`drf-spectacular` schema + Swagger UI; versioning (`/api/v1/`); idempotent PUT vs PATCH;
status codes and error shapes; throttling. Build: `api` app, `/api/v1/courses/` and
`/api/v1/enrollments/` read/write, token auth, object permissions, OpenAPI docs at `/api/docs/`.

**15 — Background jobs with Celery** (`15-background-jobs-with-celery`)
Why the request/response cycle is the wrong place for slow work; broker vs result backend;
Celery app configuration in Django; task definition, `.delay()` vs `.apply_async()`,
`shared_task`; retries with backoff and `max_retries`; idempotency keys; `transaction.on_commit`
(the classic bug: task runs before the row is committed); Celery Beat schedules; queues and
routing; worker deployment and `--concurrency`; monitoring with Flower; testing tasks with
`task_always_eager`. Build: Redis + Celery, `send_enrollment_confirmation`,
`nightly_enrollment_report` on a schedule, retry policy, `on_commit`, tests.

**16 — Front-end integration with HTMX** (`16-frontend-integration-with-htmx`)
Server-rendered HTML as the default; progressive enhancement; HTMX attributes (`hx-get`,
`hx-post`, `hx-target`, `hx-swap`, `hx-trigger`, `hx-indicator`), CSRF header wiring, partial
templates and `HX-Request`; polling vs SSE; JSON endpoints for third parties; CORS and why it
is a browser rule, not a server one; session auth vs token auth for a separate front end;
when a SPA is justified; accessibility of dynamic updates (`aria-live`). Build: live seat
count, inline enrol button returning a partial, optimistic UI guard, `aria-live` status.

**17 — Deployment with Docker** (`17-deployment-with-docker`)
The twelve-factor app applied; multi-stage `Dockerfile` (slim base, non-root user, no build
tools in the final image); Compose with `web`, `db`, `redis`, `worker`; PostgreSQL and
`psycopg`; Gunicorn vs Uvicorn workers; WhiteNoise for static; `collectstatic` at build time;
environment variables and secrets; health checks and startup ordering; running migrations as
a release step (not in the entrypoint, and why); HTTPS and reverse proxies; CI/CD pipeline
with image build and deploy; rollback plan; `docker compose up` from a clean clone. Build:
`Dockerfile`, `compose.yaml`, `.dockerignore`, `entrypoint` discussion, GitHub Actions
publish + deploy, smoke test.

**18 — Observability & operations** (`18-observability-and-operations`)
What production looks like at 3 a.m.; three pillars (logs, metrics, traces) and what each
answers; structured JSON logging with request IDs and user IDs; error tracking with Sentry
and what a good event contains; health and readiness endpoints; key metrics (p95 latency,
error rate, queue depth, DB connections); alerting that does not cry wolf; backups and the
restore drill; zero-downtime migration patterns (expand/contract); feature flags; runbooks;
postmortems without blame. Build: `/healthz` with dependency checks, JSON logging, Sentry
integration behind an env var, `docs/runbook.md`, an expand/contract migration demo.

## 6. Capstone pages

`capstone-1-tutorly`, `capstone-2-pulse`, `capstone-3-critique` are long briefs (1,200–2,000
words) with: scenario, user stories, non-goals, data model sketch, API/UI surface, four weekly
milestones each ending in a demoable increment, acceptance criteria, required engineering
practices (tests, CI, Docker, docs), stretch goals, and an explicit "portfolio evidence"
section listing what goes in the README and what to say in an interview.

`capstone-rubric` covers grading bands (0–4) for five criteria, the demo script, the
architecture-decision-record template, and how to describe the work on a CV.

## 7. Definition of done

- `python scripts/check_content.py` passes.
- Every command in the chapter has been mentally executed against CampusHub vX.(Y-1).
- No placeholder text, no dangling `…` in copyable code, no broken internal links.
- The chapter reads as one argument, not a list of features.
- At least one `--deep` callout explains a mechanism the reader could be asked about in an
  interview, and one `--trap` callout shows an error message they will actually meet.
