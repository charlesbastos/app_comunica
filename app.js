// Configuração das imagens (Substitua pelos seus arquivos reais se necessário)
const imagensAcao = [ 'quero.jpg','escolhe.jpg', 'sim.jpg', 'não.jpg', 'não pode.jpg' , 'quero ir.jpg' , 'ó quei.jpg']; 
const imagensObjetos = ['almoçar.jpg', 'tomar café.jpg', 'café da tarde.jpg', 'café.jpg', 'manteiga.jpg', 'pão de forma.jpg', 'jantar.jpg', 'banheiro.jpg', 'tomar banho.jpg', 'celular.jpg',  'parquinho.jpg', 'caça palavras.jpg', 'biscoito piraque morango.jpg', 'batata frita palito.jpg', 'chocolate nestle.jpg', 'farofa.jpg', 'ketchup.jpg', 'pipoca.jpg', 'queijo.jpg', 'rosquinha.jpg', 'macarrão.jpg', 'queijo ralado.jpg', 'pizza.jpg'];


let itemArrastado = null;
let textoDigitadoUsuario = "";

// Variável para armazenar a voz em português selecionada (essencial para o iOS)
let vozPtBr = null;

const containerSuperior = document.getElementById('container-superior');
const containerInferior = document.getElementById('container-inferior');
const caixaFrase = document.getElementById('caixa-frase');
const btnAudio = document.getElementById('btn-audio');
const btnLimpar = document.getElementById('btn-limpar');
const chkAuto = document.getElementById('chk-auto');

const cards = [
    { id: 2, element: document.getElementById('card-2'), nomeElement: document.getElementById('nome-card-2'), btnLimparCard: document.getElementById('btn-limpar-card-2'), file: null },
    { id: 3, element: document.getElementById('card-3'), nomeElement: document.getElementById('nome-card-3'), btnLimparCard: document.getElementById('btn-limpar-card-3'), file: null },
    { id: 4, element: document.getElementById('card-4'), nomeElement: document.getElementById('nome-card-4'), btnLimparCard: document.getElementById('btn-limpar-card-4'), file: null },
    { id: 5, element: document.getElementById('card-5'), nomeElement: document.getElementById('nome-card-5'), btnLimparCard: document.getElementById('btn-limpar-card-5'), file: null }
];

function init() {
    renderMiniaturas(imagensAcao, 'imagens/acao/', containerSuperior, 'acao');
    renderMiniaturas(imagensObjetos, 'imagens/objetos/', containerInferior, 'objetos');
    configurarDragAndDrop();
    configurarBotoesLimparCard();
    carregarVozes();
    limparAplicativo();
}

// Inicialização e carregamento de vozes compatível com iOS
function carregarVozes() {
    if ('speechSynthesis' in window) {
        // O iOS carrega as vozes de forma síncrona, mas outros sistemas usam o evento onvoiceschanged
        const buscarVoz = () => {
            const vozes = window.speechSynthesis.getVoices();
            // Busca a primeira voz em português disponível (pt-BR ou pt-PT)
            vozPtBr = vozes.find(v => v.lang.includes('pt-BR') || v.lang.includes('pt'));
        };
        buscarVoz();
        if (window.speechSynthesis.onvoiceschanged !== undefined) {
            window.speechSynthesis.onvoiceschanged = buscarVoz;
        }
    }
}

function renderMiniaturas(lista, path, container, origem) {
    container.innerHTML = '';
    lista.forEach(arquivo => {
        const wrapper = document.createElement('div');
        wrapper.classList.add('miniatura-wrapper');

        const img = document.createElement('img');
        img.src = path + arquivo;
        img.classList.add('miniatura');
        img.draggable = true;
        
        const nomeSemJpg = arquivo.toLowerCase().replace('.jpg', '');
        
        const txt = document.createElement('span');
        txt.classList.add('miniatura-nome');
        txt.textContent = nomeSemJpg;

        img.addEventListener('dragstart', () => {
            itemArrastado = {
                filename: nomeSemJpg,
                origem: origem,
                src: path + arquivo
            };
        });

        img.addEventListener('dragend', () => {
            itemArrastado = null;
        });

        wrapper.appendChild(img);
        wrapper.appendChild(txt);
        container.appendChild(wrapper);
    });
}

function configurarDragAndDrop() {
    cards.forEach(cardObj => {
        const card = cardObj.element;

        card.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (itemArrastado && card.dataset.origem === itemArrastado.origem) {
                card.classList.add('drag-over');
            }
        });

        card.addEventListener('dragleave', () => {
            card.classList.remove('drag-over');
        });

        card.addEventListener('drop', (e) => {
            e.preventDefault();
            card.classList.remove('drag-over');
            
            if (!itemArrastado) return;
            if (card.dataset.origem !== itemArrastado.origem) return;

            const filename = itemArrastado.filename;
            const src = itemArrastado.src;

            if (cardObj.id === 2) {
                atualizarCard(cardObj, filename, src);
            } else if (cardObj.id === 3) {
                atualizarCard(cardObj, filename, src);
            } else if (cardObj.id === 4) {
                const card3 = cards.find(c => c.id === 3).file;
                if (card3 && card3 !== filename) {
                    atualizarCard(cardObj, filename, src);
                }
            } else if (cardObj.id === 5) {
                const card3 = cards.find(c => c.id === 3).file;
                const card4 = cards.find(c => c.id === 4).file;
                if (card3 && card4 && filename !== card3 && filename !== card4) {
                    atualizarCard(cardObj, filename, src);
                }
            }
            
            atualizarFraseEControles();
        });
    });
}

