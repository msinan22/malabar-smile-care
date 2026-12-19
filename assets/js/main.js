async function fetchJson(path) {
    const response = await fetch(`${path}?nocache=${new Date().getTime()}`);
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${path}`);
    return await response.json();
}

function renderHero(data) {
    const target = document.getElementById('hero-media-target');
    if (!target || !data) return;
    const image = data.image || '';
    target.innerHTML = `
        <div class="img-placeholder hero-img-box">
            <img src="${image}" alt="Malabar Smile Care reception" loading="lazy">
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
