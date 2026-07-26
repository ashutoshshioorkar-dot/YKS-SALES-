/* ===== Modal ===== */
class Modal {
    constructor(overlayId) {
        this.overlay = document.getElementById(overlayId);
    }

    open() {
        if (this.overlay) {
            this.overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    close() {
        if (this.overlay) {
            this.overlay.classList.remove('active');
            document.body.style.overflow = '';
            const form = this.overlay.querySelector('form');
            if (form) form.reset();
        }
    }

    static setup() {
        // Close buttons
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const overlay = e.target.closest('.modal-overlay') || e.target.closest('.drawer-overlay');
                if (overlay) {
                    overlay.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        });

        // Backdrop clicks
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        });

        // Drawer backdrop clicks
        document.querySelectorAll('.drawer-overlay').forEach(overlay => {
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.classList.remove('active');
                    document.body.style.overflow = '';
                }
            });
        });

        // ESC key to close
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                const activeModal = document.querySelector('.modal-overlay.active');
                const activeDrawer = document.querySelector('.drawer-overlay.active');
                if (activeModal) {
                    activeModal.classList.remove('active');
                    document.body.style.overflow = '';
                }
                if (activeDrawer) {
                    activeDrawer.classList.remove('active');
                    document.body.style.overflow = '';
                }
            }
        });
    }
}

/* ===== Drawer ===== */
class Drawer {
    constructor(overlayId) {
        this.overlay = document.getElementById(overlayId);
    }

    open() {
        if (this.overlay) {
            this.overlay.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    }

    close() {
        if (this.overlay) {
            this.overlay.classList.remove('active');
            document.body.style.overflow = '';
        }
    }
}

/* ===== Toast ===== */
class Toast {
    static show(message, type = 'success') {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <span>${escapeHtml(message)}</span>
            <button class="toast-close" onclick="this.parentElement.classList.add('removing'); setTimeout(() => this.parentElement.remove(), 300);">
                ✕
            </button>
        `;

        container.appendChild(toast);

        // Auto-dismiss after 4 seconds
        setTimeout(() => {
            if (toast.parentElement) {
                toast.classList.add('removing');
                setTimeout(() => toast.remove(), 300);
            }
        }, 4000);
    }
}

/* ===== Confirm Dialog ===== */
class ConfirmDialog {
    static show(title, message) {
        return new Promise((resolve) => {
            const overlay = document.getElementById('confirm-overlay');
            if (!overlay) return resolve(false);

            overlay.innerHTML = `
                <div style="background: var(--color-bg-secondary); padding: 32px; border-radius: 16px; max-width: 420px; width: 90%; box-shadow: var(--shadow-xl); text-align: center;">
                    <div style="font-size: 48px; margin-bottom: 16px;">⚠️</div>
                    <h3 style="font-size: 18px; font-weight: 600; margin-bottom: 8px; color: var(--color-text-primary);">${escapeHtml(title)}</h3>
                    <p style="color: var(--color-text-secondary); margin-bottom: 24px; font-size: 14px;">${escapeHtml(message)}</p>
                    <div style="display: flex; gap: 12px; justify-content: center;">
                        <button class="btn btn-ghost" id="confirm-cancel">Cancel</button>
                        <button class="btn btn-danger" id="confirm-ok">Delete</button>
                    </div>
                </div>
            `;

            overlay.style.opacity = '1';
            overlay.style.pointerEvents = 'all';

            const cleanup = (result) => {
                overlay.style.opacity = '0';
                overlay.style.pointerEvents = 'none';
                resolve(result);
            };

            document.getElementById('confirm-cancel').addEventListener('click', () => cleanup(false));
            document.getElementById('confirm-ok').addEventListener('click', () => cleanup(true));

            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) cleanup(false);
            }, { once: true });
        });
    }
}

/* ===== Filter Bar ===== */
class FilterBar {
    constructor(containerSelector, callback) {
        this.container = document.querySelector(containerSelector);
        this.callback = callback;
        if (!this.container) return;

        this.pills = this.container.querySelectorAll('.filter-pill');
        this.pills.forEach(pill => {
            pill.addEventListener('click', (e) => {
                this.pills.forEach(p => p.classList.remove('active'));
                e.target.classList.add('active');
                if (this.callback) {
                    this.callback(e.target.textContent.trim());
                }
            });
        });
    }

    getActive() {
        const active = this.container?.querySelector('.filter-pill.active');
        return active ? active.textContent.trim() : 'All';
    }
}