function configurarBotoesLimparCard() {
    cards.forEach(cardObj => {
        cardObj.btnLimparCard.addEventListener('click', () => {
            cardObj.element.innerHTML = '';
            cardObj.nomeElement.textContent = '';
            cardObj.file = null;
            cardObj.btnLimparCard.disabled = true;
            if (cardObj.id === 2) {
                textoDigitadoUsuario = "";
            }
            atualizarFraseEControles();
        });
    });
}

function atualizarCard(cardObj, filename, src) {
    cardObj.element.innerHTML = `<img src="${src}" alt="${filename}">`;
    cardObj.nomeElement.textContent = filename;
    cardObj.file = filename;
    cardObj.btnLimparCard.disabled = false;
}

function atualizarFraseEControles() {
    const c2 = cards.find(c => c.id === 2).file;
    const c3 = cards.find(c => c.id === 3).file;
    const c4 = cards.find(c => c.id === 4).file;
    const c5 = cards.find(c => c.id === 5).file;

    cards.forEach(cardObj => {
        cardObj.btnLimparCard.disabled = !cardObj.file;
    });

    const card2Pronto = !!c2;
    const tresPrimeirosProntos = !!(c2 && c3);

    let termosAtivos = ['gabriel'];
    if (c2) termosAtivos.push(c2);
    if (c3) termosAtivos.push(c3);
    if (c4) termosAtivos.push(c4);
    if (c5) termosAtivos.push(c5);
    const fraseBase = termosAtivos.join(' ');

    if (tresPrimeirosProntos) {
        let fraseFinal = fraseBase;
        if (textoDigitadoUsuario) {
            fraseFinal += ' ' + textoDigitadoUsuario;
        }

        caixaFrase.value = fraseFinal;
        caixaFrase.style.visibility = 'visible';
        caixaFrase.disabled = false;
        
        btnAudio.disabled = false;
        chkAuto.disabled = false;

        // ATENÇÃO: No iOS PWA, a fala automática via Drop (evento simulado) pode falhar 
        // caso o usuário não tenha feito um clique prévio na tela para dar permissão de áudio.
        if (chkAuto.checked) {
            falarFrase(fraseFinal);
        }
    } else if (card2Pronto) {
        let fraseFinal = fraseBase;
        if (textoDigitadoUsuario) {
            fraseFinal += ' ' + textoDigitadoUsuario;
        }
        caixaFrase.value = fraseFinal;
        caixaFrase.style.visibility = 'hidden';
        caixaFrase.disabled = false;
        
        btnAudio.disabled = true;
        chkAuto.disabled = true;
        chkAuto.checked = false;
    } else {
        caixaFrase.value = '';
        caixaFrase.style.visibility = 'hidden';
        caixaFrase.disabled = true;
        btnAudio.disabled = true;
        chkAuto.disabled = true;
        chkAuto.checked = false;
        textoDigitadoUsuario = "";
    }
}

// Função de fala reestruturada especificamente para as travas do iOS
function falarFrase(texto) {
    if ('speechSynthesis' in window && texto) {
        // 1. Cancela qualquer áudio em segundo plano pendente
        window.speechSynthesis.cancel();

        // 2. Instancia a fala exatamente no escopo de execução atual
        const utterance = new SpeechSynthesisUtterance(texto);
        
        // 3. Força o idioma e vincula a voz mapeada (crucial para o Safari rodar)
        utterance.lang = 'pt-BR';
        if (vozPtBr) {
            utterance.voice = vozPtBr;
        }

        // Ajustes de estabilidade para evitar cortes no iOS
        utterance.rate = 1.0; 
        utterance.pitch = 1.0;

        // 4. Executa o comando de voz
        window.speechSynthesis.speak(utterance);
    }
}

chkAuto.addEventListener('change', () => {
    atualizarFraseEControles();
});

caixaFrase.addEventListener('input', () => {
    const c2 = cards.find(c => c.id === 2).file;
    const c3 = cards.find(c => c.id === 3).file;
    const c4 = cards.find(c => c.id === 4).file;
    const c5 = cards.find(c => c.id === 5).file;

    let termosBase = ['gabriel'];
    if (c2) termosBase.push(c2);
    if (c3) termosBase.push(c3);
    if (c4) termosBase.push(c4);
    if (c5) termosBase.push(c5);
    const fraseBase = termosBase.join(' ');

    if (caixaFrase.value.startsWith(fraseBase)) {
        textoDigitadoUsuario = caixaFrase.value.substring(fraseBase.length).trim();
    } else {
        caixaFrase.value = fraseBase + (textoDigitadoUsuario ? ' ' + textoDigitadoUsuario : '');
    }
});

// Evento de clique direto ligado imediatamente à função de áudio
btnAudio.addEventListener('click', () => {
    falarFrase(caixaFrase.value);
});

function limparAplicativo() {
    cards.forEach(cardObj => {
        cardObj.element.innerHTML = '';
        cardObj.nomeElement.textContent = '';
        cardObj.file = null;
        cardObj.btnLimparCard.disabled = true;
    });
    textoDigitadoUsuario = "";
    atualizarFraseEControles();
}

btnLimpar.addEventListener('click', limparAplicativo);

window.onload = init;
