function renderUsers() {
    const tbody = document.getElementById('users-table-body');
    if (!tbody) return;

    const users = JSON.parse(localStorage.getItem('cinetech_users')) || [];
    const currentAdmin = getCurrentUser();

    tbody.innerHTML = "";

    users.forEach(user => {
        const isSelf = currentAdmin && user.username === currentAdmin.username;

        tbody.innerHTML += `
         <tr class="border-b border-gray-100 hover:bg-slate-50 transition-colors">
             <td class="p-4">
                 <div class="flex items-center gap-3">
                     <div class="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold">
                         ${user.username.charAt(0).toUpperCase()}
                     </div>
                     <div>
                         <p class="font-bold text-gray-900">${user.username} ${isSelf ? '<span class="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-400 ml-2 font-normal">Vous</span>' : ''}</p>
                         <p class="text-xs text-gray-400">ID: ${user.id}</p>
                     </div>
                 </div>
             </td>
             <td class="p-4">
                 <select onchange="updateUserRole(${user.id}, this.value)" 
                         ${isSelf ? 'disabled' : ''}
                         class="bg-white border rounded px-2 py-1 text-sm ${user.role === 'admin' ? 'text-purple-600 font-bold' : 'text-blue-600'}">
                     <option value="user" ${user.role === 'user' ? 'selected' : ''}>Utilisateur</option>
                     <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>Admin</option>
                 </select>
             </td>
             <td class="p-4 text-gray-500">${user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Ancien compte'}</td>
             <td class="p-4 text-center">
                 ${isSelf ? '-' : `
                 <button onclick="deleteUser(${user.id})" class="w-8 h-8 rounded-full bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center mx-auto">
                     <i class="fas fa-trash-alt"></i>
                 </button>
                 `}
             </td>
         </tr>
         `;
    });
}

function updateUserRole(id, newRole) {
    let users = JSON.parse(localStorage.getItem('cinetech_users')) || [];
    const idx = users.findIndex(u => u.id == id);
    if (idx > -1) {
        users[idx].role = newRole;
        localStorage.setItem('cinetech_users', JSON.stringify(users));
    }
}

function deleteUser(id) {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible.")) return;

    let users = JSON.parse(localStorage.getItem('cinetech_users')) || [];
    const newUsers = users.filter(u => u.id != id);
    localStorage.setItem('cinetech_users', JSON.stringify(newUsers));
    renderUsers();
}


async function initUsers() {
    try {
        const response = await fetch('users.json');
        if (!response.ok) throw new Error('Could not fetch users.json');
        const jsonUsers = await response.json();

        let localUsers = JSON.parse(localStorage.getItem('cinetech_users')) || [];

        let updated = false;
        jsonUsers.forEach(jsonUser => {
            const exists = localUsers.find(u => u.username.toLowerCase() === jsonUser.username.toLowerCase());
            if (!exists) {
                if (!jsonUser.createdAt) jsonUser.createdAt = new Date().toISOString();
                localUsers.push(jsonUser);
                updated = true;
            }
        });

        if (updated || !localStorage.getItem('cinetech_users')) {
            localStorage.setItem('cinetech_users', JSON.stringify(localUsers));
        }
    } catch (error) {
        if (!localStorage.getItem('cinetech_users')) {
            const defaults = [
                { id: 1, username: 'admin', role: 'admin', password: 'admin', createdAt: new Date().toISOString() },
                { id: 2, username: 'user', role: 'user', password: 'user', createdAt: new Date().toISOString() }
            ];
            localStorage.setItem('cinetech_users', JSON.stringify(defaults));
        }
    }
}
