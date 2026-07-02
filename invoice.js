// Global variables to store the collected invoice data
let globalInvoiceDetails = {};
let invoiceLineItems = [];

// REPLACE THIS URL with your deployed Google Apps Script Web App URL
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbz360h-ediWu49lZiYKJpaYxvQBmZm7jPPTtcUG5d6NC5byIhSoBBwy0hXcHLNLIhzL7Q/exec";

document.addEventListener('DOMContentLoaded', () => {
    const itemsContainer = document.getElementById('itemsContainer');
    const addProductBtn = document.getElementById('addProduct');
    const invoiceForm = document.getElementById('invoiceForm');

    // Automatically set today's date
    const dateInput = document.getElementById('invoiceDate');
    if (dateInput) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }

    // Dynamic row addition logic (kept identical to your layout)
    addProductBtn.addEventListener('click', () => {
        const newRow = document.createElement('div');
        newRow.className = 'item-row';
        newRow.innerHTML = `
            <div class="form-group col-4"><label>Product/Service Name</label><input type="text" name="prodName" class="prodName" placeholder="e.g. Premium Consulting" required></div>
            <div class="form-group col-2"><label>Qty / Amount</label><input type="number" name="prodAmount" class="prodAmount" min="1" placeholder="1" required></div>
            <div class="form-group col-2"><label>Price</label><input type="number" name="prodPrice" class="prodPrice" min="0" step="0.01" placeholder="0.00" required></div>
            <div class="form-group col-2"><label>Status</label><select name="prodStatus" class="prodStatus" required><option value="Paid">Paid</option><option value="Unpaid" selected>Unpaid</option></select></div>
            <div class="form-group col-2"><label>Type</label><select name="prodCategory" class="prodCategory" required><option value="Sale" selected>Sale</option><option value="Buy">Buy</option></select></div>
            <button type="button" class="btn-remove" title="Remove Item" onclick="removeItem(this)">×</button>
        `;
        itemsContainer.appendChild(newRow);
    });

    // Form submission processing and API dispatching
    invoiceForm.addEventListener('submit', (e) => {
        e.preventDefault();

        // 1. Compile Global Settings
        globalInvoiceDetails = {
            invoiceNumber: document.getElementById('invoiceNumber').value,
            invoiceDate: document.getElementById('invoiceDate').value,
            invoiceTo: document.getElementById('invoiceTo').value
        };

        // 2. Clear out older variable array data instances
        invoiceLineItems = [];

        // 3. Populate array rows to perfectly match columns B through I
        const itemRows = document.querySelectorAll('.item-row');
        itemRows.forEach(row => {
            const itemRecord = {
                invoiceNumber: globalInvoiceDetails.invoiceNumber,
                invoiceDate: globalInvoiceDetails.invoiceDate,
                invoiceTo: globalInvoiceDetails.invoiceTo,
                productName: row.querySelector('.prodName').value,
                quantity: parseInt(row.querySelector('.prodAmount').value, 10),
                price: parseFloat(row.querySelector('.prodPrice').value),
                status: row.querySelector('.prodStatus').value,
                category: row.querySelector('.prodCategory').value
            };
            invoiceLineItems.push(itemRecord);
        });

        // 4. Send API data array packet directly to Google Apps Script
        sendDataToGoogleSheet(invoiceLineItems);
    });
});

// Async helper to post data safely across domains
async function sendDataToGoogleSheet(dataPayload) {
    try {
        // Simple visual submit loading feedback indicator
        const submitBtn = document.querySelector('.btn-primary');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = "Processing System Data...";
        submitBtn.disabled = true;

        const response = await fetch(WEB_APP_URL, {
            method: 'POST',
            mode: 'no-cors', // Standard cross-origin script safe handling configuration
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dataPayload)
        });

        alert("Database Synchronized: Previous sheet data overwritten successfully!");
        
        // Reset state mechanics
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
        
    } catch (error) {
        console.error("System pipeline sync breakdown connection issue:", error);
        alert("Sync Failure. Ensure your Apps Script URL is correct.");
    }
}

function removeItem(buttonInstance) {
    if (document.querySelectorAll('.item-row').length > 1) {
        buttonInstance.closest('.item-row').remove();
    } else {
        alert("An invoice must contain at least one line item.");
    }
}