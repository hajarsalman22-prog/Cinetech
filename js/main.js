function navigateTo(section) {
    document.querySelectorAll('.page-section').forEach(s => s.classList.add('hidden'));
    const targetSection = document.getElementById(`section-${section}`);
    if (targetSection) targetSection.classList.remove('hidden');

    const titleEl = document.getElementById('page-title');
    if (titleEl) {
        const titles = {
            dashboard: "Tableau de bord",
            films: "Gestion des Films",
            directors: "Gestion des Réalisateurs",
            catalog: "Catalogue de Films",
            favorites: "Mes Favoris",
            users: "Gestion Utilisateurs"
        };
        titleEl.innerText = titles[section] || "CineTech";
    }

    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('bg-blue-600', 'text-white');
        link.classList.add('text-slate-300', 'hover:bg-slate-800');
    });
    const activeLink = document.getElementById(`nav-${section}`);
    if (activeLink) {
        activeLink.classList.add('bg-blue-600', 'text-white');
        activeLink.classList.remove('text-slate-300', 'hover:bg-slate-800');
    }

    if (section === 'users') renderUsers();
    if (section === 'films') renderAdminFilms();
    if (section === 'directors') renderDirectors();
    if (section === 'dashboard') renderAdminDashboard();
}


document.addEventListener('DOMContentLoaded', async () => {
    await initUsers();
    updateUIAuth();
    requireAuth();
    initUserStorage();

    renderCatalog();
    renderFavorites();

    const user = getCurrentUser();
    navigateTo('catalog');

    fetchFilmsFromAPI();

    const navItems = ['catalog', 'favs', 'dashboard', 'films', 'directors', 'users'];
    navItems.forEach(item => {
        const el = document.getElementById(`nav-${item}`);
        if (el) {
            el.addEventListener('click', (e) => {
                e.preventDefault();
                navigateTo(item === 'favs' ? 'favorites' : item);
            });
        }
    });

    const filmForm = document.getElementById('film-form');
    if (filmForm) {
        filmForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('film-id').value;
            const customPoster = document.getElementById('film-poster').value;
            const wasExternal = document.getElementById('film-is-external')?.value === 'true';

            const filmData = {
                title: document.getElementById('film-title').value,
                director: document.getElementById('film-director').value,
                year: document.getElementById('film-year').value,
                genre: document.getElementById('film-genre').value,
              poster: customPoster || `https://via.placeholder.com/300x450?text=${encodeURIComponent(document.getElementById('film-title').value)}`,
                rating: parseFloat(document.getElementById('film-rating').value) || 0,
                isExternal: false
            };

            if (id) {
                const existingFilm = films.find(f => f.id === id);
                const localIdx = localFilms.findIndex(f => f.id === id);

                if (localIdx !== -1) {
                    localFilms[localIdx] = { ...localFilms[localIdx], ...filmData };
                } else if (wasExternal) {
                    const apiIdx = apiFilms.findIndex(f => f.id === id);
                    if (apiIdx !== -1) {
                        apiFilms.splice(apiIdx, 1);
                        localStorage.setItem('cinetech_api_films', JSON.stringify(apiFilms));
                    }
                    localFilms.unshift({
                        id,
                        ...filmData,
                        overview: existingFilm?.overview || ''
                    });
                }

                saveFilms();
                films = [...localFilms, ...apiFilms];
            } else {
                const newFilm = { id: Date.now().toString(), ...filmData };
                localFilms.unshift(newFilm);
                films.unshift(newFilm);
            }

            saveFilms();
            closeFilmModal();
            renderAdminFilms();
            renderCatalog();
            renderAdminDashboard();
        });
    }

    const directorForm = document.getElementById('director-form');
    if (directorForm) {
        directorForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const oldName = document.getElementById('old-director-name').value;
            const newName = document.getElementById('new-director-name').value.trim();

            if (!oldName || !newName) {
                alert("Veuillez remplir tous les champs");
                return;
            }

            if (oldName !== newName) {
                let updated = false;
                localFilms = localFilms.map(f => {
                    if (f.director === oldName) {
                        updated = true;
                        return { ...f, director: newName };
                    }
                    return f;
                });

                if (updated) {
                    saveFilms();
                    films = [...localFilms, ...apiFilms];


                    renderDirectors();
                    renderAdminFilms();
                    renderCatalog();
                    renderAdminDashboard();
                }
            }
            closeDirectorModal();
        });
    }

    const adminSearchInputs = [
        { id: 'search-film', section: 'films' },
        { id: 'catalog-search', section: 'catalog' },
        { id: 'favs-search', section: 'favorites' },
        { id: 'search-director', section: 'directors' },
        { id: 'search-user', section: 'users' }
    ];

    adminSearchInputs.forEach(config => {
        const input = document.getElementById(config.id);
        if (input) {
            input.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();

                if (config.section === 'catalog' || config.section === 'favorites') {
                    const selector = config.section === 'catalog' ? '#catalog-grid > div' : '#favs-table-body tr';
                    const items = document.querySelectorAll(selector);
                    items.forEach(item => {
                        const text = item.innerText.toLowerCase();
                        item.style.display = text.includes(term) ? '' : 'none';
                    });
                } else if (config.section === 'films') {
                    const rows = document.querySelectorAll('#films-table-body tr');
                    rows.forEach(row => {
                        const text = row.innerText.toLowerCase();
                        row.style.display = text.includes(term) ? '' : 'none';
                    });
                } else if (config.section === 'directors') {
                    const cards = document.querySelectorAll('#directors-list > div');
                    cards.forEach(card => {
                        const name = card.querySelector('h4')?.innerText.toLowerCase() || "";
                        card.style.display = name.includes(term) ? '' : 'none';
                    });
                } else if (config.section === 'users') {
                    const rows = document.querySelectorAll('#users-table-body tr');
                    rows.forEach(row => {
                        const text = row.innerText.toLowerCase();
                        row.style.display = text.includes(term) ? '' : 'none';
                    });
                }
            });
        }
    });
});
