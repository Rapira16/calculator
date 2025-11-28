let display = document.getElementById('display');
let historyPanel = document.getElementById('history');
let sciMode = false;

let exprInternal = '';

function insert(val) {
    if (display.innerText === '0') display.innerText = '';
    if (val === '(') {
        display.innerText += '(';
        exprInternal += '(';
        return;
    }
    if (val === ')') {
        const open = (exprInternal.match(/\(/g) || []).length;
        const close = (exprInternal.match(/\)/g) || []).length;
        if (close < open) {
            display.innerText += ')';
            exprInternal += ')';
        }
        return;
    }

    display.innerText += val;
    exprInternal += val;
}

function insertFunction(funcDisplay, funcEval) {
    let txt = display.innerText;

    if (/^\d+(\.\d+)?$/.test(txt)) {
        display.innerText = funcDisplay + '(';
        exprInternal = funcEval + '(';
        return;
    }

    if (/[0-9)]$/.test(txt)) {
        display.innerText += '*' + funcDisplay + '(';
        exprInternal += '*' + funcEval + '(';
    } else {
        display.innerText += funcDisplay + '(';
        exprInternal += funcEval + '(';
    }
}

function clearAll() {
    display.innerText = '0';
    exprInternal = '';
}

function backspace() {
    display.innerText = display.innerText.slice(0, -1);
    exprInternal = exprInternal.slice(0, -1);
    if (display.innerText === '') {
        display.innerText = '0';
        exprInternal = '';
    }
}

function calculate() {
    try {
        let expr = exprInternal;

        let open = (expr.match(/\(/g) || []).length;
        let close = (expr.match(/\)/g) || []).length;
        while (close < open) {
            expr += ')';
            close++;
        }

        const res = eval(expr);

        let displayForHistory = display.innerText;
        let openDisplay = (displayForHistory.match(/\(/g) || []).length;
        let closeDisplay = (displayForHistory.match(/\)/g) || []).length;
        while (closeDisplay < openDisplay) {
            displayForHistory += ')';
            closeDisplay++;
        }

        addHistory(displayForHistory + ' = ' + res);

        display.innerText = res;
        exprInternal = res.toString();

    } catch {
        display.innerText = 'Ошибка';
        exprInternal = '';
    }
}


function addHistory(record) {
    const el = document.createElement('div');
    el.className = 'history-item';
    el.innerText = record;
    el.onclick = () => {
        const parts = record.split('=');
        display.innerText = parts[0].trim();
        exprInternal = display.innerText
            .replace(/sin/g, 'Math.sin')
            .replace(/cos/g, 'Math.cos')
            .replace(/tan/g, 'Math.tan')
            .replace(/log/g, 'Math.log')
            .replace(/√/g, 'Math.sqrt')
            .replace(/π/g, 'Math.PI')
            .replace(/e/g, 'Math.E');
    };
    historyPanel.appendChild(el);
}

function toggleSci() {
    sciMode = !sciMode;
    if (sciMode) addSciButtons();
    else removeSciButtons();
}

function addSciButtons() {
    const extra = document.createElement('div');
    extra.id = 'sci';
    extra.style.marginTop = '10px';
    extra.style.display = 'grid';
    extra.style.gridTemplateColumns = 'repeat(4, 1fr)';
    extra.style.gap = '10px';

    const buttons = [
        { t: 'sin', display: 'sin', eval: 'Math.sin' },
        { t: 'cos', display: 'cos', eval: 'Math.cos' },
        { t: 'tan', display: 'tan', eval: 'Math.tan' },
        { t: 'log', display: 'log', eval: 'Math.log' },
        { t: '√', display: '√', eval: 'Math.sqrt' },
        { t: 'π', display: 'π', eval: 'Math.PI' },
        { t: 'e', display: 'e', eval: 'Math.E' },
        { t: '()', display: '()', eval: '()' }
    ];

    buttons.forEach(b => {
        const btn = document.createElement('button');
        btn.innerText = b.t;
        btn.onclick = () => {
            const txt = display.innerText;

            if (['sin','cos','tan','log','√'].includes(b.t)) {
                insertFunction(b.display, b.eval);
            } else if (b.t === '()') {
                const open = (txt.match(/\(/g) || []).length;
                const close = (txt.match(/\)/g) || []).length;
                if (open > close) {
                    display.innerText += ')';
                    exprInternal += ')';
                } else {
                    display.innerText += '(';
                    exprInternal += '(';
                }
            } else if (b.t === 'π' || b.t === 'e') {
                if (/[0-9)]$/.test(txt)) {
                    display.innerText += '*';
                    exprInternal += '*';
                }
                display.innerText += b.display;
                exprInternal += b.eval;
            }
        };
        extra.appendChild(btn);
    });

    document.querySelector('.container').appendChild(extra);
}

function removeSciButtons() {
    const el = document.getElementById('sci');
    if (el) el.remove();
}
