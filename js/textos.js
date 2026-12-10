function autoResizeTextarea() {
    inlineInputText.style.height = 'auto';
    inlineInputText.style.height = `${inlineInputText.scrollHeight}px`;
}

inlineInputText.addEventListener('input', autoResizeTextarea);

function renderFilterBar() {
    if (!filterBar) return;

    if (activeTopTab !== 'text' || currentMode !== 'list' || isEditMode) {
        filterBar.classList.add('hidden');
        return;
    }

    filterBar.classList.remove('hidden');
    filterBar.style.display = 'flex';

    const AVAILABLE_COLORS = [
        '#007AFF', // Azul
        '#FF99C8', // Rosa
        '#FFD166', // Amarelo
        '#5AC8FA', // Azul claro
        '#34C759', // Verde
        '#AF52DE', // Roxo
        '#FF3B30'  // Vermelho
    ];

    const existingColors = new Set(texts.map((t) => t.color));
    const activeColors = AVAILABLE_COLORS.filter((color) => existingColors.has(color));

    let html = `
        <button type="button" class="filter-btn filter-all ${activeFilter === null ? 'selected' : ''}" style="--filter-color: #8E8E93;" onclick="setFilter(null)" title="Mostrar Todos">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
        </button>
    `;

    activeColors.forEach((color) => {
        const isSelected = activeFilter === color;
        html += `<button type="button" class="filter-btn ${isSelected ? 'selected' : ''}" style="background-color: ${color}; --filter-color: ${color};" onclick="setFilter('${color}')" aria-label="Filtrar por cor"></button>`;
    });

    filterBar.innerHTML = html;
}

window.setFilter = function(color) {
    activeFilter = color;
    render();
    renderFilterBar();
};

