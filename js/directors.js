function renderDirectors() {
    const list = document.getElementById('directors-list');
    if (!list) return;

    const directorsMap = {};
    films.forEach(f => {
        if (!directorsMap[f.director]) {
            directorsMap[f.director] = { total: 0, local: 0, api: 0 };
        }
        directorsMap[f.director].total++;
        if (f.isExternal) {
            directorsMap[f.director].api++;
        } else {
            directorsMap[f.director].local++;
        }
    });

    const directorNames = Object.keys(directorsMap);

    if (directorNames.length === 0) {
        list.innerHTML = `
             <div class="col-span-full p-8 bg-white rounded-xl border-2 border-dashed border-gray-200 text-center">
                 <i class="fas fa-user-tie text-4xl text-gray-200 mb-3"></i>
                 <p class="text-gray-500">Aucun réalisateur trouvé.</p>
             </div>
         `;
        return;
    }

    list.innerHTML = "";
    directorNames.forEach(name => {
        const count = directorsMap[name].total;
        const localCount = directorsMap[name].local;
        const apiCount = directorsMap[name].api;
        list.innerHTML += `
         <div class="bg-white p-5 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between group hover:shadow-md transition-shadow">
             <div class="flex items-center gap-4">
                 <div class="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-lg">
                     ${name.charAt(0).toUpperCase()}
                 </div>
                 <div class="cursor-pointer" onclick="openDirectorModal('${name.replace(/'/g, "\\'")}')">
                     <h4 class="font-bold text-gray-900 group-hover:text-blue-600 transition-colors">${name}</h4>
                     <p class="text-xs text-gray-400 font-medium uppercase">${count} Film${count > 1 ? 's' : ''} ${localCount > 0 && apiCount > 0 ? `(${localCount} local, ${apiCount} API)` : localCount > 0 ? 'local' : 'API'}</p>
                 </div>
             </div>
             <div class="flex gap-1">
                 <button onclick="openDirectorModal('${name.replace(/'/g, "\\'")}')" 
                     class="w-9 h-9 rounded-lg bg-blue-50 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-blue-500 hover:text-white">
                     <i class="fas fa-edit"></i>
                 </button>
                 <button onclick="deleteDirector('${name.replace(/'/g, "\\'")}')" 
                     class="w-9 h-9 rounded-lg bg-red-50 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center hover:bg-red-500 hover:text-white">
                     <i class="fas fa-trash-alt"></i>
                 </button>
             </div>
         </div>
         `;
    });
}

function openDirectorModal(name) {
    const modal = document.getElementById('director-modal');
    if (!modal) return;
    document.getElementById('old-director-name').value = name;
    document.getElementById('new-director-name').value = name;
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeDirectorModal() {
    const modal = document.getElementById('director-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

window.openDirectorModal = openDirectorModal;
window.closeDirectorModal = closeDirectorModal;
