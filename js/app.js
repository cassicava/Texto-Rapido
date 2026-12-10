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

const welcomeMessages = [
    'Bom plantão!',
    'Beba água!',
    'Salve os textos!',
    'Café salva vidas!',
    'Mais uma ficha?',
    'Respira fundo!'
];

window.onload = () => {
    const splash = document.getElementById('welcome-splash');
    const msgElement = document.getElementById('welcome-text');

    msgElement.innerHTML = `${welcomeMessages[Math.floor(Math.random() * welcomeMessages.length)]}<br><span class="welcome-subtitle">App de Textos Rápidos</span>`;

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