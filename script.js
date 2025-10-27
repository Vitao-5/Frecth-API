// script para buscar CEP e salvar/recuperar dados do formulário no localStorage
const STORAGE_KEY = 'formEndereco';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form');
    if (!form) return;

    // Restaurar dados salvos
    restoreForm();

    // Escutar mudanças nos campos do formulário e salvar automaticamente
    Array.from(form.elements).forEach(el => {
        if (!el.name && !el.id) return;
        if (el.type === 'submit' || el.type === 'button' || el.type === 'file') return;
        const eventType = (el.tagName === 'SELECT' || el.type === 'checkbox' || el.type === 'radio') ? 'change' : 'input';
        el.addEventListener(eventType, saveForm);
    });

        // Botão para limpar rascunho manualmente
        const clearBtn = document.getElementById('clearDraft');
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                localStorage.removeItem(STORAGE_KEY);
                form.reset();
                showSaveStatus('Rascunho limpo');
            });
        }

    // Ao submeter, limpar os dados salvos (opcional) e prevenir envio real para demo
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        localStorage.removeItem(STORAGE_KEY);
        alert('Dados cadastrados e armazenamento local limpo.');
        form.reset();
    });

    // Busca do CEP (ao sair do campo)
    const cepInput = document.getElementById('cep');
    if (cepInput) {
        cepInput.addEventListener('blur', async (e) => {
            const cepValue = (e.target.value || '').replace(/\D/g, '');
            if (cepValue.length !== 8) return;
            try {
                const resp = await fetch(`https://viacep.com.br/ws/${cepValue}/json/`);
                const data = await resp.json();
                if (!data.erro) {
                    const setIfExists = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
                    setIfExists('logradouro', data.logradouro);
                    setIfExists('bairro', data.bairro);
                    setIfExists('cidade', data.localidade);
                    setIfExists('estado', data.uf);
                    saveForm(); // salvar automaticamente após preencher
                } else {
                    alert('CEP não encontrado!');
                }
            } catch (err) {
                console.error('Erro ao buscar o CEP:', err);
            }
        });
    }
});

function saveForm() {
    const form = document.querySelector('form');
    if (!form) return;
    const data = {};
    Array.from(form.elements).forEach(el => {
        if (!el.name && !el.id) return;
        if (el.type === 'submit' || el.type === 'button' || el.type === 'file') return;
        const key = el.id || el.name;
        if (el.type === 'checkbox') {
            data[key] = el.checked;
        } else if (el.type === 'radio') {
            if (el.checked) data[key] = el.value;
        } else {
            data[key] = el.value;
        }
    });
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        showSaveStatus('Rascunho salvo');
    } catch (err) {
        console.error('Erro ao salvar no localStorage:', err);
    }
}

function restoreForm() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        const form = document.querySelector('form');
        if (!form) return;
        Array.from(form.elements).forEach(el => {
            const key = el.id || el.name;
            if (!key || !(key in data)) return;
            if (el.type === 'checkbox') {
                el.checked = !!data[key];
            } else if (el.type === 'radio') {
                el.checked = (data[key] === el.value);
            } else {
                el.value = data[key];
            }
        });
    } catch (err) {
        console.error('Erro ao restaurar dados do localStorage:', err);
    }
}

function showSaveStatus(message) {
    const el = document.getElementById('saveStatus');
    if (!el) return;
    el.textContent = message || 'Rascunho salvo';
    el.classList.add('visible');
    // remover a mensagem após 3s
    clearTimeout(el._hideTimeout);
    el._hideTimeout = setTimeout(() => {
        el.classList.remove('visible');
    }, 3000);
}