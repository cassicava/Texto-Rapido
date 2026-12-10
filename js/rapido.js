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

let rapidoSelection = {
    reason: 'routine',      // 'routine' | 'exams'
    meds: 'neutral',        // 'yes' | 'neutral' | 'no'
    complaints: 'neutral'   // 'denies' | 'neutral' | 'reports'
};

const rapidoPreviewEl = document.getElementById('rapido-preview-text');
const btnGenerateRapido = document.getElementById('btn-generate-rapido');
const btnGenerateRapidoLabel = document.getElementById('btn-generate-rapido-label');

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

function syncRapidoSliders() {
    ['reason', 'meds', 'complaints'].forEach((line) => {
        const slider = document.getElementById(`slider-${line}`);
        if (!slider) return;
        slider.dataset.active = rapidoSelection[line];

        slider.querySelectorAll('.rapido-line-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.value === rapidoSelection[line]);
        });
    });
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

    navigator.clipboard.writeText(generatedText).then(() => {
        triggerCopyFeedback('#FF9500');
        btnGenerateRapidoLabel.textContent = 'Copiado!';
        setTimeout(() => {
            btnGenerateRapidoLabel.textContent = 'Gerar e Copiar';
        }, 1500);
    });
});

syncRapidoSliders();