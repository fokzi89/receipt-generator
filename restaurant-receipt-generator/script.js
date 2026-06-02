document.addEventListener('DOMContentLoaded', () => {
    // Initial setup
    const now = new Date();
    document.getElementById('restTime').value = now.toLocaleString();

    // --- Tabs Logic ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            document.getElementById(btn.dataset.target).classList.add('active');
        });
    });

    // --- Formatting Logic ---
    const formInputs = document.querySelectorAll('#receipt-form input[type="text"]');
    const formattingState = {};
    let activeInputId = null;

    formInputs.forEach(input => {
        // Default formats
        formattingState[input.id] = {
            fontSize: 12,
            bold: false,
            italic: false,
            align: 'center',
            fontFamily: 'var(--font-receipt)'
        };
        // Specific default alignments
        if(['restName', 'restAddress', 'restPhone', 'restFooter', 'restPowered'].includes(input.id)) {
            formattingState[input.id].align = 'center';
        } else {
            formattingState[input.id].align = 'left';
        }
        
        if (input.id === 'restName') {
            formattingState[input.id].fontSize = 14;
            formattingState[input.id].bold = true;
        }

        // Active field tracking
        input.addEventListener('focus', () => {
            formInputs.forEach(i => i.classList.remove('field-active'));
            input.classList.add('field-active');
            activeInputId = input.id;
        });
    });

    const btnActions = document.querySelectorAll('.toolbar button');
    btnActions.forEach(btn => {
        btn.addEventListener('click', () => {
            if (!activeInputId) return;
            const action = btn.dataset.action;
            const state = formattingState[activeInputId];
            
            if (action === 'increase-size') state.fontSize += 1;
            if (action === 'decrease-size') state.fontSize = Math.max(8, state.fontSize - 1);
            if (action === 'bold') state.bold = !state.bold;
            if (action === 'italic') state.italic = !state.italic;
            if (action === 'align-left') state.align = 'left';
            if (action === 'align-center') state.align = 'center';
            if (action === 'align-right') state.align = 'right';
            
            // Auto update preview on format change
            generateReceipts();
        });
    });

    const fontSelect = document.getElementById('font-family');
    fontSelect.addEventListener('change', () => {
        if (!activeInputId) return;
        formattingState[activeInputId].fontFamily = fontSelect.value;
        generateReceipts();
    });

    // --- Items Logic ---
    const itemsContainer = document.getElementById('items-container');
    const btnAddItem = document.getElementById('btn-add-item');
    
    let items = [
        { name: 'Burger', qty: 2, amt: 1500 },
        { name: 'Fries', qty: 1, amt: 500 },
        { name: 'Soda', qty: 2, amt: 300 }
    ];

    function renderItems() {
        itemsContainer.innerHTML = '';
        items.forEach((item, index) => {
            const row = document.createElement('div');
            row.className = 'item-row';
            row.innerHTML = `
                <input type="text" value="${item.name}" placeholder="Item Name" data-index="${index}" class="in-name">
                <input type="number" value="${item.qty}" min="1" data-index="${index}" class="in-qty">
                <input type="number" value="${item.amt}" min="0" data-index="${index}" class="in-amt">
                <button type="button" class="btn-remove" data-index="${index}">X</button>
            `;
            itemsContainer.appendChild(row);
        });
        attachItemListeners();
        calculateTotals();
    }

    function attachItemListeners() {
        document.querySelectorAll('.in-name').forEach(inpt => inpt.addEventListener('input', (e) => {
            items[e.target.dataset.index].name = e.target.value;
        }));
        document.querySelectorAll('.in-qty').forEach(inpt => inpt.addEventListener('input', (e) => {
            items[e.target.dataset.index].qty = Number(e.target.value);
            calculateTotals();
        }));
        document.querySelectorAll('.in-amt').forEach(inpt => inpt.addEventListener('input', (e) => {
            items[e.target.dataset.index].amt = Number(e.target.value);
            calculateTotals();
        }));
        document.querySelectorAll('.btn-remove').forEach(btn => btn.addEventListener('click', (e) => {
            items.splice(e.target.dataset.index, 1);
            renderItems();
        }));
    }

    btnAddItem.addEventListener('click', () => {
        items.push({ name: '', qty: 1, amt: 0 });
        renderItems();
    });

    // --- Totals Logic ---
    const vatInput = document.getElementById('vatPercent');
    const dispSub = document.getElementById('display-subtotal');
    const dispVat = document.getElementById('display-vat');
    const dispTotal = document.getElementById('display-total');

    function calculateTotals() {
        let subtotal = 0;
        items.forEach(item => {
            subtotal += (item.qty * item.amt);
        });
        const vatPercent = Number(vatInput.value) || 0;
        const vatAmount = (subtotal * vatPercent) / 100;
        const total = subtotal + vatAmount;

        dispSub.textContent = subtotal.toFixed(2);
        dispVat.textContent = vatAmount.toFixed(2);
        dispTotal.textContent = total.toFixed(2);
        
        return { subtotal, vatPercent, vatAmount, total };
    }

    vatInput.addEventListener('input', calculateTotals);
    renderItems();

    // --- Generation & Rendering ---
    const btnGenerate = document.getElementById('btn-generate');
    const previewContainer = document.getElementById('a4-preview');
    const template = document.getElementById('receipt-template');

    function applyFormat(element, inputId) {
        if (!element || !formattingState[inputId]) return;
        const state = formattingState[inputId];
        element.style.fontSize = state.fontSize + 'px';
        element.style.fontWeight = state.bold ? 'bold' : 'normal';
        element.style.fontStyle = state.italic ? 'italic' : 'normal';
        element.style.textAlign = state.align;
        element.style.fontFamily = state.fontFamily;
    }

    function generateReceipts() {
        previewContainer.innerHTML = '';
        const totals = calculateTotals();

        for (let i = 0; i < 3; i++) {
            const clone = template.content.cloneNode(true);
            
            // Populate Details and apply formats
            formInputs.forEach(input => {
                const targetId = input.dataset.targetId;
                if (!targetId) return;
                const targets = clone.querySelectorAll('#' + targetId);
                targets.forEach(t => {
                    t.textContent = input.value;
                    applyFormat(t, input.id);
                });
            });

            // Populate Items
            const rItemsList = clone.querySelector('.r-items-list');
            items.forEach(item => {
                const rItem = document.createElement('div');
                rItem.className = 'r-item';
                rItem.innerHTML = `
                    <span class="item-name">${item.name}</span>
                    <span class="item-qty">${item.qty}</span>
                    <span class="item-amt">${(item.qty * item.amt).toFixed(2)}</span>
                `;
                rItemsList.appendChild(rItem);
            });

            // Populate Totals
            clone.querySelector('.val-subtotal').textContent = totals.subtotal.toFixed(2);
            clone.querySelector('.val-vat-perc').textContent = totals.vatPercent;
            clone.querySelector('.val-vat-amt').textContent = totals.vatAmount.toFixed(2);
            clone.querySelector('.val-total').textContent = totals.total.toFixed(2);

            previewContainer.appendChild(clone);
        }
    }

    btnGenerate.addEventListener('click', generateReceipts);
    
    // Auto-update on typing for better UX
    formInputs.forEach(input => input.addEventListener('input', generateReceipts));

    // Initial load
    generateReceipts();

    // --- Print ---
    const btnPrint = document.getElementById('btn-print');
    btnPrint.addEventListener('click', () => {
        generateReceipts();
        window.print();
    });
});
