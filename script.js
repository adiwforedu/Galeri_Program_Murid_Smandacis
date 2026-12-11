// Konfigurasi Firebase Anda
// ⚠️ PASTIKAN MENGGANTI INI DENGAN CONFIG FIREBASE SEKOLAH ANDA ⚠️
const firebaseConfig = {
  apiKey: "AIzaSyBty_UirBiOCf_crELfvaVXS3e1xcH4nIQ",
  authDomain: "galeri-program-murid.firebaseapp.com",
  databaseURL: "https://galeri-program-murid-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "galeri-program-murid",
  storageBucket: "galeri-program-murid.firebasestorage.app",
  messagingSenderId: "586684582158",
  appId: "1:586684582158:web:84d8ba42fb3423c8bb2f5f"
};

// Inisialisasi Firebase
let database;
try {
    firebase.initializeApp(firebaseConfig);
    database = firebase.database();
} catch (e) {
    console.error("Firebase Init Error:", e);
}

let apps = [];
let isAdmin = false;
let searchQuery = '';
let portalTheme = { primary: '#007aff', header: '#0f172a' };

// Elemen DOM
const appsContainer = document.getElementById('apps-container');
const btnAdminToggle = document.getElementById('btn-admin-toggle');
const btnAdminSettings = document.getElementById('btn-admin-settings');
const clockDisplay = document.getElementById('clock-display');
const passwordModal = document.getElementById('password-modal');
const appFormModal = document.getElementById('app-form-modal');
const deleteModal = document.getElementById('delete-modal');
const portalView = document.getElementById('portal-view');
const viewerView = document.getElementById('viewer-view');
const appIframe = document.getElementById('app-iframe');
const viewerTitle = document.getElementById('viewer-title');
const themeToggle = document.getElementById('theme-toggle');
const searchInput = document.getElementById('app-search-input');
const btnClearSearch = document.getElementById('btn-clear-search');
const searchEmptyState = document.getElementById('search-empty-state');

function init() {
    if (searchInput) {
        searchInput.value = '';
        searchQuery = '';
        setTimeout(() => {
            if (!searchQuery && searchInput.value) {
                searchInput.value = '';
            }
        }, 150);
    }
    loadGlobalTheme();
    initTheme();
    startClock();
    setupEventListeners();
    loadGlobalSettings();
    
    // Tampilkan animasi loading
    appsContainer.innerHTML = '<div style="color: #ffffff; text-align: center; grid-column: 1/-1; margin-top: 2rem;"><i class="fa-solid fa-spinner fa-spin fa-2x"></i><p class="mt-3" style="opacity:0.8">Menyambungkan ke database...</p></div>';
    
    setTimeout(loadApps, 400);
}

function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.25s ease';
        setTimeout(() => toast.remove(), 250);
    }, 3000);
}

function loadApps() {
    if (!database || firebaseConfig.databaseURL.includes("dummy-preview-only")) {
        showFirebaseError();
        return;
    }
    
    const appsRef = database.ref('apps');
    appsRef.on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            apps = Object.keys(data).map(key => ({
                id: key,
                ...data[key]
            }));
            apps.sort((a, b) => {
                const orderA = a.order !== undefined ? a.order : 999;
                const orderB = b.order !== undefined ? b.order : 999;
                if (orderA === orderB) return a.id.localeCompare(b.id);
                return orderA - orderB;
            });
            renderApps();
        } else {
            apps = [
                { id: 'app-1', name: 'Pembentukan Karakter Gapura Panca Waluya', url: 'https://example.com/gapura', icon: 'fa-solid fa-hands-holding-child', color: '#f59e0b' },
                { id: 'app-2', name: 'Nadi Hijau', url: 'https://example.com/nadihijau', icon: 'fa-solid fa-leaf', color: '#10b981' },
                { id: 'app-3', name: 'Inklusif', url: 'https://example.com/inklusif', icon: 'fa-solid fa-users-rays', color: '#3b82f6' },
                { id: 'app-4', name: 'Perpustakaan', url: 'https://example.com/perpus', icon: 'fa-solid fa-book-open', color: '#8b5cf6' }
            ];
            renderApps();
        }
    }, (error) => {
        console.error("Firebase error: ", error);
        showFirebaseError();
    });
}

