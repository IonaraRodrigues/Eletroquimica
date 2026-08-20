let modoAtual = "pilha";
let rodando = false;
let pontePresente = true;
let fiosInvertidos = false;
let loopAnimacao = null;

let temperatura = 25; 
let tempoCiclo = 2400; 

let massaEsq = 100;
let massaDir = 100;

const voltimetro = document.getElementById('voltimetro');
const fioCondutor = document.getElementById('fio-condutor');
const sinalEsq = document.getElementById('sinal-esq');
const sinalDir = document.getElementById('sinal-dir');
const labelEsq = document.getElementById('label-micro-esq');
const labelDir = document.getElementById('label-micro-dir');
const lensEsq = document.getElementById('lens-esq');
const lensDir = document.getElementById('lens-dir');
const descMacro = document.getElementById('desc-macro');
const descMicro = document.getElementById('desc-micro');
const statusAcessivel = document.getElementById('status-acessivel');
const ponteVisual = document.getElementById('ponte-salina');
const btnPonte = document.getElementById('btn-ponte');
const btnFios = document.getElementById('btn-fios');
const barEsq = document.getElementById('bar-esq');
const barDir = document.getElementById('bar-dir');
const placaEsq = document.getElementById('placa-esq');
const placaDir = document.getElementById('placa-dir');

function iniciarLentesIniciais() {
    lensEsq.innerHTML = `<div class="particle" style="width:20px; height:20px; background:#94a3b8; left:35px; top:60px; border-radius:4px;">Zn</div>`;
    lensDir.innerHTML = `<div class="particle" style="width:20px; height:20px; background:#2563eb; left:45px; top:70px;">Cu²⁺</div>`;
}

function atualizarTemperatura(valor) {
    temperatura = parseInt(valor);
    document.getElementById('val-temp').innerText = temperatura;
    tempoCiclo = 3500 - (temperatura * 25); 
    if (rodando) {
        clearInterval(loopAnimacao);
        loopAnimacao = setInterval(processarCicloQuimico, tempoCiclo);
    }
}

function alternarInversaoFios() {
    fiosInvertidos = !fiosInvertidos;
    if (fiosInvertidos) {
        fioCondutor.classList.add('inverted');
        btnFios.innerText = "Fios Normais";
        btnFios.classList.add('active-mode');
    } else {
        fioCondutor.classList.remove('inverted');
        btnFios.innerText = "Inverter Fios";
        btnFios.classList.remove('active-mode');
    }
    configurarInterfacePorModo();
    if (rodando) atualizarPainelMacro();
}

function mudarModo() {
    desligarSistema();
    modoAtual = document.getElementById('select-modo').value;
    configurarInterfacePorModo();
}

function configurarInterfacePorModo() {
    if (modoAtual === "pilha") {
        sinalEsq.innerText = fiosInvertidos ? "(+)" : "(−)";
        sinalDir.innerText = fiosInvertidos ? "(−)" : "(+)";
        labelEsq.innerText = fiosInvertidos ? "Cátodo (Redução): Zn" : "Ânodo (Oxidação): Zn";
        labelDir.innerText = fiosInvertidos ? "Ânodo (Oxidação): Cu" : "Cátodo (Redução): Cu";
    } else {
        sinalEsq.innerText = fiosInvertidos ? "(−)" : "(+)";
        sinalDir.innerText = fiosInvertidos ? "(+)" : "(−)";
        labelEsq.innerText = fiosInvertidos ? "Cátodo (Redução): Zn" : "Ânodo (Oxidação): Zn";
        labelDir.innerText = fiosInvertidos ? "Ânodo (Oxidação): Cu" : "Cátodo (Redução): Cu";
    }
    iniciarLentesIniciais();
}

function alternarPonteSalina() {
    pontePresente = !pontePresente;
    if (!pontePresente) {
        ponteVisual.classList.add('hidden');
        btnPonte.innerText = "Inserir Ponte Salina";
        btnPonte.classList.add('active-mode');
    } else {
        ponteVisual.classList.remove('hidden');
        btnPonte.innerText = "Remover Ponte Salina";
        btnPonte.classList.remove('active-mode');
    }
    if (rodando) atualizarPainelMacro();
}

