document.addEventListener('DOMContentLoaded', () => {
    // Input elements
    const inputs = {
        amount: document.getElementById('inputAmount'),
        type: document.getElementById('inputType'),
        date: document.getElementById('inputDate'),
        sessionId: document.getElementById('inputSessionId'),
        refId: document.getElementById('inputRefId'),
        debitAcc: document.getElementById('inputDebitAcc'),
        creditAcc: document.getElementById('inputCreditAcc'),
        beneficiary: document.getElementById('inputBeneficiary'),
        bank: document.getElementById('inputBank'),
        narration: document.getElementById('inputNarration')
    };

    // Display elements
    const displays = {
        amountTop: document.getElementById('displayAmountTop'),
        amountBottom: document.getElementById('displayAmountBottom'),
        type: document.getElementById('displayType'),
        date: document.getElementById('displayDate'),
        sessionId: document.getElementById('displaySessionId'),
        refId: document.getElementById('displayRefId'),
        debitAcc: document.getElementById('displayDebitAcc'),
        creditAcc: document.getElementById('displayCreditAcc'),
        beneficiary: document.getElementById('displayBeneficiary'),
        bank: document.getElementById('displayBank'),
        narration: document.getElementById('displayNarration')
    };

    // Function to update receipt preview
    function updateReceipt() {
        displays.amountTop.textContent = inputs.amount.value;
        displays.amountBottom.textContent = inputs.amount.value;
        displays.type.textContent = inputs.type.value;
        displays.date.textContent = inputs.date.value;
        displays.sessionId.textContent = inputs.sessionId.value;
        displays.refId.textContent = inputs.refId.value;
        displays.debitAcc.textContent = inputs.debitAcc.value;
        displays.creditAcc.textContent = inputs.creditAcc.value;
        displays.beneficiary.textContent = inputs.beneficiary.value;
        displays.bank.textContent = inputs.bank.value;
        displays.narration.textContent = inputs.narration.value;
    }

    // Add event listeners to all inputs
    Object.values(inputs).forEach(input => {
        input.addEventListener('input', updateReceipt);
    });

    // Prepare print version
    window.addEventListener('beforeprint', () => {
        const printContainer = document.querySelector('.print-only');
        const originalReceipt = document.getElementById('receipt');
        
        // Clone the receipt for printing to isolate it
        printContainer.innerHTML = '';
        const clonedReceipt = originalReceipt.cloneNode(true);
        // Remove id to avoid duplicates
        clonedReceipt.removeAttribute('id');
        printContainer.appendChild(clonedReceipt);
    });
});