function showFirebaseError() {
    apps = [
        { id: 'app-1', name: 'Pembentukan Karakter Gapura Panca Waluya', url: '#', icon: 'fa-solid fa-hands-holding-child', color: '#f59e0b' },
        { id: 'app-2', name: 'Nadi Hijau', url: '#', icon: 'fa-solid fa-leaf', color: '#10b981' },
        { id: 'app-3', name: 'Inklusif', url: '#', icon: 'fa-solid fa-users-rays', color: '#3b82f6' }
    ];
    
    appsContainer.innerHTML = `
        <div style="background: rgba(239, 68, 68, 0.15); border: 1px solid #ef4444; color: #ffffff; padding: 1rem; border-radius: 16px; text-align: center; grid-column: 1/-1; margin-bottom: 1rem;">
            <b><i class="fa-solid fa-triangle-exclamation"></i> Menunggu Konfigurasi Firebase</b><br>
            <span style="font-size:0.85rem">Aplikasi saat ini menampilkan data sementara (preview).</span>
        </div>
    `;
    renderApps(true);
}

function loadGlobalTheme() {
    const stored = localStorage.getItem('school_portal_colors');
    if (stored) portalTheme = JSON.parse(stored);
    applyGlobalTheme();
}

function loadGlobalSettings() {
    if (!database || firebaseConfig.databaseURL.includes("dummy-preview-only")) return;
    
    database.ref('settings/header').on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            if (data.title) {
                const titleEl = document.getElementById('header-title-text');
                const isEditing = titleEl.innerHTML.includes('fa-pen');
                titleEl.innerHTML = data.title + (isEditing ? ' <i class="fa-solid fa-pen" style="font-size: 0.8rem; margin-left: 0.5rem; opacity: 0.7;"></i>' : '');
            }
            if (data.desc) document.getElementById('header-desc-text').textContent = data.desc;
        }
    });

    database.ref('settings/footer').on('value', (snapshot) => {
        const data = snapshot.val();
        if (data && data.text) {
            const footer = document.getElementById('footer-text');
            if (footer) footer.innerHTML = data.text;
        }
    });

    database.ref('settings/theme').on('value', (snapshot) => {
        const data = snapshot.val();
        if (data) {
            portalTheme = { ...portalTheme, ...data };
            applyGlobalTheme();
        }
    });
}

function applyGlobalTheme() {
    document.documentElement.style.setProperty('--primary', portalTheme.primary || '#007aff');
    document.documentElement.style.setProperty('--header-bg', portalTheme.header || '#0f172a');

    const brandLogo = document.getElementById('brand-logo-img');
    if (brandLogo) {
        brandLogo.src = portalTheme.logoImage || 'logo-smandacis.png';
    }
    
    const bgContainer = document.getElementById('app-bg-container');
    const bgImage = document.getElementById('app-bg-image');
    if (bgContainer && bgImage) {
        if (portalTheme.bgImage) {
            bgImage.style.backgroundImage = `url(${portalTheme.bgImage})`;
            let posX = portalTheme.bgPosX !== undefined ? portalTheme.bgPosX : 50;
            let posY = portalTheme.bgPosY !== undefined ? portalTheme.bgPosY : 0;
            let scale = portalTheme.bgScale !== undefined ? portalTheme.bgScale : 100;
            bgImage.style.backgroundPosition = `${posX}% ${posY}%`;
            bgImage.style.transform = `scale(${scale / 100})`;
            bgContainer.classList.add('has-image');
        } else {
            bgImage.style.backgroundImage = 'none';
            bgContainer.classList.remove('has-image');
        }
    }
}

function initTheme() {
    const savedTheme = localStorage.getItem('school_portal_theme');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    } else {
        document.body.classList.remove('dark-theme');
        themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
    }
}

