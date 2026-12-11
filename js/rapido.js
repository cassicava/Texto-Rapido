const RAPIDO_PHRASES = {
    reason: {
        routine: 'Paciente comparece para consulta de rotina.',
        exams: 'Paciente comparece em consulta de retorno para avaliação de exames.'
    },
    meds: {
        yes: 'Paciente refere que FEZ uso dos remédios de rotina hoje.',
        no: 'Paciente refere que NÃO fez uso dos remédios de rotina hoje.'
    },
    complaints: {
        denies: 'Paciente NEGA queixas no momento.',
        reports: 'Paciente RELATA queixas no momento.'
    }
};

const RAPIDO_THEME = {
    routine: {
        flash: '#34C759',
        glow: 'rgba(52, 199, 89, 0.35)',
        hoverBg: 'rgba(52, 199, 89, 0.14)',
        hoverText: '#145a25'
    },
    exams: {
        flash: '#FF9500',
        glow: 'rgba(255, 149, 0, 0.35)',
        hoverBg: 'rgba(255, 149, 0, 0.14)',
        hoverText: '#5c3400'
    }
};

let rapidoSelection = {
    reason: 'routine',      // 'routine' | 'exams'
    meds: 'neutral',        // 'yes' | 'neutral' | 'no'
    complaints: 'neutral'   // 'denies' | 'neutral' | 'reports'
};

const rapidoPreviewEl = document.getElementById('rapido-preview-text');
const btnGenerateRapido = document.getElementById('btn-generate-rapido');
const btnGenerateRapidoLabel = document.getElementById('btn-generate-rapido-label');
const rapidoGenerateWrap = document.querySelector('.rapido-generate-wrap');

function buildRapidoText() {
    const lines = [];

    const reasonLine = (RAPIDO_PHRASES.reason?.[rapidoSelection.reason] || '').trim();
    if (reasonLine) lines.push(reasonLine);

    if (rapidoSelection.meds !== 'neutral') {
        const medsLine = (RAPIDO_PHRASES.meds?.[rapidoSelection.meds] || '').trim();
        if (medsLine) lines.push(medsLine);
    }

    if (rapidoSelection.complaints !== 'neutral') {
        const complaintsLine = (RAPIDO_PHRASES.complaints?.[rapidoSelection.complaints] || '').trim();
        if (complaintsLine) lines.push(complaintsLine);
    }

    return lines.join('\n');
}

function updateRapidoPreview() {
    if (!rapidoPreviewEl) return;
    rapidoPreviewEl.textContent = buildRapidoText();
}

function updateRapidoButtonTheme() {
    if (!rapidoGenerateWrap) return;
    const theme = RAPIDO_THEME[rapidoSelection.reason] || RAPIDO_THEME.routine;
    rapidoGenerateWrap.style.setProperty('--glow-color', theme.glow);
    rapidoGenerateWrap.style.setProperty('--btn-hover-bg', theme.hoverBg);
    rapidoGenerateWrap.style.setProperty('--btn-hover-color', theme.hoverText);
}

function syncRapidoSliders() {
    ['reason', 'meds', 'complaints'].forEach((line) => {
        const slider = document.getElementById(`slider-${line}`);
        if (!slider) return;
        slider.dataset.active = rapidoSelection[line];

        slider.querySelectorAll('.rapido-line-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.value === rapidoSelection[line]);
        });
    });

    updateRapidoButtonTheme();
}

document.querySelectorAll('.rapido-line-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        const line = btn.dataset.line;
        const value = btn.dataset.value;
        rapidoSelection[line] = value;
        syncRapidoSliders();
        updateRapidoPreview();
    });
});

btnGenerateRapido.addEventListener('click', () => {
    const generatedText = buildRapidoText();
    if (!generatedText) return;

    const theme = RAPIDO_THEME[rapidoSelection.reason] || RAPIDO_THEME.routine;

    navigator.clipboard.writeText(generatedText).then(() => {
        triggerCopyFeedback(theme.flash);

        // Reseta a 2ª e a 3ª perguntas para neutro após copiar
        rapidoSelection.meds = 'neutral';
        rapidoSelection.complaints = 'neutral';
        syncRapidoSliders();
        updateRapidoPreview();

        btnGenerateRapidoLabel.textContent = 'Copiado!';
        setTimeout(() => {
            btnGenerateRapidoLabel.textContent = 'Gerar e Copiar';
        }, 1500);
    });
});

syncRapidoSliders();