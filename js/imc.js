let imcSelectedPhraseId = Number(localStorage.getItem('ubs-imc-phrase-id')) || (texts[0]?.id ?? null);

const imcPhraseModal = document.getElementById('imc-phrase-modal');
const imcPhraseOptionsEl = document.getElementById('imc-phrase-options');
const btnImcChoosePhrase = document.getElementById('btn-imc-choose-phrase');
const btnImcQuickPhrase = document.getElementById('btn-imc-quick-phrase');
const imcQuickPhraseWrap = document.getElementById('imc-quick-phrase-wrap');
const imcQuickPhraseTitle = document.getElementById('imc-quick-phrase-title');
const imcQuickPhraseText = document.getElementById('imc-quick-phrase-text');

function getSelectedImcPhrase() {
    if (!texts.length) return null;
    let found = texts.find((t) => t.id === imcSelectedPhraseId);
    if (!found) {
        found = texts[0];
        imcSelectedPhraseId = found.id;
        localStorage.setItem('ubs-imc-phrase-id', String(imcSelectedPhraseId));
    }
    return found;
}

function renderImcQuickPhrase() {
    if (!imcQuickPhraseTitle || !imcQuickPhraseText) return;
    const item = getSelectedImcPhrase();

    if (!item) {
        imcQuickPhraseTitle.textContent = 'Nenhum texto disponível';
        imcQuickPhraseText.textContent = 'Crie um texto na aba TEXTO para usar aqui';
        imcQuickPhraseWrap.style.setProperty('--glow-color', '#8E8E93');
        return;
    }

    imcQuickPhraseTitle.textContent = item.title;
    imcQuickPhraseText.textContent = item.text;
    imcQuickPhraseWrap.style.setProperty('--glow-color', item.color || '#007AFF');
}

window.openImcPhraseModal = function() {
    if (!imcPhraseModal || !imcPhraseOptionsEl) return;
    const current = getSelectedImcPhrase();

    if (!texts.length) {
        imcPhraseOptionsEl.innerHTML = '<p style="color: var(--text-muted); padding: 12px;">Nenhum texto cadastrado na aba TEXTO.</p>';
    } else {
        imcPhraseOptionsEl.innerHTML = texts.map((item) => {
            const isSelected = current && current.id === item.id;
            return `
                <button type="button" class="imc-phrase-option-btn ${isSelected ? 'selected' : ''}" style="--item-color: ${item.color || '#007AFF'};" onclick="selectImcPhrase(${item.id})">
                    <div class="imc-phrase-option-title">${item.title}</div>
                    <div class="imc-phrase-option-text">${item.text}</div>
                </button>
            `;
        }).join('');
    }

    imcPhraseModal.classList.add('active');
};

window.closeImcPhraseModal = function() {
    if (imcPhraseModal) {
        imcPhraseModal.classList.remove('active');
    }
};

window.selectImcPhrase = function(id) {
    imcSelectedPhraseId = id;
    localStorage.setItem('ubs-imc-phrase-id', String(id));
    renderImcQuickPhrase();
    closeImcPhraseModal();
};

if (btnImcChoosePhrase) {
    btnImcChoosePhrase.addEventListener('click', openImcPhraseModal);
}

if (btnImcQuickPhrase) {
    btnImcQuickPhrase.addEventListener('click', () => {
        const item = getSelectedImcPhrase();
        if (!item) return;

        navigator.clipboard.writeText(item.text).then(() => {
            triggerCopyFeedback(item.color || '#007AFF');
        });
    });
}

function setupInputDigitLimits() {
    const pesoInput = document.getElementById('imc-peso');
    const alturaInput = document.getElementById('imc-altura');

    function applyLimit(inputEl, maxTotalDigits, maxDecimals) {
        if (!inputEl) return;
        inputEl.addEventListener('input', () => {
            let val = inputEl.value;
            let digitCount = 0;
            let decimalCount = 0;
            let hasDecimal = false;
            let sanitized = '';

            for (const char of val) {
                if (/\d/.test(char)) {
                    if (!hasDecimal) {
                        if (digitCount < maxTotalDigits) {
                            digitCount++;
                            sanitized += char;
                        }
                    } else {
                        if (decimalCount < maxDecimals) {
                            decimalCount++;
                            sanitized += char;
                        }
                    }
                } else if (char === '.' || char === ',') {
                    if (!hasDecimal) {
                        hasDecimal = true;
                        sanitized += char;
                    }
                }
            }
            inputEl.value = sanitized;

            const wrapper = inputEl.parentElement;
            if (sanitized.length > 0) {
                wrapper.classList.add('has-value');
            } else {
                wrapper.classList.remove('has-value');
            }

            calcularIMC();
        });
    }

    applyLimit(pesoInput, 6, 3);
    applyLimit(alturaInput, 3, 2);
}

window.clearInput = function(inputId) {
    const input = document.getElementById(inputId);
    if (input) {
        input.value = '';
        input.parentElement.classList.remove('has-value');
        input.focus();
        calcularIMC();
    }
};

window.calcularIMC = function() {
    const pesoRaw = document.getElementById('imc-peso').value;
    const alturaRaw = document.getElementById('imc-altura').value;
    const marker = document.getElementById('imc-bar-marker');
    const classifEl = document.getElementById('imc-classificacao');
    const valorEl = document.getElementById('imc-valor');

    const peso = parseFloat(pesoRaw.replace(',', '.'));
    let altura = parseFloat(alturaRaw.replace(',', '.'));

    if (!peso || !altura || peso <= 0 || altura <= 0) {
        valorEl.innerText = '--';
        classifEl.innerText = 'Informe o peso e a altura';
        classifEl.style.color = 'var(--text-muted)';
        classifEl.style.backgroundColor = 'transparent';
        marker.classList.remove('active');
        return;
    }

    if (altura > 3) altura = altura / 100;

    const imc = (peso / (altura * altura)).toFixed(1);
    const imcNum = parseFloat(imc);

    let classif = '';
    let color = '';
    let pct = 0;

    if (imcNum < 18.5) {
        classif = 'Abaixo do peso';
        color = '#5AC8FA';
        pct = Math.max(2, Math.min(18, ((imcNum - 10) / (18.5 - 10)) * 20));
    } else if (imcNum <= 24.9) {
        classif = 'Peso normal';
        color = '#34C759';
        pct = 20 + ((imcNum - 18.5) / (24.9 - 18.5)) * 20;
    } else if (imcNum <= 29.9) {
        classif = 'Sobrepeso';
        color = '#FFD166';
        pct = 40 + ((imcNum - 25.0) / (29.9 - 25.0)) * 20;
    } else if (imcNum <= 34.9) {
        classif = 'Obesidade Grau I';
        color = '#FF9500';
        pct = 60 + ((imcNum - 30.0) / (34.9 - 30.0)) * 15;
    } else if (imcNum <= 39.9) {
        classif = 'Obesidade Grau II';
        color = '#FF3B30';
        pct = 75 + ((imcNum - 35.0) / (39.9 - 35.0)) * 15;
    } else {
        classif = 'Obesidade Grau III';
        color = '#AF52DE';
        pct = Math.min(98, 90 + ((imcNum - 40.0) / (50.0 - 40.0)) * 10);
    }

    valorEl.innerText = imc;
    classifEl.innerText = classif;

    classifEl.style.backgroundColor = color;
    classifEl.style.color = (color === '#FFD166' || color === '#5AC8FA') ? '#000000' : '#ffffff';

    marker.style.left = `${pct}%`;
    marker.style.borderColor = color;
    marker.classList.add('active');
};