function toggleFavorite(filmId) {
    const user = getCurrentUser();
    if (!user) {
        if (typeof openLoginModal === 'function') {
            openLoginModal();
        } else {
            alert("Veuillez vous connecter pour ajouter des favoris.");
            window.location.href = 'index.html';
        }
        return;
    }
    const favs = getFavorites();
    const index = favs.indexOf(filmId);

    if (index === -1) {
        favs.push(filmId);
    } else {
        favs.splice(index, 1);
    }

    saveFavorites(favs);
    renderCatalog();
    renderFavorites();
}


function renderFavorites() {
    const tbody = document.getElementById('favs-table-body');
    if (!tbody) return;

    const favIds = getFavorites();
    const favFilms = films.filter(f => favIds.includes(f.id));

    tbody.innerHTML = "";

    if (favFilms.length === 0) {
        tbody.innerHTML = `
             <tr>
                 <td colspan="7" class="text-center py-8 text-gray-400">
                     <div class="flex flex-col items-center">
                         <i class="far fa-heart text-4xl mb-2 opacity-20"></i>
                         <p>Aucun film favori pour le moment</p>
                     </div>
                 </td>
             </tr>
         `;
        return;
    }

    favFilms.forEach(film => {
        tbody.innerHTML += `
         <tr onclick="showMovieDetail('${film.id}')" class="border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer group">
             <td class="p-3"><img src="${film.poster}" class="w-12 h-16 object-cover rounded shadow-sm group-hover:scale-105 transition-transform" onerror="this.src='https://via.placeholder.com/100x150?text=X'"></td>
             <td class="p-3 font-medium text-gray-900">${film.title}</td>
             <td class="p-3 text-gray-600">${film.director}</td>
             <td class="p-3 text-gray-600">${film.year}</td>
             <td class="p-3"><span class="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-full uppercase font-bold">${film.genre}</span></td>
             <td class="p-3"><span class="font-semibold text-blue-600">★ ${getAverageRating(film.id)}</span></td>
             <td class="p-3 text-center" onclick="event.stopPropagation()">
                 <button onclick="toggleFavorite('${film.id}')"
                     class="w-10 h-10 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center mx-auto"
                     title="Retirer des favoris">
                     <i class="fas fa-trash-alt text-sm"></i>
                 </button>
             </td>
         </tr>
         `;
    });
}
