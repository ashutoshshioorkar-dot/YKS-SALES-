let quotationLeadId = null;
let rowCounter = 0;
let quotationModal;

document.addEventListener('DOMContentLoaded', () => {
    quotationModal = new Modal('quotation-modal');
    
    document.getElementById('btn-add-product-row')?.addEventListener('click', addProductRow);
    
    document.getElementById('quotation-items')?.addEventListener('click', (e) => {
        const btnRemove = e.target.closest('.btn-remove-row');
        if (btnRemove) {
            removeProductRow(btnRemove);
        }
    });
    
    document.getElementById('quotation-items')?.addEventListener('input', (e) => {
        if (e.target.matches('input[type="number"]')) {
            calculateTotals();
        }
    });
    
    document.getElementById('btn-save-quotation')?.addEventListener('click', handleSaveQuotation);
    document.getElementById('btn-generate-pdf')?.addEventListener('click', handleGeneratePDF);
    document.getElementById('btn-send-wa')?.addEventListener('click', handleSendToWhatsApp);
});

function openQuotationModal(leadId) {
    quotationLeadId = leadId;
    document.getElementById('quotation-items').innerHTML = '';
    rowCounter = 0;
    addProductRow();
    calculateTotals();
    quotationModal.open();
}

function addProductRow() {
    rowCounter++;
    const tbody = document.getElementById('quotation-items');
    const tr = document.createElement('tr');
    tr.dataset.id = rowCounter;
    tr.innerHTML = `
        <td><input type="text" class="form-input row-product" placeholder="Product Name" required></td>
        <td><input type="number" class="form-input row-qty" value="1" min="1" style="width: 80px;" required></td>
        <td><input type="number" class="form-input row-price" value="0" min="0" step="0.01" style="width: 100px;" required></td>
        <td class="row-subtotal">₹0.00</td>
        <td><button type="button" class="btn-icon btn-remove-row" style="color: var(--danger)"><i data-lucide="trash-2"></i></button></td>
    `;
    tbody.appendChild(tr);
    lucide.createIcons({ root: tr });
}

function removeProductRow(button) {
    const tr = button.closest('tr');
    tr.remove();
    calculateTotals();
}

function calculateTotals() {
    let grandTotal = 0;
    document.querySelectorAll('#quotation-items tr').forEach(tr => {
        const qty = parseFloat(tr.querySelector('.row-qty').value) || 0;
        const price = parseFloat(tr.querySelector('.row-price').value) || 0;
        const sub = qty * price;
        grandTotal += sub;
        tr.querySelector('.row-subtotal').textContent = formatINR(sub);
    });
    
    document.getElementById('quotation-subtotal').textContent = formatINR(grandTotal);
    document.getElementById('quotation-grand-total').textContent = formatINR(grandTotal);
}

function getQuotationItems() {
    const items = [];
    document.querySelectorAll('#quotation-items tr').forEach(tr => {
        const product_name = tr.querySelector('.row-product').value.trim();
        const quantity = parseInt(tr.querySelector('.row-qty').value) || 1;
        const price = parseFloat(tr.querySelector('.row-price').value) || 0;
        
        if (product_name) {
            items.push({ product_name, quantity, price });
        }
    });
    return items;
}

async function handleSaveQuotation() {
    if (!quotationLeadId) return null;
    const items = getQuotationItems();
    if (items.length === 0) {
        Toast.show("Please add at least one product", "warning");
        return null;
    }
    
    try {
        const res = await api('/api/quotations', {
            method: 'POST',
            body: { lead_id: quotationLeadId, items }
        });
        Toast.show("Quotation saved successfully");
        return res.data;
    } catch (error) {
        Toast.show("Failed to save quotation", "error");
        return null;
    }
}

async function handleGeneratePDF() {
    const saved = await handleSaveQuotation();
    if (saved && saved.id) {
        window.open(`/api/quotations/${saved.id}/pdf`, '_blank');
    }
}

async function handleSendToWhatsApp() {
    const saved = await handleSaveQuotation();
    if (!saved) return;
    
    if (typeof currentLeadData !== 'undefined' && currentLeadData && currentLeadData.phone) {
        const wa = formatPhoneForWhatsApp(currentLeadData.phone);
        
        let text = `Hello ${currentLeadData.client_name},\n\nHere is your quotation:\n\n`;
        saved.items.forEach(item => {
            text += `- ${item.product_name} (x${item.quantity}) = ${formatINR(item.price * item.quantity)}\n`;
        });
        text += `\nTotal: ${formatINR(saved.total_amount)}\n\nThank you!`;
        
        const url = `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank');
    } else {
        Toast.show("Lead phone number not available", "error");
    }
}