function render() {
    cardList.innerHTML = '';

    let filteredTexts = texts;
    if (activeFilter !== null) {
        filteredTexts = texts.filter((t) => t.color === activeFilter);
    }

    if (filteredTexts.length === 0 && activeFilter !== null) {
        activeFilter = null;
        renderFilterBar();
        render();
        return;
    }

    filteredTexts.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'glow-wrapper card-wrapper';
        div.style.setProperty('--glow-color', item.color || '#007AFF');
        div.style.animationDelay = `${index * 0.05}s`;

        let contentHtml = `
            <div class="glow-inner card-content" onclick="!isEditMode && copyText(${item.id})">
                <div class="card-title">${item.title}</div>
                <div class="card-text">${item.text}</div>
        `;

        if (isEditMode) {
            contentHtml += `
                <div class="edit-mode-ui" onclick="event.stopPropagation()">
                    <div class="reorder-actions">
                        <button type="button" class="arrow-btn" onclick="moveItem(${index}, -1)" ${index === 0 ? 'disabled' : ''}>
                            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="18 15 12 9 6 15"></polyline></svg>
                        </button>
                        <button type="button" class="arrow-btn" onclick="moveItem(${index}, 1)" ${index === filteredTexts.length - 1 ? 'disabled' : ''}>
                            <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                        </button>
                    </div>
                    <div class="divider-vertical"></div>
                    <div class="edit-actions">
                        <div class="circle-wrapper" style="--glow-color: #007AFF;">
                            <button type="button" class="circle-btn" onclick="openEdit(${item.id})">
                                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                            </button>
                        </div>
                        <div class="circle-wrapper" style="--glow-color: #FF3B30;">
                            <button type="button" class="circle-btn" onclick="confirmDelete(${item.id})">
                                <svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        contentHtml += `</div>`;
        div.innerHTML = contentHtml;
        attachGlow(div);
        cardList.appendChild(div);
    });

    renderFilterBar();
}

window.moveItem = function(index, direction) {
    if (activeFilter !== null) {
        const filtered = texts.filter((f) => f.color === activeFilter);
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= filtered.length) return;

        const globalIndex = texts.findIndex((t) => t.id === filtered[index].id);
        const globalTargetIndex = texts.findIndex((t) => t.id === filtered[targetIndex].id);

        const temp = texts[globalIndex];
        texts[globalIndex] = texts[globalTargetIndex];
        texts[globalTargetIndex] = temp;
    } else {
        if (index + direction < 0 || index + direction >= texts.length) return;
        const temp = texts[index];
        texts[index] = texts[index + direction];
        texts[index + direction] = temp;
    }

    saveTexts();
    render();
};

window.copyText = function(id) {
    const item = texts.find((t) => t.id === id);
    if (!item) return;

    navigator.clipboard.writeText(item.text).then(() => {
        triggerCopyFeedback(item.color);
    });
};

document.querySelectorAll('.color-swatch').forEach((swatch) => {
    swatch.addEventListener('click', function() {
        document.querySelectorAll('.color-swatch').forEach((s) => s.classList.remove('selected'));
        this.classList.add('selected');
        selectedColor = this.dataset.color;
    });
});

function openCreateMode() {
    currentMode = 'create';
    isEditMode = false;
    editingId = null;

    document.getElementById('inline-form-title').innerText = 'Novo Texto';
    document.getElementById('inline-input-title').value = '';
    inlineInputText.value = '';

    document.querySelectorAll('.color-swatch').forEach((s) => s.classList.remove('selected'));
    document.querySelector('.color-swatch[data-color="#007AFF"]').classList.add('selected');
    selectedColor = '#007AFF';

    wrapModeSlider.classList.add('hide-anim');
    wrapBack.classList.remove('hide-anim');

    hideAllTopScreens();
    inlineCreateContainer.classList.add('active');
    syncFooterActions();

    setTimeout(() => {
        document.getElementById('inline-input-title').focus();
        autoResizeTextarea();
    }, 350);
}

window.openEdit = function(id) {
    const item = texts.find((t) => t.id === id);
    if (!item) return;

    currentMode = 'edit-item';
    editingId = id;

    document.getElementById('inline-form-title').innerText = 'Editar Texto';
    document.getElementById('inline-input-title').value = item.title;
    inlineInputText.value = item.text;

    document.querySelectorAll('.color-swatch').forEach((s) => s.classList.remove('selected'));
    const swatch = document.querySelector(`.color-swatch[data-color="${item.color}"]`);
    if (swatch) {
        swatch.classList.add('selected');
        selectedColor = item.color;
    } else {
        document.querySelector('.color-swatch[data-color="#007AFF"]').classList.add('selected');
        selectedColor = '#007AFF';
    }

    wrapModeSlider.classList.add('hide-anim');
    wrapBack.classList.remove('hide-anim');

    hideAllTopScreens();
    inlineCreateContainer.classList.add('active');
    syncFooterActions();

    setTimeout(autoResizeTextarea, 50);
};

document.getElementById('inline-btn-save').addEventListener('click', () => {
    const title = document.getElementById('inline-input-title').value.trim();
    const text = inlineInputText.value.trim();

    if (!title || !text) return;

    if (editingId) {
        const index = texts.findIndex((t) => t.id === editingId);
        if (index > -1) {
            texts[index] = { ...texts[index], title, text, color: selectedColor };
        }
    } else {
        texts.unshift({
            id: Date.now(),
            title,
            text,
            color: selectedColor
        });
        activeFilter = null;
    }

    saveTexts();
    closeInlineForm();
});

function closeInlineForm() {
    currentMode = 'list';

    wrapBack.classList.add('hide-anim');
    wrapModeSlider.classList.remove('hide-anim');

    inlineCreateContainer.classList.remove('active');
    if (activeTopTab === 'text') {
        cardList.classList.remove('hidden');
    }

    if (editingId) {
        isEditMode = true;
    }

    syncFooterActions();
    render();
}

window.confirmDelete = function(id) {
    deleteTargetId = id;
    confirmModal.classList.add('active');
};

window.closeConfirmModal = function() {
    confirmModal.classList.remove('active');
    deleteTargetId = null;
};

window.executeDelete = function() {
    if (deleteTargetId !== null) {
        texts = texts.filter((t) => t.id !== deleteTargetId);
        saveTexts();
        render();
        closeConfirmModal();
    }
};