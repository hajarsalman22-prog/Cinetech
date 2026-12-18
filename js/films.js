let localFilms = JSON.parse(localStorage.getItem('cinetech_films')) || [];
let apiFilms = JSON.parse(localStorage.getItem('cinetech_api_films')) || [];
let films = [...localFilms, ...apiFilms];

async function fetchFilmsFromAPI() {
    const cachedApiFilms = localStorage.getItem('cinetech_api_films');

    if (cachedApiFilms) {
        apiFilms = JSON.parse(cachedApiFilms);
        films = [...localFilms, ...apiFilms];
        renderCatalog();
        renderFavorites();
        if (document.getElementById('section-films')) renderAdminFilms();
        return;
    }

    const apiURL = 'https://ghibliapi.vercel.app/films';
    try {
        const response = await fetch(apiURL);
        if (!response.ok) throw new Error('Network response was not ok');
        const ghibliFilms = await response.json();

        apiFilms = ghibliFilms.map(m => ({
            id: m.id,
            title: m.title || m.original_title,
            poster: m.image || m.movie_banner || 'https://via.placeholder.com/300x450?text=Studio+Ghibli',
            year: m.release_date || 'N/A',
            genre: 'Animation/Fantasy',
            director: m.director || 'Unknown',
            rating: parseFloat(m.rt_score) / 10 || 8.5,
            overview: m.description || 'A beautiful Studio Ghibli film.',
            isExternal: true
        }));

        localStorage.setItem('cinetech_api_films', JSON.stringify(apiFilms));

        films = [...localFilms, ...apiFilms];
        renderCatalog();
        renderFavorites();
        if (document.getElementById('section-films')) renderAdminFilms();
    } catch (error) {
        films = [...localFilms];
        renderCatalog();
        renderFavorites();
        if (document.getElementById('section-films')) renderAdminFilms();
    }
}
function saveFilms() {
    localStorage.setItem('cinetech_films', JSON.stringify(localFilms));
}

function renderAdminFilms() {
    const tbody = document.getElementById('films-table-body');
    if (!tbody) return;

    tbody.innerHTML = "";

    films.forEach(film => {
        tbody.innerHTML += `
         <tr onclick="showMovieDetail('${film.id}')" class="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer group">
             <td class="p-3"><img src="${film.poster}" class="w-10 h-14 object-cover rounded shadow-sm group-hover:scale-105 transition-transform" onerror="this.src='https://via.placeholder.com/100x150?text=X'"></td>
             <td class="p-3 font-medium text-gray-900">${film.title}</td>
             <td class="p-3 text-gray-500">${film.director}</td>
             <td class="p-3 text-gray-500">${film.year}</td>
             <td class="p-3 text-gray-500">${film.genre}</td>
             <td class="p-3 text-blue-600 font-bold">★ ${getAverageRating(film.id)}</td>
             <td class="p-3">
                 <span class="text-xs px-2 py-1 rounded ${film.isExternal ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'} font-bold">
                     ${film.isExternal ? 'API' : 'LOCAL'}
                 </span>
             </td>
             <td class="p-3 text-center" onclick="event.stopPropagation()">
                 <div class="flex justify-center gap-1">
                     <button onclick="editFilm('${film.id}')" class="text-blue-400 hover:text-blue-600 p-2" title="${film.isExternal ? 'Éditer (convertira en film local)' : 'Éditer'}">
                         <i class="fas fa-edit"></i>
                     </button>
                     <button onclick="deleteFilm('${film.id}')" class="text-red-400 hover:text-red-600 p-2" title="${film.isExternal ? 'Masquer ce film' : 'Supprimer'}">
                         <i class="fas fa-trash-alt"></i>
                     </button>
                 </div>
             </td>
         </tr>
         `;
    });
}


