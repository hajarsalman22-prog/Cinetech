function getCurrentUser() {
    return JSON.parse(localStorage.getItem('cinetech_currentUser'));
}

function favKey() {
    const user = getCurrentUser();
    return user ? `cinetech_favs_${user.username.toLowerCase()}` : null;
}
function getFavorites() {
    const key = favKey();
    return key ? JSON.parse(localStorage.getItem(key)) || [] : [];
}
function saveFavorites(favs) {
    const key = favKey();
    if (key) localStorage.setItem(key, JSON.stringify(favs));
}
function initUserStorage() {
    const key = favKey();
    if (key && !localStorage.getItem(key)) {
        localStorage.setItem(key, JSON.stringify([]));
    }
}
