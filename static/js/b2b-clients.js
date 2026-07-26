let currentStatusFilter = "All";
let currentSearch = "";
let allClients = [];

document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('clients-table')) return;
    
    loadClients();
    setupFilters();
    setupSearch();
    setupAddClientModal();
    
    document.getElementById('clients-tbody').addEventListener('click', (e) => {
        const btnOpen = e.target.closest('.btn-open-client');
        if (btnOpen) {
            const id = btnOpen.dataset.id;
            if (typeof openClientDrawer === 'function') openClientDrawer(id);
        }
    });
});

async function loadClients() {
    try {
        let url = `/api/clients?`;
        if (currentSearch) url += `search=${encodeURIComponent(currentSearch)}&`;
        if (currentStatusFilter !== "All") url += `status=${encodeURIComponent(currentStatusFilter)}`;
        
        const res = await api(url);
        allClients = res.data || [];
        renderClientsTable();
    } catch (error) {
        Toast.show("Failed to load clients", "error");
    }
}

function renderClientsTable() {
    const tbody = document.getElementById('clients-tbody');
    const emptyState = document.getElementById('clients-empty');
    
    if (allClients.length === 0) {
        tbody.parentElement.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    tbody.parentElement.style.display = 'table';
    emptyState.style.display = 'none';
    
    tbody.innerHTML = allClients.map(client => {
        let logoHtml = `<div class="client-logo-placeholder" style="width: 40px; height: 40px; background: var(--bg-hover); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; color: var(--text-muted);">${client.brand_name.charAt(0).toUpperCase()}</div>`;
        if (client.brand_logo) {
            logoHtml = `<img src="${client.brand_logo}" alt="Logo" class="client-logo" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">`;
        }
        
        const statusBadge = client.status === 'Active' ? 'badge-converted' : 'badge-lost';
        
        return `
            <tr>
                <td>${logoHtml}</td>
                <td class="font-medium">${escapeHtml(client.brand_name)}</td>
                <td>
                    <div>${escapeHtml(client.phone)}</div>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">${escapeHtml(client.email || '')}</div>
                </td>
                <td>${client.assigned_employee ? escapeHtml(client.assigned_employee) : '<i style="color:var(--text-muted)">Unassigned</i>'}</td>
                <td>${client.order_count || 0}</td>
                <td><span class="badge ${statusBadge}">${escapeHtml(client.status)}</span></td>
                <td class="cell-actions">
                    <button class="btn btn-sm btn-secondary btn-open-client" data-id="${client.id}">Open</button>
                </td>
            </tr>
        `;
    }).join('');
}

function setupFilters() {
    new FilterBar('.filter-bar', (active) => {
        currentStatusFilter = active;
        loadClients();
    });
}

function setupSearch() {
    const searchInput = document.getElementById('search-clients');
    if (searchInput) {
        searchInput.addEventListener('input', debounce((e) => {
            currentSearch = e.target.value.trim();
            loadClients();
        }, 300));
    }
}

function setupAddClientModal() {
    const modal = new Modal('add-client-modal');
    document.getElementById('btn-add-client')?.addEventListener('click', () => modal.open());
    
    const fileUpload = document.getElementById('client-logo-upload');
    const fileInput = document.getElementById('brand_logo_input');
    const filePreview = fileUpload?.querySelector('.file-upload-preview');
    const fileIcon = fileUpload?.querySelector('.file-upload-icon');
    
    if (fileUpload && fileInput) {
        fileUpload.addEventListener('click', () => fileInput.click());
        
        fileUpload.addEventListener('dragover', (e) => {
            e.preventDefault();
            fileUpload.classList.add('dragover');
        });
        
        fileUpload.addEventListener('dragleave', () => {
            fileUpload.classList.remove('dragover');
        });
        
        fileUpload.addEventListener('drop', (e) => {
            e.preventDefault();
            fileUpload.classList.remove('dragover');
            if (e.dataTransfer.files.length) {
                fileInput.files = e.dataTransfer.files;
                handlePreview(fileInput.files[0]);
            }
        });
        
        fileInput.addEventListener('change', () => {
            if (fileInput.files.length) {
                handlePreview(fileInput.files[0]);
            }
        });
    }
    
    function handlePreview(file) {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                filePreview.src = e.target.result;
                filePreview.style.display = 'block';
                if (fileIcon) fileIcon.style.display = 'none';
            };
            reader.readAsDataURL(file);
        }
    }
    
    document.getElementById('add-client-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);
        
        try {
            await api('/api/clients', {
                method: 'POST',
                body: formData // utils.js won't JSON.stringify if it's FormData
            });
            Toast.show("Client added successfully");
            modal.close();
            
            // reset preview
            if (filePreview) {
                filePreview.src = '';
                filePreview.style.display = 'none';
            }
            if (fileIcon) fileIcon.style.display = 'block';
            
            loadClients();
        } catch (error) {
            Toast.show(error.message || "Failed to add client", "error");
        }
    });
}
