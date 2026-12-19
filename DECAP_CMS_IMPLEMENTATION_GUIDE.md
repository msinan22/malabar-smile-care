# Decap CMS + Netlify Identity Implementation Guide

Complete end-to-end documentation for integrating Decap CMS with Netlify Identity into a static website. Use this as a reference template for any project.

---

## Table of Contents

1. [Overview](#overview)
2. [Phase 1 — Planning & Prerequisites](#phase-1-planning--prerequisites)
3. [Phase 2 — Directory Structure](#phase-2-directory-structure)
4. [Phase 3 — `admin/config.yml` (CMS Blueprint)](#phase-3-adminconfigyml-cms-blueprint)
5. [Phase 4 — Initial Data Files (`data/`)](#phase-4-initial-data-files-data)
6. [Phase 5 — `admin/index.html` (Identity Login Panel)](#phase-5-adminindexhtml-identity-login-panel)
7. [Phase 6 — `assets/js/main.js` (Fetch & Render Engine)](#phase-6-assetsjsmainjs-fetch--render-engine)
8. [Phase 7 — `index.html` Target Containers](#phase-7-indexhtml-target-containers)
9. [Phase 8 — `styles.css` Dynamic Grids](#phase-8-stylescss-dynamic-grids)
10. [Phase 9 — Images & `uploads/` Folder](#phase-9-images--uploads-folder)
11. [Phase 10 — Invite Token Redirect Script](#phase-10-invite-token-redirect-script)
12. [Phase 11 — Netlify Deployment Setup](#phase-11-netlify-deployment-setup)
13. [Phase 12 — Testing & Validation Checklist](#phase-12-testing--validation-checklist)
14. [Phase 13 — Troubleshooting Reference](#phase-13-troubleshooting-reference)
15. [Phase 14 — Client Workflow](#phase-14-client-workflow)
16. [Complete File Reference](#complete-file-reference)

---

## 1. Overview

Decap CMS (formerly Netlify CMS) is an open-source content management system for static site generators. When paired with Netlify Identity and Git Gateway, it gives non-technical clients a browser-based dashboard to add, edit, and delete website content. Every save commits directly to your GitHub repository and triggers a Netlify static rebuild.

### What This Implementation Covers

| Feature | Implementation |
|---------|---------------|
| Authentication | Netlify Identity (Invite Only) |
| Git writes | Netlify Git Gateway |
| CMS UI | Decap CMS core (`decap-cms@^3.0.0`) |
| Content storage | JSON files in `data/` |
| Image storage | `uploads/` folder (committed to Git) |
| Frontend rendering | Vanilla JavaScript fetch + DOM injection |
| Cache control | Timestamp cache-buster on every data fetch |
| Layout | CSS Grid `auto-fit` with `minmax` |

---

## 2. Phase 1 — Planning & Prerequisites

### Why This Phase Matters

Before writing code, you must decide the hosting platform and CMS scope. Decap CMS + Netlify Identity is **Netlify-exclusive**. It will not work on Vercel, GitHub Pages, or localhost for the Identity features.

### Decisions to Make

| Decision | Recommended Value | Notes |
|----------|-------------------|-------|
| Hosting | Netlify | Required for Identity + Git Gateway |
| GitHub repo | `owner/repository-name` | Hardcoded in `config.yml` |
| Branch | `main` | Must match Netlify deploy branch |
| CMS sections | List each editable area | e.g., hero, services, doctors, gallery |
| CRUD per section | add / edit / delete | Sets `allow_add`, `allow_delete` in config |
| Client email | For Netlify Identity invite | Collected at deployment time |

---

## 3. Phase 2 — Directory Structure

### Why This Structure

Separating concerns keeps the project maintainable: CMS config in `admin/`, content data in `data/`, frontend assets in `assets/`, and user-uploaded media in `uploads/`.

### Required Directory Layout

```
my-static-project/
├── admin/
│   ├── config.yml          # Decap CMS blueprint (backend, collections, fields)
│   └── index.html          # Netlify Identity login panel gateway
├── assets/
│   ├── css/
│   │   └── styles.css      # Extended with dynamic grid styles
│   └── js/
│       └── main.js         # Fetch script with cache-buster + DOM renderer
├── data/
│   ├── hero.json           # Single-item content file
│   ├── services/
│   │   └── index.json      # Multi-item content file
│   ├── doctors/
│   │   └── index.json      # Multi-item content file
│   └── gallery/
│       └── index.json      # Multi-item content file
├── uploads/                # CMS media folder (client uploads land here)
├── index.html              # Customer-facing homepage (add target containers)
└── script.js               # Existing site JavaScript
```

### Commands to Create Directories (PowerShell)

```powershell
New-Item -ItemType Directory -Force -Path "admin"
New-Item -ItemType Directory -Force -Path "assets/css"
New-Item -ItemType Directory -Force -Path "assets/js"
New-Item -ItemType Directory -Force -Path "data/services"
New-Item -ItemType Directory -Force -Path "data/doctors"
New-Item -ItemType Directory -Force -Path "data/gallery"
New-Item -ItemType Directory -Force -Path "uploads"
```

---

## 4. Phase 3 — `admin/config.yml` (CMS Blueprint)

### Why This File Exists

`config.yml` is the single source of truth for Decap CMS. It tells the CMS:
- Which Git repository to write to (`backend`)
- Where to store uploaded images (`media_folder`, `public_folder`)
- What collections exist, what fields each has, and what widgets to use

### Complete Config File

```yaml
backend:
  name: git-gateway
  repo: msinan22/malabar-smile-care
  branch: main

media_folder: "uploads"
public_folder: "/uploads"

collections:
  - name: "hero"
    label: "Hero Section"
    files:
      - name: "hero"
        file: "data/hero.json"
        label: "Hero Image"
        fields:
          - { label: "Hero Image", name: "image", widget: "image" }

  - name: "services"
    label: "Services"
    files:
      - name: "services"
        file: "data/services/index.json"
        label: "Manage Services"
        fields:
          - label: "Services List"
            name: "services"
            widget: "list"
            allow_add: true
            allow_delete: true
            summary: "{{fields.title}}"
            fields:
              - { label: "Title", name: "title", widget: "string" }
              - { label: "Description", name: "description", widget: "text" }
              - { label: "Image", name: "image", widget: "image" }

  - name: "doctors"
    label: "Doctors"
    files:
      - name: "doctors"
        file: "data/doctors/index.json"
        label: "Manage Doctors"
        fields:
          - label: "Doctors List"
            name: "doctors"
            widget: "list"
            allow_add: true
            allow_delete: true
            summary: "{{fields.name}}"
            fields:
              - { label: "Name", name: "name", widget: "string" }
              - { label: "Role / Title", name: "role", widget: "string" }
              - { label: "Experience", name: "experience", widget: "string" }
              - { label: "Image", name: "image", widget: "image" }

  - name: "gallery"
    label: "Gallery"
    files:
      - name: "gallery"
        file: "data/gallery/index.json"
        label: "Manage Gallery"
        fields:
          - label: "Gallery Items"
            name: "gallery"
            widget: "list"
            allow_add: true
            allow_delete: true
            summary: "{{fields.title}}"
            fields:
              - { label: "Title", name: "title", widget: "string" }
              - { label: "Image", name: "image", widget: "image" }
```

### How Each Part Works

| Property | Purpose | Why Required |
|----------|---------|--------------|
| `backend.name: git-gateway` | Tells Decap CMS to use Netlify Git Gateway | Enables CMS to commit to GitHub on behalf of logged-in users |
| `backend.repo` | Your GitHub repository (`owner/repo`) | CMS needs to know where to push commits |
| `backend.branch` | Git branch (`main` or `master`) | CMS commits to this branch |
| `media_folder` | Local folder for uploaded images | Client uploads are saved here |
| `public_folder` | URL path prefix for images in JSON | JSON references images as `/uploads/file.jpg` |
| `collections[].name` | Internal collection identifier | Must be unique across collections |
| `collections[].label` | Display name in CMS UI | What the client sees in the dashboard |
| `collections[].files[].name` | Internal file entry identifier | **Required** — must be unique per file entry |
| `collections[].files[].file` | Path to the JSON data file | Where content is read from and written to |
| `widget: "list"` | Repeatable field group | Enables add/delete for multi-item sections |
| `allow_add: true` | Lets client add new list items | Required for "add" CRUD |
| `allow_delete: true` | Lets client delete list items | Required for "delete" CRUD |
| `widget: "image"` | Image picker/upload | Opens upload dialog, saves path to `uploads/` |
| `widget: "string"` | Single-line text input | For titles, names, roles |
| `widget: "text"` | Multi-line text area | For descriptions |

### Critical YAML Rules

1. **No duplicate keys** in the same map (e.g., two `label:` keys under one collection = `YAMLSemanticError`)
2. **Every `files:` entry must have `name:`** — without it, Decap CMS throws a schema validation error
3. **Use 2-space indentation** — tabs are not allowed in YAML
4. **Collections must use `files` (single file) or `folder` (multiple files)**, not both

---

## 5. Phase 4 — Initial Data Files (`data/`)

### Why These Files Exist

Decap CMS reads from and writes to JSON files. You must create initial data files with the correct structure so the CMS has something to load on first login, and so your frontend JavaScript has data to render.

### File 1: `data/hero.json` (Single Item)

```json
{
  "image": "/uploads/hero-image.webp"
}
```

**Structure:** Flat object with top-level keys. No array wrapper because it's a single file collection (not a list).

### File 2: `data/services/index.json` (Multi-Item List)

```json
{
  "services": [
    {
      "title": "General Checkups & Cleaning",
      "description": "Exams, scaling & polishing.",
      "image": "/uploads/cleaning.webp"
    },
    {
      "title": "Root Canal Treatment (RCT)",
      "description": "Tooth-saving endodontic care.",
      "image": "/uploads/root.webp"
    }
  ]
}
```

**Structure:** Object with a named array property (`services`). Each array item matches the fields defined in `config.yml`.

### File 3: `data/doctors/index.json` (Multi-Item List)

```json
{
  "doctors": [
    {
      "name": "Dr. Harikrishnan M.",
      "role": "BDS, MDS (Endodontics) • Chief Dentist & Owner",
      "experience": "12 years experience in RCT & restorative care.",
      "image": "/uploads/mdoctor.webp"
    }
  ]
}
```

### File 4: `data/gallery/index.json` (Multi-Item List)

```json
{
  "gallery": [
    {
      "title": "Gallery Image 1",
      "image": "/uploads/gallery1.webp"
    }
  ]
}
```

### How the JSON Structure Maps to `config.yml`

| JSON Key | Matches Config Field | Widget Type |
|----------|---------------------|-------------|
| `image` | `name: "image"` | `image` |
| `title` | `name: "title"` | `string` |
| `description` | `name: "description"` | `text` |
| `name` | `name: "name"` | `string` |
| `role` | `name: "role"` | `string` |
| `experience` | `name: "experience"` | `string` |

---

## 6. Phase 5 — `admin/index.html` (Identity Login Panel)

### Why This File Exists

This is the CMS entry point. It loads:
1. **Netlify Identity widget** — handles authentication (login, logout, invite acceptance)
2. **Decap CMS core** — renders the content management dashboard

When a user logs in successfully, the page reloads and Decap CMS initializes.

### Complete File

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Management Panel</title>
    <script src="https://identity.netlify.com/v1/netlify-identity-widget.js"></script>
</head>
<body>
    <link rel="stylesheet" href="https://unpkg.com/decap-cms@^3.0.0/dist/decap-cms.css" />
    <script src="https://unpkg.com/decap-cms@^3.0.0/dist/decap-cms.js"></script>

    <script>
        window.netlifyIdentity.on("init", user => {
            if (!user) {
                window.netlifyIdentity.on("login", () => {
                    document.location.reload();
                });
            }
        });
    </script>
</body>
</html>
```

### How the Script Works

| Code | Explanation |
|------|-------------|
| `netlify-identity-widget.js` | Loads Netlify's authentication library globally as `window.netlifyIdentity` |
| `decap-cms.css` / `decap-cms.js` | Loads Decap CMS styles and JavaScript core |
| `netlifyIdentity.on("init", ...)` | Fires when Identity initializes. If no user is logged in, it sets up a login listener |
| `on("login", () => document.location.reload())` | After successful login, reloads the page so Decap CMS can detect the authenticated user and open the dashboard |

---

## 7. Phase 6 — `assets/js/main.js` (Fetch & Render Engine)

### Why This File Exists

This is the bridge between your CMS data files and the visible website. It:
1. Fetches JSON data from `data/` with a cache-buster
2. Validates the response defensively
3. Maps data to HTML markup
4. Injects markup into target containers in `index.html`

### Complete File

```javascript
async function fetchJson(path) {
    const response = await fetch(`${path}?nocache=${new Date().getTime()}`);
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${path}`);
    return await response.json();
}

function renderHero(data) {
    const target = document.getElementById('hero-media-target');
    if (!target || !data) return;
    target.innerHTML = `
        <div class="img-placeholder hero-img-box">
            <img src="${data.image || ''}" alt="Malabar Smile Care reception" loading="lazy">
        </div>
    `;
}

function renderServices(data) {
    const target = document.getElementById('services-grid-target');
    if (!target) return;
    const items = data && data.services ? data.services : [];
    if (!Array.isArray(items)) return;
    target.innerHTML = items.map((item, index) => `
        <article class="card service-card-row reveal" style="animation-delay: ${index * 0.1}s;">
            <div class="img-placeholder service-thumb">
                <img src="${item.image || ''}" alt="${item.title || 'Service'}" loading="lazy">
            </div>
            <div class="service-copy">
                <h3>${item.title || 'Untitled Service'}</h3>
                <p>${item.description || ''}</p>
            </div>
        </article>
    `).join('');
}

function renderDoctors(data) {
    const target = document.getElementById('doctors-grid-target');
    if (!target) return;
    const items = data && data.doctors ? data.doctors : [];
    if (!Array.isArray(items)) return;
    target.innerHTML = items.map((item, index) => `
        <article class="card team-card reveal" style="animation-delay: ${index * 0.1}s;">
            <div class="img-placeholder doctor-img-box">
                <img src="${item.image || ''}" alt="${item.name || 'Doctor'}" loading="lazy">
            </div>
            <div class="team-info">
                <h3>${item.name || 'Untitled'}</h3>
                <p class="role">${item.role || ''}</p>
                <p class="exp">${item.experience || ''}</p>
            </div>
        </article>
    `).join('');
}

function renderGallery(data) {
    const target = document.getElementById('gallery-grid-target');
    if (!target) return;
    const items = data && data.gallery ? data.gallery : [];
    if (!Array.isArray(items)) return;
    target.innerHTML = items.map((item, index) => `
        <div class="img-placeholder gallery-box reveal" style="animation-delay: ${index * 0.1}s;">
            <img src="${item.image || ''}" alt="${item.title || 'Gallery Image'}" loading="lazy">
        </div>
    `).join('');
}

async function renderDynamicContent() {
    try {
        await Promise.allSettled([
            fetchJson('/data/hero.json').then(renderHero),
            fetchJson('/data/services/index.json').then(renderServices),
            fetchJson('/data/doctors/index.json').then(renderDoctors),
            fetchJson('/data/gallery/index.json').then(renderGallery),
        ]);
    } catch (error) {
        console.error("Content engine execution interrupted:", error);
    }
}

document.addEventListener('DOMContentLoaded', renderDynamicContent);
```

### How Each Part Works

| Function | Purpose | Why |
|----------|---------|-----|
| `fetchJson(path)` | Fetches JSON with `?nocache=timestamp` | Prevents browser from serving stale cached CMS data |
| `renderHero(data)` | Injects hero image into `#hero-media-target` | Single image replacement, no array |
| `renderServices(data)` | Maps `data.services` array to service cards | Uses `data.services` because JSON wraps items in a named property |
| `renderDoctors(data)` | Maps `data.doctors` array to doctor cards | Same wrapper pattern as services |
| `renderGallery(data)` | Maps `data.gallery` array to gallery images | Same wrapper pattern |
| `renderDynamicContent()` | Orchestrates all four renders in parallel | `Promise.allSettled` ensures one failed fetch doesn't block others |
| `DOMContentLoaded` | Triggers render after HTML loads | Ensures target containers exist before injection |

### Defensive Programming Patterns Used

```javascript
// 1. Check target exists before injecting
if (!target) return;

// 2. Validate data exists
if (!data) return;

// 3. Ensure array before calling .map()
if (!Array.isArray(items)) return;

// 4. Fallback values for missing fields
item.title || 'Untitled Service'
item.image || ''
```

---

## 7. Phase 7 — `index.html` Target Containers

### Why This Step Exists

Your existing HTML likely has static hardcoded cards for services, doctors, gallery, and hero image. To make these CMS-driven, you replace the static markup with empty container elements that JavaScript will fill.

### What to Replace

| Section | Before (Static) | After (CMS Target) |
|---------|-----------------|--------------------|
| Hero | `` with hardcoded `` | `<div id="hero-media-target" class="hero-media reveal"></div>` |
| Services | `<div class="services-grid">...</div>` | `<div id="services-grid-target" class="dynamic-grid"></div>` |
| Doctors | `<div class="team-grid">...</div>` | `<div id="doctors-grid-target" class="dynamic-grid"></div>` |
| Gallery | `<div class="gallery-grid">...</div>` | `<div id="gallery-grid-target" class="dynamic-grid"></div>` |

### Add CMS Script at Bottom of `<body>`

```html
<script src="script.js"></script>
<script src="assets/js/main.js"></script>
```

### Why Keep Container Classes?

The target containers keep classes like `hero-media reveal` and `dynamic-grid` so your existing CSS (reveal animations, grid layout) still applies to the injected content.

---

## 8. Phase 8 — `styles.css` Dynamic Grids

### Why This Step Exists

When a client adds a new service or doctor through the CMS, your layout must accommodate it without breaking. CSS Grid with `auto-fit` and `minmax` automatically wraps items into new rows.

### Add to `styles.css`

```css
/* =========================================
   CMS Dynamic Grids
   ========================================= */
.dynamic-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 1rem;
}

@media (min-width: 768px) {
  .dynamic-grid {
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  }
}

@media (min-width: 1024px) {
  .dynamic-grid {
    grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  }
}
```

### How `auto-fit` + `minmax` Works

| Value | Meaning |
|-------|---------|
| `repeat(auto-fit, ...)` | Automatically fits as many columns as possible, wrapping to new rows when needed |
| `minmax(280px, 1fr)` | Each column is at least 280px wide, but can grow to fill available space (1 fraction unit) |
| Result | On mobile: 1 column. On tablet: 2 columns. On desktop: 3-4 columns. No media query breakpoints needed for column count |

---

## 9. Phase 9 — Images & `uploads/` Folder

### Why This Step Exists

Decap CMS stores client-uploaded images in `media_folder` (`uploads/`). Your JSON data files reference images using paths like `/uploads/image.webp`. All initial images must exist in `uploads/` for them to display correctly.

### Steps

1. **Copy all initial images** from your old `images/` folder into `uploads/`
2. **Update JSON paths** to start with `/uploads/` (e.g., `/uploads/cleaning.webp`)
3. **Update HTML references** from `src="images/` to `src="/uploads/`
4. **Commit `uploads/` to Git** — do NOT add it to `.gitignore`

### PowerShell Command to Copy Images

```powershell
Copy-Item -Path "images\*" -Destination "uploads\" -Force
```

### After Copying

- Remove the old `images/` folder (optional — harmless if left)
- All image paths in `data/*.json` and `index.html` must use `/uploads/`

---

## 10. Phase 10 — Invite Token Redirect Script

### Why This Step Exists

Netlify Identity invite links contain a hash fragment like `#invite_token=ABC123`. If the user clicks the invite and lands on your homepage root (`/`), the token stays in the URL but your homepage doesn't know what to do with it. The user ends up seeing your public site instead of a password setup form.

### Solution

Add this script inside the `<head>` of your **main `index.html`** (the customer-facing site, NOT `admin/index.html`):

```html
<script>
  (function () {
    var hash = window.location.hash || "";
    if (hash.indexOf("invite_token=") !== -1 || hash.indexOf("recovery_token=") !== -1) {
      window.location.replace("/admin/" + hash);
    }
  })();
</script>
```

### How It Works

| Code | Explanation |
|------|-------------|
| `window.location.hash` | Reads the URL fragment (everything after `#`) |
| `indexOf("invite_token=")` | Detects if the URL contains an invite token |
| `window.location.replace("/admin/" + hash)` | Redirects to `/admin/` while preserving the token hash |
| `replace()` instead of `assign()` | Doesn't add a history entry, so back button doesn't return to the redirect |

### Result

- User clicks invite link → `yoursite.netlify.app/#invite_token=...`
- Script redirects → `yoursite.netlify.app/admin/#invite_token=...`
- Netlify Identity widget detects the token → shows password setup form
- User sets password → logs in → Decap CMS dashboard opens

---

## 11. Phase 11 — Netlify Deployment Setup

### Step A: Push to GitHub

Push the complete directory structure to your repository:

```powershell
git add .
git commit -m "Add Decap CMS + Netlify Identity integration"
git push origin main
```

**Important:** The `uploads/` folder must be committed (not gitignored).

### Step B: Connect Netlify

1. Log into [Netlify](https://app.netlify.com)
2. Click **Add New Site** → **Import an Existing Project**
3. Connect your GitHub account
4. Select your repository (`msinan22/malabar-smile-care`)
5. Deploy (no build command needed — it's a static site)

### Step C: Enable Netlify Identity

1. In Netlify dashboard: **Site Configuration → Identity**
2. Click **Enable Identity**
3. Under **Registration Preferences**, select **Invite Only**
   - **Why:** Prevents strangers from registering and accessing your CMS
4. Scroll to **Services → Git Gateway**
5. Click **Enable Git Gateway**
   - **Why:** Allows Decap CMS to write files to your GitHub repo on behalf of authenticated users

### Step D: Invite Your Client

1. **Identity → Invite Users**
2. Enter your client's email address
3. Click **Send**
4. Client receives email with activation link

### Step E: Client Activation

1. Client clicks the activation link in their email
2. The invite token redirect script sends them to `/admin/`
3. Netlify Identity shows the **Set Password** form
4. Client sets a permanent password
5. Client navigates to `https://yoursite.netlify.app/admin/`
6. Decap CMS dashboard opens with all collections visible

---

## 12. Phase 12 — Testing & Validation Checklist

Run through this checklist after deployment:

| # | Test | Expected Result |
|---|------|-----------------|
| 1 | Visit `yoursite.netlify.app/admin/` | Login modal appears (or dashboard if already logged in) |
| 2 | Log in with invited client credentials | Decap CMS dashboard loads with collections: Hero, Services, Doctors, Gallery |
| 3 | Edit hero image | Change saves, commits to GitHub, Netlify rebuilds (~20 sec) |
| 4 | Add new service | New card appears on homepage after rebuild |
| 5 | Delete a service | Card removed from homepage after rebuild |
| 6 | Upload new image through CMS | Image appears in `uploads/` folder in GitHub |
| 7 | Click invite link in email | Redirects to `/admin/`, shows password setup form |
| 8 | Hard refresh homepage | `?nocache=timestamp` visible in Network tab for data fetches |
| 9 | View on mobile | Grid wraps correctly, cards stack vertically |

---

## 13. Phase 13 — Troubleshooting Reference

### Error: `YAMLSemanticError: Map keys must be unique; "label" is repeated`

**Cause:** A collection has `label:` defined twice (once at collection level, once at file level).

**Fix:** Remove the duplicate `label` line. Keep only one `label` per collection block.

```yaml
# Wrong:
- name: "services"
  label: "Services"
  file: "data/services/index.json"
  label: "Manage Services"   # ← DELETE THIS

# Right:
- name: "services"
  label: "Services"
  file: "data/services/index.json"
```

### Error: `'collections[0].files[0]' must have required property 'name'`

**Cause:** A file entry under `files:` is missing the `name:` property.

**Fix:** Add `name: "unique-identifier"` under each `files:` entry:

```yaml
files:
  - name: "services"          # ← ADD THIS
    file: "data/services/index.json"
```

### Error: `'collections[1]' must have required property 'files' or 'folder'`

**Cause:** Collection is missing either `files:` (single file) or `folder:` (multiple files).

**Fix:** Add one of them:

```yaml
# Single file:
files:
  - name: "services"
    file: "data/services/index.json"

# Multiple files:
folder: "data/services"
```

### Problem: CMS dashboard loads but collections are empty

**Cause:** JSON data files don't exist or have wrong structure.

**Fix:** Verify `data/*.json` files exist and match the field names in `config.yml`.

### Problem: Images broken after CMS edit

**Cause:** JSON paths point to `/images/` but images are in `/uploads/`.

**Fix:** Update all JSON image paths to `/uploads/filename.webp` and ensure files exist in `uploads/`.

### Problem: Invite link goes to homepage, no password form

**Cause:** Missing invite token redirect script in `index.html` `<head>`.

**Fix:** Add the Phase 10 redirect script.

### Problem: Decap CMS scripts not loading

**Cause:** `admin/index.html` missing Decap CMS CDN links.

**Fix:** Verify these lines are present:

```html
<link rel="stylesheet" href="https://unpkg.com/decap-cms@^3.0.0/dist/decap-cms.css" />
<script src="https://unpkg.com/decap-cms@^3.0.0/dist/decap-cms.js"></script>
```

---

## 14. Phase 14 — Client Workflow (After Setup)

1. **Receive invite email** → clicks activation link
2. **Set password** → redirected to `/admin/` after login
3. **Login** at `https://yoursite.netlify.app/admin/`
4. **Dashboard opens** showing collections: Hero, Services, Doctors, Gallery
5. **Edit content:** Change text, swap images, add/delete items
6. **Click Save or Publish** → Decap CMS commits to GitHub via Git Gateway
7. **Netlify rebuilds** (~20 seconds) → site updates with new content

---

## 15. Complete File Reference

### File Summary

| File | Purpose | Key Content |
|------|---------|-------------|
| `admin/config.yml` | CMS blueprint | Backend repo, collections, fields, widgets |
| `admin/index.html` | Identity login panel | Netlify Identity widget + Decap CMS core |
| `assets/js/main.js` | Fetch + render engine | Cache-buster, defensive parsing, DOM injection |
| `data/hero.json` | Hero content | Single image path |
| `data/services/index.json` | Services list | Array of service objects |
| `data/doctors/index.json` | Doctors list | Array of doctor objects |
| `data/gallery/index.json` | Gallery list | Array of gallery image objects |
| `uploads/` | Media folder | All images (initial + client uploads) |
| `index.html` | Homepage | Target containers + invite redirect script |
| `styles.css` | Styles | Dynamic grid (`auto-fit`, `minmax`) |

### Code Snippets for Quick Reference

**Cache-buster fetch:**
```javascript
fetch(`${path}?nocache=${new Date().getTime()}`)
```

**Defensive array render:**
```javascript
const items = data && data.services ? data.services : [];
if (!Array.isArray(items)) return;
target.innerHTML = items.map(item => `...`).join('');
```

**Invite token redirect:**
```javascript
if (hash.indexOf("invite_token=") !== -1) {
  window.location.replace("/admin/" + hash);
}
```

**Dynamic grid:**
```css
grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
```

---

## End of Guide

Use this document as your reference template for any Decap CMS + Netlify Identity implementation. Copy the structure, update the repo name in `config.yml`, adjust collection fields for your client's content needs, and follow the Netlify deployment steps.
