let currentLeadId = null;
let currentLeadData = null;

async function openLeadDrawer(leadId) {
    currentLeadId = leadId;
    const drawer = new Drawer('lead-drawer');

    try {
        const res = await api(`/api/leads/${leadId}`);
        currentLeadData = res.data;

        // Client details
        const detailsCard = document.getElementById('drawer-client-details');
        detailsCard.innerHTML = `
            <div class="detail-row"><span class="detail-label">Name</span><span class="detail-value">${escapeHtml(currentLeadData.client_name)}</span></div>
            <div class="detail-row"><span class="detail-label">Phone</span><span class="detail-value">${escapeHtml(currentLeadData.phone)}</span></div>
            <div class="detail-row"><span class="detail-label">Source</span><span class="detail-value">${escapeHtml(currentLeadData.lead_source)}</span></div>
            <div class="detail-row"><span class="detail-label">Created</span><span class="detail-value">${formatDateTime(currentLeadData.created_at)}</span></div>
            <div class="detail-row"><span class="detail-label">Label</span><span class="detail-value"><span class="badge ${getLabelBadgeClass(currentLeadData.label)}">${escapeHtml(currentLeadData.label)}</span></span></div>
        `;

        // Original message
        document.getElementById('drawer-original-message').innerHTML = `
            <div style="white-space: pre-wrap; font-size: 14px; color: var(--color-text-primary);">${escapeHtml(currentLeadData.original_message || 'No message provided.')}</div>
        `;

        // Selects/Inputs
        document.getElementById('drawer-label-select').value = currentLeadData.label;
        document.getElementById('drawer-assign-employee').value = currentLeadData.assigned_to || '';

        // Action button states
        const btnContacted = document.getElementById('btn-mark-contacted');
        if (currentLeadData.contacted) {
            btnContacted.innerHTML = `<i data-lucide="check-circle"></i> Contacted`;
            btnContacted.disabled = true;
            btnContacted.classList.add('btn-ghost');
            btnContacted.classList.remove('btn-secondary');
        } else {
            btnContacted.innerHTML = `<i data-lucide="phone-call"></i> Mark Contacted`;
            btnContacted.disabled = false;
            btnContacted.classList.remove('btn-ghost');
            btnContacted.classList.add('btn-secondary');
        }

        const btnSample = document.getElementById('btn-mark-sample');
        if (currentLeadData.sample_purchased) {
            btnSample.innerHTML = `<i data-lucide="check-circle"></i> Sample Purchased`;
            btnSample.disabled = true;
            btnSample.classList.add('btn-ghost');
            btnSample.classList.remove('btn-secondary');
        } else {
            btnSample.innerHTML = `<i data-lucide="package-check"></i> Mark Sample Purchased`;
            btnSample.disabled = false;
            btnSample.classList.remove('btn-ghost');
            btnSample.classList.add('btn-secondary');
        }

        // Notes
        renderNotes(currentLeadData.notes || []);

        lucide.createIcons({ root: document.getElementById('lead-drawer') });
        drawer.open();
    } catch (error) {
        Toast.show("Failed to load lead details", "error");
    }
}

document.addEventListener('DOMContentLoaded', () => {
    // Label change
    document.getElementById('drawer-label-select')?.addEventListener('change', async (e) => {
        if (!currentLeadId) return;
        try {
            await api(`/api/leads/${currentLeadId}`, {
                method: 'PUT',
                body: { label: e.target.value }
            });
            Toast.show("Label updated");
            if (typeof loadLeads === 'function') loadLeads();
            // Refresh drawer data
            const res = await api(`/api/leads/${currentLeadId}`);
            currentLeadData = res.data;
            // Update badge in details card
            const badge = document.querySelector('#drawer-client-details .badge');
            if (badge) {
                badge.className = `badge ${getLabelBadgeClass(currentLeadData.label)}`;
                badge.textContent = currentLeadData.label;
            }
        } catch (error) {
            Toast.show("Failed to update label", "error");
        }
    });

    // Assign employee (on blur/enter)
    const assignInput = document.getElementById('drawer-assign-employee');
    if (assignInput) {
        const saveAssignment = async () => {
            if (!currentLeadId) return;
            try {
                await api(`/api/leads/${currentLeadId}`, {
                    method: 'PUT',
                    body: { assigned_to: assignInput.value.trim() }
                });
                Toast.show("Employee assigned");
                if (typeof loadLeads === 'function') loadLeads();
            } catch (error) {
                Toast.show("Failed to assign employee", "error");
            }
        };
        assignInput.addEventListener('blur', saveAssignment);
        assignInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                saveAssignment();
            }
        });
    }

    // Mark Contacted
    document.getElementById('btn-mark-contacted')?.addEventListener('click', async () => {
        if (!currentLeadId) return;
        try {
            await api(`/api/leads/${currentLeadId}`, {
                method: 'PUT',
                body: { contacted: true }
            });
            Toast.show("Marked as contacted");
            if (typeof loadLeads === 'function') loadLeads();
            openLeadDrawer(currentLeadId);
        } catch (error) {
            Toast.show("Failed to update status", "error");
        }
    });

    // Mark Sample Purchased
    document.getElementById('btn-mark-sample')?.addEventListener('click', async () => {
        if (!currentLeadId) return;
        try {
            await api(`/api/leads/${currentLeadId}`, {
                method: 'PUT',
                body: { sample_purchased: true }
            });
            Toast.show("Marked as sample purchased");
            if (typeof loadLeads === 'function') loadLeads();
            openLeadDrawer(currentLeadId);
        } catch (error) {
            Toast.show("Failed to update status", "error");
        }
    });

    // WhatsApp
    document.getElementById('btn-whatsapp')?.addEventListener('click', () => {
        if (currentLeadData && currentLeadData.phone) {
            const wa = formatPhoneForWhatsApp(currentLeadData.phone);
            window.open(`https://wa.me/${wa}`, '_blank');
        }
    });

    // Send Documents
    document.getElementById('btn-send-docs')?.addEventListener('click', () => {
        Toast.show("Document management coming soon", "info");
    });

    // Generate Quotation
    document.getElementById('btn-quotation')?.addEventListener('click', () => {
        if (currentLeadId && typeof openQuotationModal === 'function') {
            openQuotationModal(currentLeadId);
        }
    });

    // Add Note
    document.getElementById('add-note-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = document.getElementById('note-input');
        const text = input.value.trim();
        if (!text || !currentLeadId) return;

        try {
            const res = await api(`/api/leads/${currentLeadId}/notes`, {
                method: 'POST',
                body: { note_text: text }
            });
            input.value = '';
            Toast.show("Note added");
            if (!currentLeadData.notes) currentLeadData.notes = [];
            currentLeadData.notes.unshift(res.data);
            renderNotes(currentLeadData.notes);
        } catch (error) {
            Toast.show("Failed to add note", "error");
        }
    });
});

function renderNotes(notes) {
    const list = document.getElementById('drawer-notes-list');
    if (!list) return;

    if (!notes || notes.length === 0) {
        list.innerHTML = `<div class="empty-state" style="padding: 24px;"><div class="empty-state-message">No notes yet. Add one above.</div></div>`;
        return;
    }

    list.innerHTML = notes.map(note => `
        <div class="note-item">
            <div class="note-text">${escapeHtml(note.note_text || note.content || '')}</div>
            <div class="note-meta">
                <span>${formatDate(note.created_at)}</span>
                <span>${formatTime(note.created_at)}</span>
            </div>
        </div>
    `).join('');
}
