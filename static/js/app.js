document.addEventListener('DOMContentLoaded', () => {
    // Theme setup
    const savedTheme = localStorage.getItem('yks-theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    const themeBtn = document.querySelector('.theme-toggle');
    if (themeBtn) {
        if (savedTheme === 'dark') {
            themeBtn.classList.add('active');
        }
        themeBtn.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('yks-theme', next);
            if (next === 'dark') {
                themeBtn.classList.add('active');
            } else {
                themeBtn.classList.remove('active');
            }
        });
    }
    
    // Mobile menu
    const mobileBtn = document.querySelector('.mobile-menu-btn');
    const sidebar = document.querySelector('.sidebar');
    if (mobileBtn && sidebar) {
        mobileBtn.addEventListener('click', () => {
            sidebar.classList.toggle('open');
        });
    }
    
    // Initialize modals
    Modal.setup();
    
    // Icons
    lucide.createIcons();
});
