function getGlobalRatings() {
    return JSON.parse(localStorage.getItem('cinetech_global_ratings')) || {};
}
function saveGlobalRatings(ratings) {
    localStorage.setItem('cinetech_global_ratings', JSON.stringify(ratings));
}
function getAverageRating(filmId) {
    const allRatings = getGlobalRatings();
    const filmRatings = allRatings[filmId];
    if (!filmRatings) {
        const film = films.find(f => f.id === filmId);
        return film ? parseFloat(film.rating || 0) : 0;
    }
    const scores = Object.values(filmRatings);
    const sum = scores.reduce((a, b) => a + b, 0);
    return parseFloat((sum / scores.length).toFixed(1));
}
function getUserRating(filmId) {
    const user = getCurrentUser();
    if (!user) return 0;
    const allRatings = getGlobalRatings();
    return allRatings[filmId] ? allRatings[filmId][user.id] || 0 : 0;
}

function rateMovie(id, score) {
    const user = getCurrentUser();
    if (!user) {
        if (typeof window.openLoginModal === 'function') window.openLoginModal();
        return;
    }

    const allRatings = getGlobalRatings();
    if (!allRatings[id]) allRatings[id] = {};
    allRatings[id][user.id] = score;
    saveGlobalRatings(allRatings);

    const ratingLabel = document.getElementById('detail-rating-value');
    if (ratingLabel) ratingLabel.innerText = getAverageRating(id);

    renderCatalog();
    renderFavorites();
    renderAdminFilms();
    if (typeof renderAdminDashboard === 'function') renderAdminDashboard();
}

window.rateMovie = rateMovie;
