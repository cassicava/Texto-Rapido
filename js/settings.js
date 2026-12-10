window.openSettings = function() {
    if (currentMode === 'settings') return;
    currentMode = 'settings';
    isEditMode = false;

    wrapModeSlider.classList.add('hide-anim');
    wrapBack.classList.remove('hide-anim');

    hideAllTopScreens();
    settingsContainer.classList.add('active');
    syncFooterActions();
};

function closeSettings() {
    currentMode = 'list';

    wrapBack.classList.add('hide-anim');
    wrapModeSlider.classList.remove('hide-anim');

    settingsContainer.classList.remove('active');
    setTopTab(activeTopTab);
}

window.exportBackup = function() {
    const dataStr = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(texts))}`;
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute('href', dataStr);
    downloadAnchorNode.setAttribute('download', 'ubs_textos_backup.json');
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
};

window.importBackup = function(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const imported = JSON.parse(e.target.result);
            if (Array.isArray(imported)) {
                texts = imported;
                saveTexts();
                render();
                alert('Backup importado com sucesso!');
            } else {
                alert('Formato de arquivo inválido.');
            }
        } catch (err) {
            alert('Erro ao ler arquivo.');
        }
    };
    reader.readAsText(file);
};

const images = document.querySelectorAll('.carousel-img');
const caption = document.getElementById('carousel-caption');
const captionsText = [
    'Menininha e Pitico num cochilo bem agarradinhos ❤️',
    'Menininha e Peludão dividindo o almoço',
    'Gangue dos Gatos'
];
let currentImgIndex = 0;

if (images.length > 0 && caption) {
    setInterval(() => {
        images[currentImgIndex].classList.remove('active');
        currentImgIndex = (currentImgIndex + 1) % images.length;
        images[currentImgIndex].classList.add('active');
        caption.innerText = captionsText[currentImgIndex];
    }, 4000);
}

window.copyPix = function() {
    const input = document.getElementById('pix-key-input');
    input.select();
    input.setSelectionRange(0, 99999);
    navigator.clipboard.writeText(input.value);
};