function atualizarPainelMacro() {
    voltimetro.className = "voltmeter";
    if (!pontePresente) {
        voltimetro.innerText = "0.00 V";
        descMacro.innerHTML = "<strong>Circuito Interrompido!</strong> A ausência da ponte salina impede o equilíbrio de cargas.";
        return;
    }

    if (modoAtual === "pilha") {
        if (fiosInvertidos) {
            voltimetro.innerText = "-1.10 V";
            voltimetro.classList.add('active-neg');
            descMacro.innerHTML = "<strong>Aviso de Polaridade!</strong> Fios invertidos. O fluxo elétrico corre ao contrário do marcador.";
        } else {
            voltimetro.innerText = "1.10 V";
            voltimetro.classList.add('active-pilha');
            descMacro.innerHTML = "<strong>Pilha Ativa!</strong> Reação espontânea gerando energia estável.";
        }
    } else {
        voltimetro.innerText = "Gerador: 2.00 V";
        voltimetro.classList.add('active-letro');
        descMacro.innerHTML = fiosInvertidos 
            ? "<strong>Eletrólise Invertida!</strong> Fios cruzados alteraram o sentido dos eletrodos forçados."
            : "<strong>Eletrólise Ativa!</strong> A força externa do gerador obriga os elétrons a voltarem.";
    }
}

function ligarSistema() {
    if (rodando) return;
    rodando = true;
    atualizarPainelMacro();
    configurarInterfacePorModo();
    descMicro.innerHTML = "Use o controle deslizante de temperatura para afetar a velocidade da reação cinética.";
    loopAnimacao = setInterval(processarCicloQuimico, tempoCiclo);
}

function processarCicloQuimico() {
    if (!pontePresente) return;
    let sentidoDireito = (modoAtual === "pilha") ? !fiosInvertidos : fiosInvertidos;

    if (sentidoDireito) {
        animarFluxoEsquerdaParaDireita();
        if(massaEsq > 10) massaEsq -= 2;
        if(massaDir < 190) massaDir += 2;
    } else {
        animarFluxoDireitaParaEsquerda();
        if(massaEsq < 190) massaEsq += 2;
        if(massaDir > 10) massaDir -= 2;
    }
    atualizarRendimentoVisual();
}

function atualizarRendimentoVisual() {
    barEsq.style.width = `${(massaEsq/200)*100}%`;
    barEsq.innerText = `${massaEsq}g`;
    barDir.style.width = `${(massaDir/200)*100}%`;
    barDir.innerText = `${massaDir}g`;

    let largEsq = 10 + (massaEsq * 0.24);
    let largDir = 10 + (massaDir * 0.24);
    placaEsq.style.width = `${largEsq}px`;
    placaDir.style.width = `${largDir}px`;
}

function desligarSistema() {
    rodando = false;
    clearInterval(loopAnimacao);
    voltimetro.className = "voltmeter";
    voltimetro.innerText = "0.00 V";
    massaEsq = 100;
    massaDir = 100;
    descMacro.innerText = "O laboratório está desligado.";
    descMicro.innerText = "Partículas em repouso térmico.";
    atualizarRendimentoVisual();
    iniciarLentesIniciais();
}

