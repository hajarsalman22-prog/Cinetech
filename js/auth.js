function requireAuth() {
    return true;
}

const loginModal = document.getElementById('login-modal');
const tabLogin = document.getElementById('tab-login');
const tabRegister = document.getElementById('tab-register');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const messageEl = document.getElementById('message');



function openLoginModal(isRegister = false) {
    loginModal.classList.remove('hidden');
    loginModal.classList.add('flex');
    if (isRegister) showRegister(); else showLogin();
}

function closeLoginModal() {
    loginModal.classList.add('hidden');
    loginModal.classList.remove('flex');
}

function showLogin() {
    tabLogin.className = "flex-1 py-2 text-sm font-bold rounded-lg transition-all bg-white shadow-sm text-blue-600";
    tabRegister.className = "flex-1 py-2 text-sm font-bold rounded-lg transition-all text-gray-500 hover:text-blue-600";
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    document.getElementById('modal-user-title').innerText = "Bon retour !";
}

function showRegister() {
    tabRegister.className = "flex-1 py-2 text-sm font-bold rounded-lg transition-all bg-white shadow-sm text-green-600";
    tabLogin.className = "flex-1 py-2 text-sm font-bold rounded-lg transition-all text-gray-500 hover:text-blue-600";
    registerForm.classList.remove('hidden');
    loginForm.classList.add('hidden');
    document.getElementById('modal-user-title').innerText = "Bienvenue !";
}

tabLogin.onclick = showLogin;
tabRegister.onclick = showRegister;

function logout() {
    localStorage.removeItem('cinetech_currentUser');
    window.location.reload();
}

window.logout = logout;

function showMessage(text, isError = false) {
    messageEl.innerText = text;
    messageEl.className = `mt-4 text-center text-sm font-bold ${isError ? 'text-red-500' : 'text-green-600'}`;
    messageEl.classList.remove('hidden');
}

window.openLoginModal = openLoginModal;

function toggleMobileMenu() {
    const menu = document.getElementById('mobile-menu');
    if (menu) menu.classList.toggle('hidden');
}
window.toggleMobileMenu = toggleMobileMenu;

function toggleAdminSidebar() {
    const sidebar = document.getElementById('admin-sidebar');
    if (sidebar) {
        sidebar.classList.toggle('-translate-x-full');
    }
}
window.toggleAdminSidebar = toggleAdminSidebar;

function updateUIAuth() {
    const user = JSON.parse(localStorage.getItem('cinetech_currentUser'));
    const authBtns = document.getElementById('auth-buttons');
    const mobileAuthBtns = document.getElementById('mobile-auth-buttons');
    const userProfile = document.getElementById('user-profile');

    const favLink = document.getElementById('nav-favorites');
    const favMobile = document.getElementById('nav-favorites-mobile');
    const adminLink = document.getElementById('nav-admin');
    const adminMobile = document.getElementById('nav-admin-mobile');

    if (user) {
        if (authBtns) authBtns.classList.add('hidden');
        if (mobileAuthBtns) mobileAuthBtns.classList.add('hidden');
        if (userProfile) userProfile.classList.remove('hidden');
        document.getElementById('nav-username').innerText = user.username;

        const avatarColor = user.avatarColor || 'blue';
        const navAvatar = document.getElementById('nav-avatar');
        navAvatar.innerText = user.username.charAt(0).toUpperCase();
        navAvatar.className = `w-10 h-10 rounded-full bg-gradient-to-br from-${avatarColor}-400 to-${avatarColor}-600 flex items-center justify-center font-bold border-2 border-white shadow-md hover:ring-2 hover:ring-${avatarColor}-100 transition-all cursor-pointer text-white`;

        const roleEl = document.getElementById('nav-role');
        if (roleEl) {
            roleEl.innerText = user.role === 'admin' ? 'Administrateur' : "Membre";
            roleEl.className = "text-[10px] text-slate-400 font-bold uppercase tracking-wider";
        }

        if (favLink) favLink.classList.remove('hidden');
        if (favMobile) favMobile.classList.remove('hidden');

        if (user.role === 'admin') {
            if (adminLink) adminLink.classList.remove('hidden');
            if (adminMobile) adminMobile.classList.remove('hidden');
        } else {
            if (adminLink) adminLink.classList.add('hidden');
            if (adminMobile) adminMobile.classList.add('hidden');
        }
    } else {
        if (authBtns) authBtns.classList.remove('hidden');
        if (mobileAuthBtns) mobileAuthBtns.classList.remove('hidden');
        if (userProfile) userProfile.classList.add('hidden');
        if (favLink) favLink.classList.add('hidden');
        if (favMobile) favMobile.classList.add('hidden');
        if (adminLink) adminLink.classList.add('hidden');
        if (adminMobile) adminMobile.classList.add('hidden');
    }
}


