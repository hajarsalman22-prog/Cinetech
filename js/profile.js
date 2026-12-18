function renderProfile() {
    const user = getCurrentUser();
    if (!user) {
        navigateTo('catalog');
        return;
    }

    document.getElementById('profile-username').innerText = user.username;
    document.getElementById('profile-role').innerText = user.role === 'admin' ? 'Administrateur' : 'Membre';

    const avatarColor = user.avatarColor || 'blue';
    const profileAvatar = document.getElementById('profile-avatar');
    profileAvatar.innerText = user.username.charAt(0).toUpperCase();
    profileAvatar.className = `w-20 h-20 rounded-full bg-gradient-to-br from-${avatarColor}-400 to-${avatarColor}-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg`;

    document.getElementById('profile-edit-username').value = user.username;
    document.getElementById('profile-edit-email').value = user.email || '';

    const favs = getFavorites();
    document.getElementById('profile-favs-count').innerText = favs.length;

    const allRatings = getGlobalRatings();
    let userRatingsCount = 0;
    let totalRating = 0;
    Object.keys(allRatings).forEach(filmId => {
        if (allRatings[filmId][user.id]) {
            userRatingsCount++;
            totalRating += allRatings[filmId][user.id];
        }
    });
    document.getElementById('profile-ratings-count').innerText = userRatingsCount;
    document.getElementById('profile-avg-rating').innerText = userRatingsCount > 0 ? (totalRating / userRatingsCount).toFixed(1) : '0';

    const createdAt = new Date(user.createdAt || Date.now());
    const today = new Date();
    const daysDiff = Math.floor((today - createdAt) / (1000 * 60 * 60 * 24));
    document.getElementById('profile-member-days').innerText = daysDiff;
}

const profileInfoForm = document.getElementById('profile-info-form');
if (profileInfoForm) {
    profileInfoForm.onsubmit = (e) => {
        e.preventDefault();
        const user = getCurrentUser();
        if (!user) return;

        const newUsername = document.getElementById('profile-edit-username').value.trim();
        const newEmail = document.getElementById('profile-edit-email').value.trim();

        let users = JSON.parse(localStorage.getItem('cinetech_users')) || [];
        const existingUser = users.find(u => u.username.toLowerCase() === newUsername.toLowerCase() && u.id !== user.id);

        if (existingUser) {
            alert('Ce nom d\'utilisateur est déjà pris');
            return;
        }

        users = users.map(u => {
            if (u.id === user.id) {
                return { ...u, username: newUsername, email: newEmail };
            }
            return u;
        });

        localStorage.setItem('cinetech_users', JSON.stringify(users));

        const updatedUser = users.find(u => u.id === user.id);
        localStorage.setItem('cinetech_currentUser', JSON.stringify(updatedUser));

        alert('Profil mis à jour avec succès !');
        window.location.reload();
    };
}

const profilePasswordForm = document.getElementById('profile-password-form');
if (profilePasswordForm) {
    profilePasswordForm.onsubmit = (e) => {
        e.preventDefault();
        const user = getCurrentUser();
        if (!user) return;

        const currentPassword = document.getElementById('profile-current-password').value;
        const newPassword = document.getElementById('profile-new-password').value;
        const confirmPassword = document.getElementById('profile-confirm-password').value;

        if (user.password !== currentPassword) {
            alert('Mot de passe actuel incorrect');
            return;
        }

        if (newPassword !== confirmPassword) {
            alert('Les nouveaux mots de passe ne correspondent pas');
            return;
        }

        if (newPassword.length < 4) {
            alert('Le mot de passe doit contenir au moins 4 caractères');
            return;
        }

        let users = JSON.parse(localStorage.getItem('cinetech_users')) || [];
        users = users.map(u => {
            if (u.id === user.id) {
                return { ...u, password: newPassword };
            }
            return u;
        });

        localStorage.setItem('cinetech_users', JSON.stringify(users));

        const updatedUser = users.find(u => u.id === user.id);
        localStorage.setItem('cinetech_currentUser', JSON.stringify(updatedUser));

        alert('Mot de passe mis à jour avec succès !');
        profilePasswordForm.reset();
    };
}

window.changeAvatarColor = function (color) {
    const user = getCurrentUser();
    if (!user) return;

    let users = JSON.parse(localStorage.getItem('cinetech_users')) || [];
    users = users.map(u => {
        if (u.id === user.id) {
            return { ...u, avatarColor: color };
        }
        return u;
    });

    localStorage.setItem('cinetech_users', JSON.stringify(users));

    const updatedUser = users.find(u => u.id === user.id);
    localStorage.setItem('cinetech_currentUser', JSON.stringify(updatedUser));

    renderProfile();
    updateUIAuth();
};