function animarFluxoEsquerdaParaDireita() {
    let tAnim = (tempoCiclo / 2.5) / 1000;
    const atomo = document.createElement('div');
    atomo.className = 'particle';
    atomo.style.cssText = `width:22px; height:22px; background:#94a3b8; left:0px; top:40px; border-radius:4px; transition: all ${tAnim}s ease-in-out;`;
    atomo.innerText = "Zn";
    lensEsq.appendChild(atomo);

    setTimeout(() => {
        atomo.style.left = "50px"; atomo.style.top = "50px";
        atomo.style.background = "#64748b"; atomo.style.borderRadius = "50%";
        atomo.innerText = "Zn²⁺"; 
        const e = document.createElement('div');
        e.className = 'particle electron';
        e.style.cssText = `left:55px; top:45px; transition: all ${tAnim/2}s ease-in-out;`;
        e.innerText = "e⁻";
        lensEsq.appendChild(e);
        setTimeout(() => { e.style.top = "-20px"; setTimeout(() => e.remove(), tempoCiclo/3); }, 100);
    }, tempoCiclo/5);
    setTimeout(() => atomo.remove(), tempoCiclo - 100);

    const eDir = document.createElement('div');
    eDir.className = 'particle electron';
    eDir.style.cssText = `left:100px; top:-10px; transition: all ${tAnim/2}s ease-in-out;`;
    eDir.innerText = "e⁻";
    lensDir.appendChild(eDir);

    const ion = document.createElement('div');
    ion.className = 'particle';
    ion.style.cssText = `width:20px; height:20px; background:#2563eb; left:40px; top:70px; transition: all ${tAnim}s ease-in-out;`;
    ion.innerText = "Cu²⁺";
    lensDir.appendChild(ion);

    setTimeout(() => { eDir.style.top = "50px"; eDir.style.left = "105px"; ion.style.left = "105px"; ion.style.top = "60px"; }, 300);
    setTimeout(() => { eDir.remove(); ion.style.background = "#ea580c"; ion.style.borderRadius = "4px"; ion.innerText = "Cu"; }, tempoCiclo/2);
    setTimeout(() => ion.remove(), tempoCiclo - 100);
}

function animarFluxoDireitaParaEsquerda() {
    let tAnim = (tempoCiclo / 2.5) / 1000;
    const atomoCu = document.createElement('div');
    atomoCu.className = 'particle';
    atomoCu.style.cssText = `width:22px; height:22px; background:#ea580c; left:110px; top:40px; border-radius:4px; transition: all ${tAnim}s ease-in-out;`;
    atomoCu.innerText = "Cu";
    lensDir.appendChild(atomoCu);

    setTimeout(() => {
        atomoCu.style.left = "40px"; atomoCu.style.top = "60px";
        atomoCu.style.background = "#2563eb"; atomoCu.style.borderRadius = "50%";
        atomoCu.innerText = "Cu²⁺"; 
        const e = document.createElement('div');
        e.className = 'particle electron';
        e.style.cssText = `left:50px; top:50px; transition: all ${tAnim/2}s ease-in-out;`;
        e.innerText = "e⁻";
        lensDir.appendChild(e);
        setTimeout(() => { e.style.top = "-20px"; setTimeout(() => e.remove(), tempoCiclo/3); }, 100);
    }, tempoCiclo/5);
    setTimeout(() => atomoCu.remove(), tempoCiclo - 100);

    const eEsq = document.createElement('div');
    eEsq.className = 'particle electron';
    eEsq.style.cssText = `left:40px; top:-10px; transition: all ${tAnim/2}s ease-in-out;`;
    eEsq.innerText = "e⁻";
    lensEsq.appendChild(eEsq);

    const ionZn = document.createElement('div');
    ionZn.className = 'particle';
    ionZn.style.cssText = `width:20px; height:20px; background:#64748b; left:50px; top:70px; transition: all ${tAnim}s ease-in-out;`;
    ionZn.innerText = "Zn²⁺";
    lensEsq.appendChild(ionZn);

  setTimeout(() => { eEsq.style.top = "50px"; eEsq.style.left = "15px"; ionZn.style.left = "15px"; ionZn.style.top = "50px"; }, 300);
  setTimeout(() => { eEsq.remove(); ionZn.style.background = "#94a3b8"; ionZn.style.borderRadius = "4px"; ionZn.innerText = "Zn"; }, tempoCiclo/2);
  setTimeout(() => ionZn.remove(), tempoCiclo - 100);
}
iniciarLentesIniciais();
atualizarRendimentoVisual();