function openFilmModal() {
    const modal = document.getElementById('film-modal');
    if (modal) {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
}

function prepareAddFilm() {
    document.getElementById('modal-title').innerText = "Ajouter un Film";
    document.getElementById('film-form').reset();
    document.getElementById('film-id').value = "";
    document.getElementById('film-rating').value = 0;
    const display = document.getElementById('film-rating-display');
    if (display) display.innerText = "unrated";
    document.getElementById('film-is-external').value = 'false';
    openFilmModal();
}

window.prepareAddFilm = prepareAddFilm;

function closeFilmModal() {
    const modal = document.getElementById('film-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function deleteFilm(id) {
    const film = films.find(f => f.id === id);
    if (!film) return;

    const confirmMsg = film.isExternal ? "Masquer ce film API du catalogue ?" : "Supprimer ce film local ?";
    if (!confirm(confirmMsg)) return;

    if (film.isExternal) {
        apiFilms = apiFilms.filter(f => f.id != id);
        localStorage.setItem('cinetech_api_films', JSON.stringify(apiFilms));
    } else {
        localFilms = localFilms.filter(f => f.id != id);
        saveFilms();
    }

    films = [...localFilms, ...apiFilms];
    renderAdminFilms();
    renderCatalog();
    renderAdminDashboard();
}

window.openFilmModal = openFilmModal;
window.closeFilmModal = closeFilmModal;
window.deleteFilm = deleteFilm;


function renderCatalog() {
    const grid = document.getElementById('catalog-grid');
    if (!grid) return;

    if (films.length === 0) {
        grid.innerHTML = '<div class="col-span-full text-center py-10"><i class="fas fa-spinner fa-spin text-3xl text-blue-500"></i><p class="mt-2 text-gray-500">Chargement des films...</p></div>';
        return;
    }

    const favs = getFavorites();
    const currentUser = getCurrentUser();
    const isAdmin = currentUser && currentUser.role === 'admin';
    grid.innerHTML = "";

    films.forEach(film => {
        const isFav = favs.includes(film.id);
        const avgRating = getAverageRating(film.id);

        grid.innerHTML += `
         <div onclick="showMovieDetail('${film.id}')" class="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden group hover:shadow-2xl transition-all duration-300 relative cursor-pointer">
             <div class="relative overflow-hidden aspect-[2/3]">
                 <img src="${film.poster}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" onerror="this.src='https://via.placeholder.com/300x450?text=No+Poster'">
                 <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                      <p class="text-white text-xs line-clamp-3">${film.overview || ''}</p>
                 </div>
                 <button onclick="event.stopPropagation(); toggleFavorite('${film.id}')"
                     class="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 backdrop-blur shadow-md flex items-center justify-center transition-all hover:scale-110 hover:bg-white active:scale-95 z-10">
                     <i class="${isFav ? 'fas text-red-500' : 'far text-gray-400'} fa-heart"></i>
                 </button>
             </div>
             <div class="p-4">
                 <div class="flex justify-between items-start mb-1">
                     <h4 class="font-bold text-gray-900 truncate flex-1 pr-2">${film.title}</h4>
                     <span class="text-blue-600 font-semibold text-sm">★ ${avgRating}</span>
                 </div>
                 <p class="text-[11px] font-bold text-blue-500/80 uppercase mb-1">${film.director}</p>
                 <p class="text-xs text-gray-500">${film.genre} • ${film.year}</p>
             </div>
         </div>
         `;
    });
}


function showMovieDetail(id) {
    const film = films.find(f => f.id === id);
    if (!film) return;

    const modal = document.getElementById('movie-detail-modal');
    const content = document.getElementById('movie-detail-content');
    if (!modal || !content) return;

    content.innerHTML = `
         <div class="md:w-1/3">
             <img src="${film.poster}" class="w-full h-full object-cover rounded-t-2xl md:rounded-l-2xl md:rounded-tr-none" onerror="this.src='https://via.placeholder.com/400x600?text=No+Poster'">
         </div>
         <div class="md:w-2/3 p-8 flex flex-col justify-center">
             <div class="mb-4">
                 <span class="px-3 py-1 bg-blue-100 text-blue-600 rounded-full text-sm font-bold uppercase tracking-wider">${film.genre}</span>
                 <span class="ml-3 text-gray-400 font-medium">${film.year}</span>
             </div>
             <h2 class="text-4xl font-black text-gray-900 mb-2">${film.title}</h2>
             <p class="text-blue-600 font-bold mb-2 flex items-center gap-2">
                 <i class="fas fa-star text-yellow-500"></i> Note Moyenne: <span id="detail-rating-value">${getAverageRating(film.id)}</span> / 10
             </p>
            
             <!-- Star Rating System -->
             <div class="flex items-center gap-1 mb-6" id="star-rating-container">
                 <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">Votre Note :</span>
                 <div class="flex flex-row-reverse">
                     ${[10, 9, 8, 7, 6, 5, 4, 3, 2, 1].map(i => {
        const userScore = getUserRating(film.id);
        return `
                         <input type="radio" id="star${i}-${film.id}" name="rating" value="${i}" class="hidden peer" ${Math.round(userScore) === i ? 'checked' : ''} />
                         <label for="star${i}-${film.id}" onclick="rateMovie('${film.id}', ${i})" class="cursor-pointer text-slate-200 peer-hover:text-yellow-400 peer-checked:text-yellow-500 hover:scale-125 transition-all px-0.5">
                             <i class="fas fa-star text-base"></i>
                         </label>
                     `;
    }).join('')}
                 </div>
             </div>

             <div class="space-y-4 mb-8">
                 <div>
                     <h4 class="text-xs uppercase font-bold text-gray-400 mb-1">Résumé</h4>
                     <p class="text-gray-600 leading-relaxed">${film.overview || "Aucun résumé disponible pour ce film."}</p>
                 </div>
                 <div>
                     <h4 class="text-xs uppercase font-bold text-gray-400 mb-1">Réalisateur</h4>
                     <p class="text-gray-800 font-semibold">${film.director || 'Inconnu'}</p>
                 </div>
             </div>
             <div class="mt-auto flex gap-4">
                  <button onclick="toggleFavorite('${film.id}'); closeMovieDetail()" class="flex-1 ${getFavorites().includes(film.id) ? 'bg-red-500 hover:bg-red-600 shadow-red-200' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'} text-white py-4 rounded-xl font-bold transition shadow-lg">
                     ${getFavorites().includes(film.id) ? 'Retirer des Favoris' : 'Ajouter aux Favoris'}
                  </button>
             </div>
         </div>
     `;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}


function closeMovieDetail() {
    const modal = document.getElementById('movie-detail-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

function editFilm(id) {
    const film = films.find(f => f.id === id);
    if (!film) return;

    document.getElementById('modal-title').innerText = film.isExternal ? "Éditer le Film (Sera converti en local)" : "Modifier le Film";
    document.getElementById('film-id').value = film.id;
    document.getElementById('film-title').value = film.title;
    document.getElementById('film-director').value = film.director;
    document.getElementById('film-year').value = film.year;
    document.getElementById('film-genre').value = film.genre;

    const avg = getAverageRating(film.id);
    document.getElementById('film-rating').value = avg;
    const display = document.getElementById('film-rating-display');
    if (display) {
        display.innerText = avg > 0 ? `★ ${avg} / 10` : "unrated";
    }

    document.getElementById('film-poster').value = film.poster.includes('placeholder') ? "" : film.poster;
    document.getElementById('film-is-external').value = film.isExternal ? 'true' : 'false';

    openFilmModal();
}

window.editFilm = editFilm;
