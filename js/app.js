document.querySelectorAll('.glow-wrapper').forEach(attachGlow);

document.querySelectorAll('.mode-slider-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        setTopTab(btn.dataset.tab);
    });
});

btnCreate.addEventListener('click', () => {
    if (currentMode === 'list' && activeTopTab === 'text') {
        openCreateMode();
    }
});

btnEdit.addEventListener('click', () => {
    if (currentMode !== 'list' || activeTopTab !== 'text') return;
    isEditMode = !isEditMode;
    syncFooterActions();
    render();
});

btnBack.addEventListener('click', () => {
    if (currentMode === 'create' || currentMode === 'edit-item') {
        closeInlineForm();
    } else if (currentMode === 'settings') {
        closeSettings();
    }
});

window.onload = () => {
    const splash = document.getElementById('welcome-splash');

    setTimeout(() => {
        splash.classList.add('fade-out');
        setTimeout(() => splash.remove(), 500);
    }, 1800);

    setupInputDigitLimits();
    renderImcQuickPhrase();
    updateRapidoPreview();
    syncFooterActions();
    render();
};
