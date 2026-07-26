const LABELS = ["New Lead", "Interested", "Hot Lead", "Potential B2B", "Converted", "Lost"];
let currentFilter = "All";
let allLeads = [];

document.addEventListener('DOMContentLoaded', () => {
    if (!document.getElementById('leads-table')) return;
    
    loadLeads();
    setupFilters();
    setupAddLeadModal();
    
    // Periodic SLA update
    setInterval(() => {
        document.querySelectorAll('.sla-badge').forEach(badge => {
            const createdAt = badge.dataset.created;
            const res = getSlaRemaining(createdAt);
            badge.textContent = res.text;
            if (res.expired) {
                badge.classList.remove('active');
                badge.classList.add('expired');
            } else {
                badge.classList.remove('expired');
                badge.classList.add('active');
            }
        });
    }, 60000);
    
    // Event delegation for table
    document.getElementById('leads-tbody').addEventListener('click', (e) => {
        const btnOpen = e.target.closest('.btn-open-lead');
        const btnDelete = e.target.closest('.btn-delete-lead');
        
        if (btnOpen) {
            const id = btnOpen.dataset.id;
            if (typeof openLeadDrawer === 'function') openLeadDrawer(id);
        } else if (btnDelete) {
            const id = btnDelete.dataset.id;
            handleDeleteLead(id);
        }
    });
});

async function loadLeads() {
    try {
        const res = await api('/api/leads');
        allLeads = res.data || [];
        renderSummaryCards();
        renderLeadsTable();
    } catch (error) {
        Toast.show("Failed to load leads", "error");
    }
}

function renderSummaryCards() {
    const counts = {
        total: allLeads.length,
        'new-lead': 0,
        interested: 0,
        'hot-lead': 0,
        b2b: 0,
        converted: 0,
        lost: 0
    };
    
    allLeads.forEach(lead => {
        if (lead.label === "New Lead") counts['new-lead']++;
        if (lead.label === "Interested") counts.interested++;
        if (lead.label === "Hot Lead") counts['hot-lead']++;
        if (lead.label === "Potential B2B") counts.b2b++;
        if (lead.label === "Converted") counts.converted++;
        if (lead.label === "Lost") counts.lost++;
    });
    
    document.querySelectorAll('.summary-card').forEach(card => {
        const type = card.dataset.type;
        const valEl = card.querySelector('.summary-card-value');
        if (valEl && counts[type] !== undefined) {
            valEl.textContent = counts[type];
        }
    });
}

function renderLeadsTable() {
    const tbody = document.getElementById('leads-tbody');
    const emptyState = document.getElementById('leads-empty');
    
    let filtered = allLeads;
    if (currentFilter !== "All") {
        filtered = allLeads.filter(l => l.label === currentFilter);
    }
    
    if (filtered.length === 0) {
        tbody.parentElement.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    tbody.parentElement.style.display = 'table';
    emptyState.style.display = 'none';
    
    tbody.innerHTML = filtered.map(lead => {
        const sla = getSlaRemaining(lead.created_at);
        const slaClass = sla.expired ? 'expired' : 'active';
        
        return `
            <tr>
                <td class="cell-lead">
                    <div class="cell-lead-name">${escapeHtml(lead.client_name)}</div>
                    <div class="cell-lead-phone">${escapeHtml(lead.phone)}</div>
                </td>
                <td class="cell-message truncate" style="max-width: 200px;">
                    ${escapeHtml(lead.original_message || '-')}
                </td>
                <td>
                    <span class="badge ${getLabelBadgeClass(lead.label)}">${escapeHtml(lead.label)}</span>
                </td>
                <td>
                    <span class="sla-badge ${slaClass}" data-created="${lead.created_at}">${sla.text}</span>
                </td>
                <td>
                    ${lead.assigned_to ? escapeHtml(lead.assigned_to) : '<i style="color:var(--text-muted)">Unassigned</i>'}
                </td>
                <td>
                    <div class="status-indicator">
                        <span class="status-dot ${lead.contacted ? 'green' : 'gray'}"></span>
                        ${lead.contacted ? 'Contacted' : 'Not Contacted'}
                    </div>
                </td>
                <td>
                    ${lead.sample_purchased ? '<i data-lucide="check" style="color: green"></i>' : '-'}
                </td>
                <td class="cell-actions">
                    <button class="btn btn-sm btn-secondary btn-open-lead" data-id="${lead.id}">Open</button>
                    <button class="btn btn-sm btn-ghost btn-delete-lead" data-id="${lead.id}"><i data-lucide="trash-2" style="width: 16px; height: 16px;"></i></button>
                </td>
            </tr>
        `;
    }).join('');
    
    lucide.createIcons({ root: tbody });
}

function setupFilters() {
    new FilterBar('.filter-bar', (active) => {
        currentFilter = active;
        renderLeadsTable();
    });
}

function setupAddLeadModal() {
    const modal = new Modal('add-lead-modal');
    
    document.getElementById('btn-add-lead')?.addEventListener('click', () => modal.open());
    document.getElementById('btn-empty-add-lead')?.addEventListener('click', () => modal.open());
    
    document.getElementById('add-lead-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const data = {
            client_name: form.client_name.value,
            phone: form.phone.value,
            original_message: form.original_message.value,
            lead_source: form.lead_source.value
        };
        
        try {
            await api('/api/leads', {
                method: 'POST',
                body: data
            });
            Toast.show("Lead added successfully");
            modal.close();
            loadLeads();
        } catch (error) {
            Toast.show(error.message || "Failed to add lead", "error");
        }
    });
}

async function handleDeleteLead(id) {
    const confirmed = await ConfirmDialog.show("Delete Lead", "Are you sure you want to delete this lead? This action cannot be undone.");
    if (!confirmed) return;
    
    try {
        await api(`/api/leads/${id}`, { method: 'DELETE' });
        Toast.show("Lead deleted");
        loadLeads();
    } catch (error) {
        Toast.show("Failed to delete lead", "error");
    }
}