function startClock() {
    const updateTime = () => {
        const now = new Date();
        const hour = now.getHours();
        const hrs = hour.toString().padStart(2, '0');
        const mins = now.getMinutes().toString().padStart(2, '0');
        clockDisplay.textContent = `${hrs}:${mins}`;
        
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        document.getElementById('date-display').textContent = now.toLocaleDateString('id-ID', options);

        const greetingEl = document.getElementById('greeting-text');
        if (greetingEl) {
            if (hour < 11) greetingEl.textContent = 'Selamat Pagi';
            else if (hour < 15) greetingEl.textContent = 'Selamat Siang';
            else if (hour < 18) greetingEl.textContent = 'Selamat Sore';
            else greetingEl.textContent = 'Selamat Malam';
        }
    };
    updateTime();
    setInterval(updateTime, 60000);
}

function renderDock() {
    if (!appsDock) return;
    appsDock.innerHTML = '';
    const dockApps = apps.slice(0, 4);
    if (dockApps.length === 0) {
        appsDock.parentElement.classList.add('hidden');
        return;
    }
    appsDock.parentElement.classList.remove('hidden');

    dockApps.forEach(app => {
        const dockItem = document.createElement('div');
        dockItem.className = 'dock-item';
        dockItem.style.backgroundColor = app.color || '#3b82f6';
        dockItem.title = app.name;
        dockItem.innerHTML = `<i class="${app.icon || 'fa-solid fa-globe'}"></i>`;
        dockItem.addEventListener('click', () => openApp(app));
        appsDock.appendChild(dockItem);
    });
}

function renderApps(append = false) {
    if (!append) appsContainer.innerHTML = '';

    const countBadge = document.getElementById('app-count-badge');
    if (countBadge) countBadge.textContent = `${apps.length} Program`;

    const query = searchQuery.trim().toLowerCase();
    const filteredApps = query
        ? apps.filter(app => (app.name || '').toLowerCase().includes(query))
        : apps;

    if (searchEmptyState) {
        searchEmptyState.classList.toggle('hidden', filteredApps.length > 0 || isAdmin);
    }

    filteredApps.forEach(app => {
        const item = document.createElement('div');
        item.className = 'app-item';
        item.setAttribute('data-id', app.id);
        
        item.innerHTML = `
            <div class="app-glass">
                ${isAdmin ? `
                    <div class="admin-badge badge-edit" onclick="editApp('${app.id}', event);"><i class="fa-solid fa-pen"></i></div>
                    <div class="admin-badge badge-delete" onclick="deleteApp('${app.id}'); event.stopPropagation();"><i class="fa-solid fa-trash"></i></div>
                ` : ''}
                <div class="app-icon" style="background-color: ${app.color || '#3b82f6'}">
                    <i class="${app.icon || 'fa-solid fa-globe'}"></i>
                </div>
            </div>
            <p class="app-label">${app.name}</p>
        `;
        
        item.addEventListener('click', (e) => {
            if (e.target.closest('.admin-badge')) return;
            if (isAdmin) {
                editApp(app.id, e);
                return;
            }
            openApp(app);
        });
        
        appsContainer.appendChild(item);
    });

    if (isAdmin) {
        const addBtn = document.createElement('div');
        addBtn.className = 'app-item add-app-btn';
        addBtn.setAttribute('data-id', 'add-new-app');
        addBtn.innerHTML = `
            <div class="app-glass" style="border: 2px dashed rgba(255,255,255,0.5); background: rgba(255,255,255,0.1); box-shadow: none;">
                <div class="app-icon" style="background-color: var(--primary);"><i class="fa-solid fa-plus"></i></div>
            </div>
            <p class="app-label">Tambah Aplikasi</p>
        `;
        addBtn.addEventListener('click', () => editApp(null));
        appsContainer.appendChild(addBtn);
    }

    // SortableJS init (hanya saat tidak sedang mencari)
    if (isAdmin && !query && typeof Sortable !== 'undefined') {
        if (window.sortableInstance) window.sortableInstance.destroy();
        window.sortableInstance = new Sortable(appsContainer, {
            animation: 150,
            filter: '.add-app-btn',
            onEnd: function () {
                const itemEls = appsContainer.querySelectorAll('.app-item');
                let updates = {};
                let currentOrder = 0;
                itemEls.forEach((el) => {
                    const id = el.getAttribute('data-id');
                    if (id && id !== 'add-new-app') {
                        updates[`apps/${id}/order`] = currentOrder++;
                    }
                });
                if (database && !firebaseConfig.databaseURL.includes("dummy-preview-only")) {
                    database.ref().update(updates);
                    showToast('Urutan aplikasi diperbarui', 'success');
                }
            }
        });
    } else if (window.sortableInstance) {
        window.sortableInstance.destroy();
        window.sortableInstance = null;
    }
}

