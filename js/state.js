const DEFAULT_TEXTS = [
    { id: 1, title: 'Alergias', text: 'Nega alergia a medicamentos. Nega comorbidades prévias.', color: '#007AFF' },
    { id: 2, title: 'Atestado Médico', text: 'Paciente compareceu à unidade de saúde, necessita de 1 dia de repouso.', color: '#FF99C8' },
    { id: 3, title: 'Encaminhamento', text: 'Solicito avaliação com especialista para seguimento do quadro.', color: '#FFD166' }
];

let texts = JSON.parse(localStorage.getItem('ubs-historico')) || DEFAULT_TEXTS;

let isEditMode = false;
let currentMode = 'list'; // 'list' | 'create' | 'edit-item' | 'settings'
let activeTopTab = 'text'; // 'text' | 'rapido' | 'imc'
let editingId = null;
let selectedColor = '#007AFF';
let deleteTargetId = null;
let activeFilter = null;

const cardList = document.getElementById('card-list');
const rapidoContainer = document.getElementById('rapido-container');
const inlineCreateContainer = document.getElementById('inline-create-container');
const settingsContainer = document.getElementById('settings-container');
const imcContainer = document.getElementById('imc-container');
const confirmModal = document.getElementById('confirm-modal');
const screenFlash = document.getElementById('screen-flash');
const filterBar = document.getElementById('filter-bar');

const wrapCreate = document.getElementById('wrap-create');
const wrapEdit = document.getElementById('wrap-edit');
const wrapImcPhrase = document.getElementById('wrap-imc-phrase');
const wrapBack = document.getElementById('wrap-back');
const wrapModeSlider = document.getElementById('wrap-mode-slider');
const modeSlider = document.getElementById('mode-slider');
const footerContextActions = document.getElementById('footer-context-actions');

const btnCreate = document.getElementById('btn-create');
const btnEdit = document.getElementById('btn-edit');
const btnBack = document.getElementById('btn-back');
const inlineInputText = document.getElementById('inline-input-text');

function saveTexts() {
    localStorage.setItem('ubs-historico', JSON.stringify(texts));
}

function attachGlow(element) {
    element.addEventListener('mousemove', (e) => {
        const rect = element.getBoundingClientRect();
        element.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        element.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
    });
}

function triggerCopyFeedback(color) {
    screenFlash.style.boxShadow = `inset 0 0 45px 12px ${color}`;
    screenFlash.classList.add('active');

    if ('vibrate' in navigator) {
        navigator.vibrate(50);
    }

    setTimeout(() => {
        screenFlash.classList.remove('active');
    }, 150);
}

function syncFooterActions() {
    if (!footerContextActions) return;

    const isListMode = (currentMode === 'list');
    const isTextList = (activeTopTab === 'text' && isListMode);
    const isImcScreen = (activeTopTab === 'imc' && isListMode);

    footerContextActions.classList.toggle('is-hidden', !isTextList && !isImcScreen);

    wrapCreate.classList.toggle('is-hidden', !isTextList || isEditMode);
    wrapEdit.classList.toggle('is-hidden', !isTextList);
    if (wrapImcPhrase) {
        wrapImcPhrase.classList.toggle('is-hidden', !isImcScreen);
    }

    if (isTextList) {
        if (isEditMode) {
            btnEdit.innerText = 'Concluído';
            btnEdit.parentElement.style.setProperty('--glow-color', '#34C759');
        } else {
            btnEdit.innerText = 'Editar';
            btnEdit.parentElement.style.setProperty('--glow-color', '#AF52DE');
        }
    }
}

function hideAllTopScreens() {
    cardList.classList.add('hidden');
    if (filterBar) filterBar.classList.add('hidden');
    rapidoContainer.classList.remove('active');
    imcContainer.classList.remove('active');
}

function setTopTab(tab) {
    if (!['text', 'rapido', 'imc'].includes(tab)) return;
    activeTopTab = tab;
    isEditMode = false;
    currentMode = 'list';

    modeSlider.dataset.active = tab;
    document.querySelectorAll('.mode-slider-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    hideAllTopScreens();

    if (tab === 'text') {
        cardList.classList.remove('hidden');
        if (typeof renderFilterBar === 'function') renderFilterBar();
        if (typeof render === 'function') render();
    } else if (tab === 'rapido') {
        rapidoContainer.classList.add('active');
        if (typeof updateRapidoPreview === 'function') updateRapidoPreview();
    } else if (tab === 'imc') {
        imcContainer.classList.add('active');
        if (typeof renderImcQuickPhrase === 'function') renderImcQuickPhrase();
        setTimeout(() => {
            const pesoEl = document.getElementById('imc-peso');
            if (pesoEl) pesoEl.focus();
        }, 250);
    }

    syncFooterActions();
}