const originalNavigateTo = window.navigateTo;
window.navigateTo = function (section) {
    const user = JSON.parse(localStorage.getItem('cinetech_currentUser'));
    const isAdminSection = ['dashboard', 'films', 'directors', 'users'].includes(section);

    if ((section === 'favorites' || section === 'profile') && !user) {
        openLoginModal();
        return;
    }

    if (isAdminSection && (!user || user.role !== 'admin')) {
        alert('Accès réservé aux administrateurs');
        navigateTo('catalog');
        return;
    }

    document.querySelectorAll('.page-section').forEach(s => s.classList.add('hidden'));

    const target = document.getElementById(`section-${section}`);
    if (target) target.classList.remove('hidden');

    if (user && user.role === 'admin') {
        document.querySelectorAll('.sidebar-nav-link').forEach(l => {
            l.classList.remove('bg-blue-600', 'text-white');
            l.classList.add('text-slate-300');
        });
        const sidebarLink = document.getElementById(`sidebar-nav-${section}`);
        if (sidebarLink) {
            sidebarLink.classList.add('bg-blue-600', 'text-white');
            sidebarLink.classList.remove('text-slate-300');
        }
    } else {
        document.querySelectorAll('.nav-link').forEach(l => {
            l.classList.remove('text-blue-600');
            l.classList.add('text-slate-600');
        });
        const activeLink = document.getElementById(`nav-${section}`);
        if (activeLink) {
            activeLink.classList.add('text-blue-600');
            activeLink.classList.remove('text-slate-600');
        }
    }

    const mainHero = document.getElementById('main-hero');
    const mainContent = document.querySelector('main');
    const mainNav = document.getElementById('main-nav');
    const adminSidebar = document.getElementById('admin-sidebar');
    const adminMobileHeader = document.getElementById('admin-mobile-header');

    if (section === 'catalog') {
        if (mainHero) mainHero.classList.remove('hidden');

        if (user && user.role === 'admin') {
            adminSidebar.classList.add('hidden');
            adminMobileHeader.classList.add('hidden');
            mainNav.classList.remove('hidden');
            mainContent.classList.remove('lg:ml-64');
            mainContent.classList.add('max-w-7xl', 'mx-auto');
        }
    } else {
        if (mainHero) mainHero.classList.add('hidden');

        if (user && user.role === 'admin' && isAdminSection) {
            adminSidebar.classList.remove('hidden');
            adminMobileHeader.classList.remove('hidden');
            mainNav.classList.add('hidden');
            mainContent.classList.add('lg:ml-64', 'pt-20', 'lg:pt-10');
            mainContent.classList.remove('max-w-7xl', 'mx-auto');

            adminSidebar.classList.add('-translate-x-full');
        } else {
            if (adminSidebar) adminSidebar.classList.add('hidden');
            if (adminMobileHeader) adminMobileHeader.classList.add('hidden');
            if (mainNav) mainNav.classList.remove('hidden');
            if (mainContent) {
                mainContent.classList.remove('lg:ml-64', 'pt-20', 'lg:pt-10');
                mainContent.classList.add('max-w-7xl', 'mx-auto');
            }
        }
    }

    if (section === 'favorites') {
        renderFavorites();
    }
    if (section === 'catalog') {
        renderCatalog();
    }
    if (section === 'users') {
        renderUsers();
    }
    if (section === 'films') {
        renderAdminFilms();
    }
    if (section === 'directors') {
        renderDirectors();
    }
    if (section === 'dashboard') {
        renderAdminDashboard();
    }
    if (section === 'profile') {
        renderProfile();
    }
};

registerForm.onsubmit = async (e) => {
    e.preventDefault();
    const username = document.getElementById('reg-username').value.trim();
    const password = document.getElementById('reg-password').value.trim();

    let users = [];
    try {
        users = JSON.parse(localStorage.getItem('cinetech_users')) || [];
    } catch (err) {
        users = [];
    }

    if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
        showMessage("Utilisateur déjà pris", true);
        return;
    }

    const newUser = { id: Date.now(), username, password, role: 'user', createdAt: new Date().toISOString() };
    users.push(newUser);
    localStorage.setItem('cinetech_users', JSON.stringify(users));
    localStorage.setItem('cinetech_currentUser', JSON.stringify(newUser));
    showMessage("Bienvenue chez CineTech !");
    setTimeout(() => window.location.reload(), 1000);
};

loginForm.onsubmit = async (e) => {
    e.preventDefault();
    const username = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value.trim();

    let users = [];
    try {
        users = JSON.parse(localStorage.getItem('cinetech_users')) || [];
    } catch (err) {
        users = [];
    }

    const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);

    if (user) {
        localStorage.setItem('cinetech_currentUser', JSON.stringify(user));
        showMessage("Connexion réussie !");
        setTimeout(() => {
            window.location.reload();
        }, 1000);
    } else {
        showMessage("Identifiants incorrects", true);
    }
};