function normalizeEmbedUrl(rawUrl) {
    let finalUrl = rawUrl.trim();
    // Auto-convert Looker Studio & Data Studio URLs to embed mode
    if ((finalUrl.includes('lookerstudio.google.com') || finalUrl.includes('datastudio.google.com')) && finalUrl.includes('/reporting/') && !finalUrl.includes('/embed/')) {
        finalUrl = finalUrl.replace('/reporting/', '/embed/reporting/');
    }
    return finalUrl;
}

function openApp(app) {
    if (!app.url || app.url === '#' || app.url.includes('example.com') || app.url.includes('dummy')) {
        document.getElementById('construction-modal').classList.remove('hidden');
        return;
    }

    const finalUrl = normalizeEmbedUrl(app.url);
    const fallbackEl = document.getElementById('iframe-fallback');
    const fallbackLink = document.getElementById('fallback-link');
    const externalBtn = document.getElementById('btn-open-external');
    const viewerTabBtn = document.getElementById('viewer-tab-btn');

    viewerTitle.textContent = app.name;
    if (externalBtn) externalBtn.href = app.url;
    if (fallbackLink) fallbackLink.href = app.url;
    if (viewerTabBtn) viewerTabBtn.href = app.url;
    if (fallbackEl) fallbackEl.classList.add('hidden');

    portalView.classList.add('hidden');
    viewerView.classList.remove('hidden');

    appIframe.onerror = function() {
        if (fallbackEl) fallbackEl.classList.remove('hidden');
    };

    appIframe.src = finalUrl;
}

function updateFormPreview() {
    const iconVal = document.getElementById('form-icon').value || 'fa-solid fa-globe';
    const colorVal = document.getElementById('form-color').value || '#007aff';
    const preview = document.getElementById('form-icon-preview');
    if (preview) {
        preview.style.backgroundColor = colorVal;
        preview.innerHTML = `<i class="${iconVal}"></i>`;
    }
}

