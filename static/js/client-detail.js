let currentClientId = null;
let currentClientData = null;

async function openClientDrawer(clientId) {
    currentClientId = clientId;
    const drawer = new Drawer('client-drawer');

    try {
        const res = await api(`/api/clients/${clientId}`);
        currentClientData = res.data;

        // Logo
        let logoHtml = `<div class="client-logo-placeholder" style="width:64px;height:64px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:1.5rem;color:var(--color-accent);background:var(--color-accent-light);margin:0 auto 16px;">${currentClientData.brand_name.charAt(0).toUpperCase()}</div>`;
        if (currentClientData.brand_logo) {
            logoHtml = `<img src="${currentClientData.brand_logo}" alt="Logo" style="width:64px;height:64px;border-radius:50%;object-fit:cover;margin:0 auto 16px;display:block;">`;
        }

        const detailsSection = document.getElementById('client-details-section');
        const statusBadge = currentClientData.status === 'Active' ? 'badge-converted' : 'badge-lost';
        detailsSection.innerHTML = `
            <div style="text-align:center;margin-bottom:20px;">
                ${logoHtml}
                <h3 style="margin:0 0 8px;font-size:18px;">${escapeHtml(currentClientData.brand_name)}</h3>
                <span class="badge ${statusBadge}">${escapeHtml(currentClientData.status)}</span>
            </div>
            <div class="detail-card">
                <div class="detail-row"><span class="detail-label">Phone</span><span class="detail-value">${escapeHtml(currentClientData.phone)}</span></div>
                <div class="detail-row"><span class="detail-label">Email</span><span class="detail-value">${escapeHtml(currentClientData.email || '-')}</span></div>
                <div class="detail-row"><span class="detail-label">Assigned To</span><span class="detail-value">${escapeHtml(currentClientData.assigned_employee || 'Unassigned')}</span></div>
                <div class="detail-row"><span class="detail-label">Added On</span><span class="detail-value">${formatDate(currentClientData.created_at)}</span></div>
            </div>
        `;

        // Orders
        const ordersList = document.getElementById('client-orders-list');
        if (currentClientData.orders && currentClientData.orders.length > 0) {
            ordersList.innerHTML = currentClientData.orders.map(order => `
                <div class="note-item">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <span style="font-weight:500;">${escapeHtml(order.order_ref || 'Order')}</span>
                        <span class="badge ${order.status === 'Completed' ? 'badge-converted' : 'badge-interested'}">${escapeHtml(order.status)}</span>
                    </div>
                    <div class="note-meta" style="margin-top:6px;">
                        <span>${formatINR(order.amount)}</span>
                        <span>${formatDate(order.created_at)}</span>
                    </div>
                </div>
            `).join('');
        } else {
            ordersList.innerHTML = `<div class="empty-state" style="padding:24px;"><div class="empty-state-message">No orders yet</div></div>`;
        }

        // Notes
        renderClientNotes(currentClientData.notes || []);

        drawer.open();
    } catch (error) {
        Toast.show("Failed to load client details", "error");
    }
}

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('add-client-note-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = document.getElementById('client-note-input');
        const text = input.value.trim();
        if (!text || !currentClientId) return;

        try {
            const res = await api(`/api/clients/${currentClientId}/notes`, {
                method: 'POST',
                body: { note_text: text }
            });
            input.value = '';
            Toast.show("Note added");
            if (!currentClientData.notes) currentClientData.notes = [];
            currentClientData.notes.unshift(res.data);
            renderClientNotes(currentClientData.notes);
        } catch (error) {
            Toast.show("Failed to add note", "error");
        }
    });
});

function renderClientNotes(notes) {
    const list = document.getElementById('client-notes-list');
    if (!list) return;

    if (!notes || notes.length === 0) {
        list.innerHTML = `<div class="empty-state" style="padding:24px;"><div class="empty-state-message">No notes yet</div></div>`;
        return;
    }

    list.innerHTML = notes.map(note => `
        <div class="note-item">
            <div class="note-text">${escapeHtml(note.note_text || '')}</div>
            <div class="note-meta">
                <span>${formatDate(note.created_at)}</span>
                <span>${formatTime(note.created_at)}</span>
            </div>
        </div>
    `).join('');
}
