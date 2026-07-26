async function api(url, options = {}) {
    if (!options.headers) {
        options.headers = {};
    }
    
    if (!(options.body instanceof FormData) && options.body && typeof options.body === 'object') {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(options.body);
    }
    
    try {
        const response = await fetch(url, options);
        let data;
        // Check if response is JSON or blob (for PDF)
        const contentType = response.headers.get("content-type");
        if (contentType && contentType.includes("application/json")) {
            data = await response.json();
            if (!response.ok || (data && data.success === false)) {
                throw new Error(data.message || 'API request failed');
            }
            return data;
        } else {
            if (!response.ok) {
                throw new Error('API request failed');
            }
            return await response.blob();
        }
    } catch (error) {
        console.error(`API Error (${url}):`, error);
        throw error;
    }
}

function formatINR(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR'
    }).format(amount);
}

function formatDate(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTime(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

function formatDateTime(isoString) {
    if (!isoString) return '';
    return `${formatDate(isoString)}, ${formatTime(isoString)}`;
}

function getSlaRemaining(createdAtISO) {
    if (!createdAtISO) return { hours: 0, minutes: 0, expired: true, text: 'Expired' };
    
    const createdAt = new Date(createdAtISO).getTime();
    const now = new Date().getTime();
    const slaLimit = 24 * 60 * 60 * 1000;
    
    const remainingMs = (createdAt + slaLimit) - now;
    
    if (remainingMs <= 0) {
        return { hours: 0, minutes: 0, expired: true, text: 'Expired' };
    }
    
    const hours = Math.floor(remainingMs / (1000 * 60 * 60));
    const minutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return { hours, minutes, expired: false, text: `${hours}h ${minutes}m Left` };
}

function debounce(fn, delay) {
    let timeoutId;
    return function(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => fn.apply(this, args), delay);
    };
}

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function getLabelBadgeClass(label) {
    const map = {
        "New Lead": "badge-new-lead",
        "Interested": "badge-interested",
        "Hot Lead": "badge-hot-lead",
        "Potential B2B": "badge-b2b",
        "Converted": "badge-converted",
        "Lost": "badge-lost"
    };
    return map[label] || "badge";
}

function formatPhoneForWhatsApp(phone) {
    if (!phone) return '';
    let digits = phone.replace(/\D/g, '');
    if (digits.length === 10) {
        digits = '91' + digits;
    }
    return digits;
}