function editApp(id, event) {
    if (event) event.stopPropagation();
    
    const app = id ? apps.find(a => a.id === id) : null;
    document.getElementById('form-modal-title').textContent = app ? 'Edit Aplikasi' : 'Tambah Aplikasi';
    document.getElementById('form-id').value = app ? app.id : '';
    document.getElementById('form-name').value = app ? app.name : '';
    document.getElementById('form-url').value = app ? (app.url === '#' ? '' : app.url) : '';
    document.getElementById('form-icon').value = app ? app.icon : 'fa-solid fa-globe';
    const color = app && app.color ? app.color : '#007aff';
    document.getElementById('form-color').value = color;
    const picker = document.getElementById('form-color-picker');
    if (picker && /^#[0-9A-Fa-f]{6}$/.test(color)) picker.value = color;
    
    updateFormPreview();
    document.getElementById('btn-delete-app').classList.toggle('hidden', !app);
    appFormModal.classList.remove('hidden');
}

function deleteApp(id) {
    const app = apps.find(a => a.id === id);
    document.getElementById('delete-app-id').value = id;
    const nameEl = document.getElementById('delete-app-name');
    if (nameEl) nameEl.textContent = app ? app.name : 'ini';
    deleteModal.classList.remove('hidden');
}

function saveAppForm() {
    const id = document.getElementById('form-id').value;
    const newApp = {
        name: document.getElementById('form-name').value || 'Baru',
        url: document.getElementById('form-url').value || '#',
        icon: document.getElementById('form-icon').value || 'fa-solid fa-globe',
        color: document.getElementById('form-color').value || '#007aff'
    };
    
    if (!database || firebaseConfig.databaseURL.includes("dummy-preview-only")) {
        if (id) {
            const idx = apps.findIndex(a => a.id === id);
            if (idx !== -1) {
                newApp.id = id;
                apps[idx] = newApp;
            }
        } else {
            newApp.id = 'app-' + Date.now();
            apps.push(newApp);
        }
        appFormModal.classList.add('hidden');
        renderApps();
        showToast('Aplikasi disimpan (mode preview)', 'success');
        return;
    }

    if (id) {
        newApp.id = id;
        database.ref('apps/' + id).set(newApp);
        showToast('Perubahan aplikasi disimpan', 'success');
    } else {
        const newRef = database.ref('apps').push();
        newApp.id = newRef.key;
        database.ref('apps/' + newRef.key).set(newApp);
        showToast('Aplikasi baru ditambahkan', 'success');
    }
    
    appFormModal.classList.add('hidden');
}

function authenticateAdmin() {
    const email = document.getElementById('admin-email').value;
    const pwd = document.getElementById('admin-password').value;
    
    if (!database || firebaseConfig.databaseURL.includes("dummy-preview-only")) {
        if (pwd === "admin123") {
            enableAdminMode();
        } else {
            showAuthError();
        }
        return;
    }
    
    firebase.auth().signInWithEmailAndPassword(email, pwd)
        .then(() => enableAdminMode())
        .catch((error) => {
            console.error(error);
            showAuthError();
        });
}

function showAuthError() {
    document.getElementById('auth-error').classList.remove('hidden');
    setTimeout(() => document.getElementById('auth-error').classList.add('hidden'), 3000);
}

function enableAdminMode() {
    isAdmin = true;
    passwordModal.classList.add('hidden');
    portalView.classList.add('admin-mode');
    
    btnAdminToggle.innerHTML = `<i class="fa-solid fa-check"></i><span class="btn-label-desktop">Selesai</span>`;
    btnAdminToggle.classList.add('admin-btn-active');
    if (btnAdminSettings) btnAdminSettings.classList.remove('hidden');
    
    const headerTitle = document.getElementById('header-title-text');
    if (!headerTitle.innerHTML.includes('fa-pen')) {
        headerTitle.innerHTML += ' <i class="fa-solid fa-pen" style="font-size: 0.8rem; margin-left: 0.5rem; opacity: 0.7;"></i>';
    }
    
    if (apps.length > 0 && apps[0].id === 'app-1' && database) {
        apps.forEach(app => {
            database.ref('apps/' + app.id).set(app).catch(e => console.error(e));
        });
    }
    
    showToast('Mode Admin aktif', 'success');
    renderApps(); 
}

function openMasterSettings() {
    let cleanTitle = document.getElementById('header-title-text').innerHTML.replace(/ <i class="fa-solid fa-pen".*<\/i>/, '');
    document.getElementById('master-header-title').value = cleanTitle;
    document.getElementById('master-header-desc').value = document.getElementById('header-desc-text').textContent;
    
    const footerEl = document.getElementById('footer-text');
    document.getElementById('master-footer-text').value = footerEl ? footerEl.innerHTML : '';
    
    document.getElementById('master-primary-color').value = portalTheme.primary || '#007aff';
    document.getElementById('master-header-color').value = portalTheme.header || '#0f172a';
    
    if (portalTheme.bgImage) {
        document.getElementById('bg-pos-controls').classList.remove('hidden');
        document.getElementById('master-bg-pos-y').value = portalTheme.bgPosY !== undefined ? portalTheme.bgPosY : 0;
        document.getElementById('master-bg-pos-x').value = portalTheme.bgPosX !== undefined ? portalTheme.bgPosX : 50;
        document.getElementById('master-bg-scale').value = portalTheme.bgScale !== undefined ? portalTheme.bgScale : 100;
    } else {
        document.getElementById('bg-pos-controls').classList.add('hidden');
    }
    
    document.getElementById('master-settings-modal').classList.remove('hidden');
}

function setupEventListeners() {
    // Search Bar Real-Time
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            if (btnClearSearch) btnClearSearch.classList.toggle('hidden', !searchQuery);
            renderApps();
        });
    }
    if (btnClearSearch) {
        btnClearSearch.addEventListener('click', () => {
            searchQuery = '';
            searchInput.value = '';
            btnClearSearch.classList.add('hidden');
            renderApps();
            searchInput.focus();
        });
    }

    // Viewer Back
    document.getElementById('btn-back').addEventListener('click', () => {
        viewerView.classList.add('hidden');
        portalView.classList.remove('hidden');
        appIframe.src = 'about:blank';
    });

    // Admin Toggle
    btnAdminToggle.addEventListener('click', () => {
        if (isAdmin) {
            isAdmin = false;
            try {
                if (window.firebase && firebase.auth && !firebaseConfig.databaseURL.includes("dummy-preview-only")) {
                    firebase.auth().signOut();
                }
            } catch(e) { console.error("SignOut error", e); }
            portalView.classList.remove('admin-mode');
            
            btnAdminToggle.innerHTML = `<i class="fa-solid fa-pen"></i><span class="btn-label-desktop">Admin</span>`;
            btnAdminToggle.classList.remove('admin-btn-active');
            if (btnAdminSettings) btnAdminSettings.classList.add('hidden');
            
            const headerTitle = document.getElementById('header-title-text');
            headerTitle.innerHTML = headerTitle.innerHTML.replace(/ <i class="fa-solid fa-pen".*<\/i>/, '');
            
            showToast('Keluar dari Mode Admin', 'info');
            renderApps();
        } else {
            passwordModal.classList.remove('hidden');
            document.getElementById('admin-password').value = '';
            setTimeout(() => document.getElementById('admin-email').focus(), 100);
        }
    });

    if (btnAdminSettings) {
        btnAdminSettings.addEventListener('click', () => {
            if (isAdmin) openMasterSettings();
        });
    }

    // Edit Header & Tema (Klik Header saat Admin Mode)
    document.querySelector('.header-content').addEventListener('click', () => {
        if (isAdmin) openMasterSettings();
    });

    // Password Modal
    document.getElementById('btn-cancel-password').addEventListener('click', () => {
        passwordModal.classList.add('hidden');
    });
    document.getElementById('btn-submit-password').addEventListener('click', authenticateAdmin);
    document.getElementById('admin-password').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') authenticateAdmin();
    });

    // Form Preview Sync
    document.getElementById('form-icon').addEventListener('input', updateFormPreview);
    document.getElementById('form-color').addEventListener('input', updateFormPreview);
    const colorPicker = document.getElementById('form-color-picker');
    if (colorPicker) {
        colorPicker.addEventListener('input', (e) => {
            document.getElementById('form-color').value = e.target.value;
            updateFormPreview();
        });
    }

    // Master Settings Modal
    document.getElementById('btn-cancel-master').addEventListener('click', () => {
        document.getElementById('master-settings-modal').classList.add('hidden');
    });

    // Image processing for school logo
    const logoFileInput = document.getElementById('master-logo-file');
    if (logoFileInput) {
        logoFileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(event) {
                const img = new Image();
                img.onload = function() {
                    const canvas = document.createElement('canvas');
                    const MAX_SIZE = 200;
                    const scale = Math.min(MAX_SIZE / img.width, MAX_SIZE / img.height, 1);
                    canvas.width = img.width * scale;
                    canvas.height = img.height * scale;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    const dataUrl = canvas.toDataURL('image/png');
                    document.getElementById('master-logo-base64').value = dataUrl;
                    const brandLogo = document.getElementById('brand-logo-img');
                    if (brandLogo) brandLogo.src = dataUrl;
                };
                img.src = event.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    const btnClearLogo = document.getElementById('btn-clear-logo');
    if (btnClearLogo) {
        btnClearLogo.addEventListener('click', () => {
            if (logoFileInput) logoFileInput.value = '';
            document.getElementById('master-logo-base64').value = '';
            const brandLogo = document.getElementById('brand-logo-img');
            if (brandLogo) brandLogo.src = 'logo-smandacis.png';
            showToast('Logo direset ke bawaan (klik Simpan Perubahan)', 'info');
        });
    }

    // Image processing for background
    document.getElementById('master-bg-file').addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 1000;
                const scaleSize = MAX_WIDTH / img.width;
                canvas.width = MAX_WIDTH;
                canvas.height = img.height * scaleSize;
                
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                const dataUrl = canvas.toDataURL('image/jpeg', 0.6);
                document.getElementById('master-bg-base64').value = dataUrl;
                document.getElementById('bg-pos-controls').classList.remove('hidden');
                
                const bgContainer = document.getElementById('app-bg-container');
                const bgImage = document.getElementById('app-bg-image');
                if (bgContainer && bgImage) {
                    bgImage.style.backgroundImage = `url(${dataUrl})`;
                    bgContainer.classList.add('has-image');
                }
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });
    
    // Live preview for background position sliders
    document.getElementById('master-bg-pos-y').addEventListener('input', function(e) {
        const bgImage = document.getElementById('app-bg-image');
        if (bgImage) {
            const x = document.getElementById('master-bg-pos-x').value;
            bgImage.style.backgroundPosition = `${x}% ${e.target.value}%`;
        }
    });
    document.getElementById('master-bg-pos-x').addEventListener('input', function(e) {
        const bgImage = document.getElementById('app-bg-image');
        if (bgImage) {
            const y = document.getElementById('master-bg-pos-y').value;
            bgImage.style.backgroundPosition = `${e.target.value}% ${y}%`;
        }
    });
    document.getElementById('master-bg-scale').addEventListener('input', function(e) {
        const bgImage = document.getElementById('app-bg-image');
        if (bgImage) {
            bgImage.style.transform = `scale(${e.target.value / 100})`;
        }
    });
    
    document.getElementById('btn-clear-bg').addEventListener('click', () => {
        document.getElementById('master-bg-file').value = '';
        document.getElementById('master-bg-base64').value = '';
        document.getElementById('bg-pos-controls').classList.add('hidden');
        const bgContainer = document.getElementById('app-bg-container');
        const bgImage = document.getElementById('app-bg-image');
        if (bgContainer && bgImage) {
            bgImage.style.backgroundImage = 'none';
            bgImage.style.backgroundPosition = 'top center';
            bgImage.style.transform = 'scale(1)';
            bgContainer.classList.remove('has-image');
            
            document.getElementById('master-bg-pos-y').value = 0;
            document.getElementById('master-bg-pos-x').value = 50;
            document.getElementById('master-bg-scale').value = 100;
        }
        showToast('Foto latar dihapus (klik Simpan Perubahan)', 'info');
    });

    document.getElementById('btn-submit-master').addEventListener('click', () => {
        const title = document.getElementById('master-header-title').value || 'Galeri Program Murid';
        const desc = document.getElementById('master-header-desc').value || 'Kumpulan akses cepat...';
        const footerText = document.getElementById('master-footer-text').value || '&copy; 2026 Smandacis';
        
        portalTheme.primary = document.getElementById('master-primary-color').value;
        portalTheme.header = document.getElementById('master-header-color').value;
        const newLogo = document.getElementById('master-logo-base64') ? document.getElementById('master-logo-base64').value : undefined;
        if (newLogo !== undefined) {
            portalTheme.logoImage = newLogo === '' ? null : newLogo;
        }
        const newBg = document.getElementById('master-bg-base64').value;
        if (newBg !== undefined) {
            if (newBg === '') {
                portalTheme.bgImage = null;
                portalTheme.bgPosY = 0;
                portalTheme.bgPosX = 50;
                portalTheme.bgScale = 100;
            } else {
                portalTheme.bgImage = newBg;
            }
        }
        portalTheme.bgPosY = parseInt(document.getElementById('master-bg-pos-y').value) || 0;
        portalTheme.bgPosX = parseInt(document.getElementById('master-bg-pos-x').value) || 50;
        portalTheme.bgScale = parseInt(document.getElementById('master-bg-scale').value) || 100;
        
        localStorage.setItem('school_portal_colors', JSON.stringify(portalTheme));
        applyGlobalTheme();
        
        if (database && !firebaseConfig.databaseURL.includes("dummy-preview-only")) {
            Promise.all([
                database.ref('settings/header').set({ title, desc }),
                database.ref('settings/footer').set({ text: footerText }),
                database.ref('settings/theme').set(portalTheme)
            ]).then(() => {
                document.getElementById('header-title-text').innerHTML = title + ' <i class="fa-solid fa-pen" style="font-size: 0.8rem; margin-left: 0.5rem; opacity: 0.7;"></i>';
                document.getElementById('master-settings-modal').classList.add('hidden');
                showToast('Pengaturan global berhasil disimpan', 'success');
            }).catch(e => showToast("Gagal menyimpan: " + e.message, 'error'));
        } else {
            document.getElementById('header-title-text').innerHTML = title + ' <i class="fa-solid fa-pen" style="font-size: 0.8rem; margin-left: 0.5rem; opacity: 0.7;"></i>';
            document.getElementById('header-desc-text').textContent = desc;
            const footerEl = document.getElementById('footer-text');
            if (footerEl) footerEl.innerHTML = footerText;
            document.getElementById('master-settings-modal').classList.add('hidden');
            showToast('Pengaturan disimpan (mode preview)', 'success');
        }
    });

    document.getElementById('btn-logout-admin').addEventListener('click', () => {
        document.getElementById('master-settings-modal').classList.add('hidden');
        document.getElementById('btn-admin-toggle').click();
    });

    // Form Modal Apps
    document.getElementById('btn-cancel-form').addEventListener('click', () => {
        appFormModal.classList.add('hidden');
    });
    document.getElementById('btn-submit-form').addEventListener('click', saveAppForm);
    document.getElementById('btn-delete-app').addEventListener('click', () => {
        appFormModal.classList.add('hidden');
        const id = document.getElementById('form-id').value;
        deleteApp(id);
    });

    // Delete Modal
    document.getElementById('btn-cancel-delete').addEventListener('click', () => {
        deleteModal.classList.add('hidden');
    });
    document.getElementById('btn-confirm-delete').addEventListener('click', () => {
        const id = document.getElementById('delete-app-id').value;
        if (!database || firebaseConfig.databaseURL.includes("dummy-preview-only")) {
            apps = apps.filter(a => a.id !== id);
            renderApps();
        } else {
            database.ref('apps/' + id).remove();
        }
        deleteModal.classList.add('hidden');
        showToast('Aplikasi berhasil dihapus', 'success');
    });

    // Construction Close
    document.getElementById('btn-close-construction').addEventListener('click', () => {
        document.getElementById('construction-modal').classList.add('hidden');
    });

    // Theme Toggle
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('school_portal_theme', isDark ? 'dark' : 'light');
        themeToggle.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
    });

    // Mobile Bottom Navigation
    const mobHome = document.getElementById('mob-nav-home');
    const mobSearch = document.getElementById('mob-nav-search');
    const mobTheme = document.getElementById('mob-nav-theme');
    const mobAdmin = document.getElementById('mob-nav-admin');

    if (mobHome) {
        mobHome.addEventListener('click', () => {
            if (searchInput && searchInput.value) {
                searchQuery = '';
                searchInput.value = '';
                if (btnClearSearch) btnClearSearch.classList.add('hidden');
                renderApps();
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }
    if (mobSearch && searchInput) {
        mobSearch.addEventListener('click', () => {
            searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setTimeout(() => searchInput.focus(), 250);
        });
    }
    if (mobTheme) {
        mobTheme.addEventListener('click', () => themeToggle.click());
    }
    if (mobAdmin) {
        mobAdmin.addEventListener('click', () => btnAdminToggle.click());
    }
}

init();