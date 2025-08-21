// Cashflow Intelligente Svizzera 2025 - JavaScript

// Application Data
const appData = {
    amministratori: ["Dario", "Sara", "Karim"],
    valute: ["EUR", "CHF", "USD"],
    mesi: ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"],
    mesi_completi: ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"],
    tassi_iniziali: {"EURCHF": 1.08, "USDCHF": 0.92, "EURUSD": 1.17},
    categorie_entrate: ["Commissioni Immobiliari", "Consulenze", "Vendita Prodotto", "Noleggio", "Abbonamento", "Compenso Personale", "Altri Ricavi"],
    categorie_spese: ["Auto/Trasporti", "Benzina", "Marketing", "Ufficio", "Cene/Pranzi", "Formazione", "Investimenti", "Attrezzatura", "Assicurazioni", "Altre Spese"],
    spese_condivise: ["Affitto Ufficio", "Utenze", "Software", "Marketing Aziendale", "Assicurazioni", "Altro"],
    kpi_labels: ["Entrate Totali", "Spese Totali", "Netto Anno", "Liquidità CHF"],
    sottocategorie_esempio: ["Agenzia Como", "Metropolis Lugano", "Cliente VIP", "Formazione Digital", "Auto Aziendale", "Meeting Clienti", "Software CRM", "Hardware Ufficio"]
};

// Global State
let exchangeRates = { ...appData.tassi_iniziali };
let currentAdmin = 'Dario';
let currentAdminCurrency = 'CHF';
let adminTransactions = {};
let sharedExpensesData = {};
let charts = {};
let transactions = [];
let filteredTransactions = [];
let currentPage = 1;
let transactionsPerPage = 10;

// Initialize admin transactions structure
appData.amministratori.forEach(admin => {
    adminTransactions[admin] = {};
    appData.mesi.forEach((mese, index) => {
        adminTransactions[admin][index] = [];
    });
});

// DOM Elements
let timeElement, navButtons, sections, adminTabs, toastContainer;
let addTransactionModal, monthDetailsModal, sharedExpenseModal;

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM Content Loaded - Initializing calendar application...');
    
    try {
        // Initialize DOM elements
        timeElement = document.getElementById('currentTime');
        navButtons = document.querySelectorAll('.nav-btn');
        sections = document.querySelectorAll('.section');
        adminTabs = document.querySelectorAll('.admin-tab');
        toastContainer = document.getElementById('toast-container');
        addTransactionModal = document.getElementById('add-transaction-modal');
        monthDetailsModal = document.getElementById('month-details-modal');
        sharedExpenseModal = document.getElementById('add-row-modal');

        console.log('DOM elements found:', {
            timeElement: !!timeElement,
            navButtons: navButtons.length,
            sections: sections.length,
            adminTabs: adminTabs.length,
            addTransactionModal: !!addTransactionModal,
            monthDetailsModal: !!monthDetailsModal,
            toastContainer: !!toastContainer
        });

        // Initialize all components
        initializeTime();
        initializeNavigation();
        initializeAdminCalendar();
        initializeTransactionModal();
        initializeMonthDetailsModal();
        initializeSharedExpenses();
        initializeExchangeRates();
        initializeCashflowDetail();
        updateKPIs();
        
        // Initialize charts after a short delay
        setTimeout(() => {
            try {
                initializeDashboardCharts();
                initializeDetailedCharts();
                initializeMultiCurrencyCharts();
            } catch (error) {
                console.error('Error initializing charts:', error);
            }
        }, 500);
        
        // Start real-time updates
        setInterval(updateTime, 1000);
        setInterval(updateExchangeRates, 5000);
        
        // Generate sample data
        generateSampleTransactions();
        updateCalendarView();
        updateMultiCurrencyAnalysis();
        
        // Welcome message
        setTimeout(() => {
            showToast('success', 'Benvenuto!', 'Vista calendario implementata con successo');
        }, 1000);
        
        console.log('Calendar application initialization completed successfully');
        
    } catch (error) {
        console.error('Error during application initialization:', error);
    }
});

// Time Management
function initializeTime() {
    updateTime();
}

function updateTime() {
    if (!timeElement) return;
    
    const now = new Date();
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'Europe/Zurich'
    };
    timeElement.textContent = now.toLocaleDateString('it-IT', options);
}

// Navigation
function initializeNavigation() {
    console.log('Initializing navigation...');
    
    if (!navButtons || navButtons.length === 0) {
        console.error('Navigation buttons not found');
        return;
    }
    
    navButtons.forEach((button, index) => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            const targetSection = this.dataset.section;
            switchSection(targetSection);
            
            // Update active states
            navButtons.forEach(btn => {
                btn.classList.remove('active');
                btn.classList.add('btn--outline');
                btn.classList.remove('btn--primary');
            });
            
            this.classList.add('active');
            this.classList.remove('btn--outline');
            this.classList.add('btn--primary');
        });
    });
}

function switchSection(sectionId) {
    console.log('Switching to section:', sectionId);
    
    if (!sections || sections.length === 0) {
        console.error('Sections not found');
        return;
    }
    
    // Hide all sections
    sections.forEach(section => {
        section.classList.remove('active');
        section.style.display = 'none';
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        targetSection.style.display = 'block';
        
        // Update data based on section
        if (sectionId === 'administrators') {
            setTimeout(() => {
                updateCalendarView();
                updateMultiCurrencyAnalysis();
            }, 100);
        } else if (sectionId === 'charts') {
            setTimeout(updateDetailedCharts, 100);
        } else if (sectionId === 'dashboard') {
            setTimeout(updateDashboardCharts, 100);
        } else if (sectionId === 'cashflow-detail') {
            setTimeout(() => {
                updateTransactionsTable();
                updateSummaryCards();
            }, 100);
        }
    }
}

// Admin Calendar Management
function initializeAdminCalendar() {
    console.log('Initializing admin calendar...');
    
    // Initialize admin tabs
    if (adminTabs && adminTabs.length > 0) {
        adminTabs.forEach(tab => {
            tab.addEventListener('click', function(e) {
                e.preventDefault();
                const targetAdmin = this.dataset.admin;
                switchAdmin(targetAdmin);
                
                // Update active states
                adminTabs.forEach(btn => {
                    btn.classList.remove('active');
                    btn.classList.add('btn--outline');
                    btn.classList.remove('btn--primary');
                });
                
                this.classList.add('active');
                this.classList.remove('btn--outline');
                this.classList.add('btn--primary');
            });
        });
    }
    
    // Initialize currency selector
    const currencySelect = document.getElementById('admin-currency');
    if (currencySelect) {
        currencySelect.addEventListener('change', function() {
            currentAdminCurrency = this.value;
            updateCalendarView();
            updateMultiCurrencyAnalysis();
            updateQuickStats();
        });
    }
    
    // Initialize add transaction button
    const addTransactionBtn = document.getElementById('add-transaction-btn');
    if (addTransactionBtn) {
        addTransactionBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showAddTransactionModal();
        });
    }
    
    // Generate calendar grid
    generateCalendarGrid();
}

function switchAdmin(adminName) {
    console.log('Switching to admin:', adminName);
    currentAdmin = adminName;
    updateCalendarView();
    updateMultiCurrencyAnalysis();
    updateQuickStats();
}

function generateCalendarGrid() {
    const calendarGrid = document.getElementById('calendar-grid');
    if (!calendarGrid) return;
    
    calendarGrid.innerHTML = '';
    
    appData.mesi.forEach((mese, index) => {
        const monthCard = createMonthCard(mese, index);
        calendarGrid.appendChild(monthCard);
    });
}

function createMonthCard(mese, monthIndex) {
    const card = document.createElement('div');
    card.className = 'month-card';
    card.dataset.month = monthIndex;
    
    const monthEmojis = ['❄️', '🌨️', '🌸', '🌷', '🌺', '☀️', '🌻', '🌾', '🍂', '🎃', '🍁', '🎄'];
    
    card.innerHTML = `
        <div class="month-header">
            <div class="month-name">
                ${monthEmojis[monthIndex]} ${mese}
            </div>
            <div class="month-year">2025</div>
        </div>
        <div class="month-stats">
            <div class="month-stat-row">
                <span class="month-stat-label income">💚 Entrate</span>
                <span class="month-stat-value income" id="month-income-${monthIndex}">CHF 0</span>
            </div>
            <div class="month-stat-row">
                <span class="month-stat-label expense">🔴 Spese</span>
                <span class="month-stat-value expense" id="month-expense-${monthIndex}">CHF 0</span>
            </div>
            <div class="month-stat-row">
                <span class="month-stat-label net">📊 Netto</span>
                <span class="month-stat-value net" id="month-net-${monthIndex}">CHF 0</span>
            </div>
        </div>
        <div class="month-transactions">
            <div class="month-transactions-header">Transazioni</div>
            <div class="transactions-preview" id="transactions-preview-${monthIndex}">
                <div class="transaction-preview">
                    <span class="transaction-preview-description">Nessuna transazione</span>
                </div>
            </div>
        </div>
    `;
    
    // Add click handler for month details
    card.addEventListener('click', function(e) {
        e.preventDefault();
        showMonthDetails(monthIndex);
    });
    
    return card;
}

function updateCalendarView() {
    console.log('Updating calendar view for admin:', currentAdmin);
    
    // Update month cards with current admin data
    appData.mesi.forEach((mese, index) => {
        updateMonthCard(index);
    });
    
    updateQuickStats();
}

function updateMonthCard(monthIndex) {
    const transactions = adminTransactions[currentAdmin][monthIndex] || [];
    
    // Calculate totals
    let income = 0;
    let expenses = 0;
    
    transactions.forEach(transaction => {
        const amount = convertToCurrency(transaction.amount, transaction.currency, currentAdminCurrency);
        if (transaction.type === 'income') {
            income += amount;
        } else {
            expenses += amount;
        }
    });
    
    const net = income - expenses;
    
    // Update display elements
    const incomeElement = document.getElementById(`month-income-${monthIndex}`);
    const expenseElement = document.getElementById(`month-expense-${monthIndex}`);
    const netElement = document.getElementById(`month-net-${monthIndex}`);
    
    if (incomeElement) incomeElement.textContent = formatCurrency(income, currentAdminCurrency);
    if (expenseElement) expenseElement.textContent = formatCurrency(expenses, currentAdminCurrency);
    if (netElement) {
        netElement.textContent = formatCurrency(net, currentAdminCurrency);
        netElement.className = `month-stat-value net ${net >= 0 ? 'positive' : 'negative'}`;
    }
    
    // Update transactions preview
    updateTransactionsPreview(monthIndex, transactions);
    
    // Update card border color based on performance
    const monthCard = document.querySelector(`[data-month="${monthIndex}"]`);
    if (monthCard) {
        if (net > 0) {
            monthCard.style.borderLeft = '4px solid var(--color-success)';
        } else if (net < 0) {
            monthCard.style.borderLeft = '4px solid var(--color-error)';
        } else {
            monthCard.style.borderLeft = '4px solid var(--color-border)';
        }
    }
}

function updateTransactionsPreview(monthIndex, transactions) {
    const previewContainer = document.getElementById(`transactions-preview-${monthIndex}`);
    if (!previewContainer) return;
    
    previewContainer.innerHTML = '';
    
    if (transactions.length === 0) {
        previewContainer.innerHTML = `
            <div class="transaction-preview">
                <span class="transaction-preview-description">Nessuna transazione</span>
            </div>
        `;
        return;
    }
    
    // Show first 3 transactions
    const visibleTransactions = transactions.slice(0, 3);
    
    visibleTransactions.forEach(transaction => {
        const amount = convertToCurrency(transaction.amount, transaction.currency, currentAdminCurrency);
        const preview = document.createElement('div');
        preview.className = 'transaction-preview';
        preview.innerHTML = `
            <span class="transaction-preview-description">${transaction.description}</span>
            <span class="transaction-preview-amount ${transaction.type}">
                ${formatCurrency(amount, currentAdminCurrency)}
            </span>
        `;
        previewContainer.appendChild(preview);
    });
    
    // Show "more" indicator if there are more transactions
    if (transactions.length > 3) {
        const moreIndicator = document.createElement('div');
        moreIndicator.className = 'more-transactions';
        moreIndicator.textContent = `... e altre ${transactions.length - 3} transazioni`;
        previewContainer.appendChild(moreIndicator);
    }
}

function updateQuickStats() {
    let totalIncome = 0;
    let totalExpenses = 0;
    
    // Calculate totals for current admin
    appData.mesi.forEach((mese, index) => {
        const transactions = adminTransactions[currentAdmin][index] || [];
        transactions.forEach(transaction => {
            const amount = convertToCurrency(transaction.amount, transaction.currency, currentAdminCurrency);
            if (transaction.type === 'income') {
                totalIncome += amount;
            } else {
                totalExpenses += amount;
            }
        });
    });
    
    const net = totalIncome - totalExpenses;
    
    // Update quick stats display
    const incomeElement = document.getElementById('admin-total-income');
    const expensesElement = document.getElementById('admin-total-expenses');
    const netElement = document.getElementById('admin-net-year');
    
    if (incomeElement) incomeElement.textContent = formatCurrency(totalIncome, currentAdminCurrency);
    if (expensesElement) expensesElement.textContent = formatCurrency(totalExpenses, currentAdminCurrency);
    if (netElement) {
        netElement.textContent = formatCurrency(net, currentAdminCurrency);
        netElement.style.color = net >= 0 ? 'var(--color-success)' : 'var(--color-error)';
    }
}

// Transaction Modal Management
function initializeTransactionModal() {
    if (!addTransactionModal) return;
    
    const closeBtn = addTransactionModal.querySelector('.close-modal');
    const cancelBtn = addTransactionModal.querySelector('.cancel-transaction');
    const continueBtn = addTransactionModal.querySelector('.continue-transaction');
    const confirmBtn = addTransactionModal.querySelector('.confirm-transaction');
    
    if (closeBtn) closeBtn.addEventListener('click', hideAddTransactionModal);
    if (cancelBtn) cancelBtn.addEventListener('click', hideAddTransactionModal);
    if (continueBtn) continueBtn.addEventListener('click', () => confirmAddTransaction(true));
    if (confirmBtn) confirmBtn.addEventListener('click', () => confirmAddTransaction(false));
    
    // Close modal when clicking outside
    addTransactionModal.addEventListener('click', function(e) {
        if (e.target === addTransactionModal) {
            hideAddTransactionModal();
        }
    });
    
    // Initialize form elements
    const currencySelect = document.getElementById('transaction-currency');
    const categorySelect = document.getElementById('category-select');
    const typeRadios = document.querySelectorAll('input[name="transaction-type"]');
    
    if (currencySelect) {
        currencySelect.addEventListener('change', function() {
            const display = document.getElementById('amount-currency-display');
            if (display) display.textContent = this.value;
        });
    }
    
    if (typeRadios) {
        typeRadios.forEach(radio => {
            radio.addEventListener('change', updateCategoryOptions);
        });
    }
    
    // Set default date to today
    const dateInput = document.getElementById('transaction-date');
    if (dateInput) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }
    
    updateCategoryOptions();
}

function showAddTransactionModal() {
    if (!addTransactionModal) return;
    
    console.log('Showing add transaction modal');
    
    // Reset form
    const form = addTransactionModal.querySelector('.transaction-form');
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        if (input.type === 'date') {
            input.value = new Date().toISOString().split('T')[0];
        } else if (input.id === 'transaction-currency') {
            input.value = currentAdminCurrency;
        } else if (input.type === 'radio' && input.value === 'income') {
            input.checked = true;
        } else if (input.type !== 'radio') {
            input.value = '';
        }
    });
    
    // Update currency display
    const display = document.getElementById('amount-currency-display');
    if (display) display.textContent = currentAdminCurrency;
    
    updateCategoryOptions();
    addTransactionModal.classList.remove('hidden');
}

function hideAddTransactionModal() {
    if (!addTransactionModal) return;
    addTransactionModal.classList.add('hidden');
}

function updateCategoryOptions() {
    const categorySelect = document.getElementById('category-select');
    const typeRadios = document.querySelectorAll('input[name="transaction-type"]');
    
    if (!categorySelect || !typeRadios) return;
    
    const selectedType = Array.from(typeRadios).find(radio => radio.checked)?.value || 'income';
    const categories = selectedType === 'income' ? appData.categorie_entrate : appData.categorie_spese;
    
    categorySelect.innerHTML = '<option value="">Seleziona categoria...</option>';
    categories.forEach(categoria => {
        const option = document.createElement('option');
        option.value = categoria;
        option.textContent = categoria;
        categorySelect.appendChild(option);
    });
}

function confirmAddTransaction(continueAdding) {
    console.log('Confirming transaction, continue:', continueAdding);
    
    // Validate form
    const form = addTransactionModal.querySelector('.transaction-form');
    const requiredFields = form.querySelectorAll('[required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value.trim()) {
            field.classList.add('error');
            isValid = false;
        } else {
            field.classList.remove('error');
        }
    });
    
    if (!isValid) {
        showToast('error', 'Errore', 'Compila tutti i campi obbligatori');
        return;
    }
    
    // Get form data
    const formData = {
        date: document.getElementById('transaction-date').value,
        description: document.getElementById('transaction-description').value,
        category: document.getElementById('category-select').value,
        subcategory: document.getElementById('subcategory-input').value || '',
        type: document.querySelector('input[name="transaction-type"]:checked').value,
        amount: parseFloat(document.getElementById('transaction-amount').value),
        currency: document.getElementById('transaction-currency').value,
        notes: document.getElementById('transaction-notes').value || ''
    };
    
    // Add transaction
    addTransaction(formData);
    
    if (continueAdding) {
        // Reset form for next transaction
        const form = addTransactionModal.querySelector('.transaction-form');
        const inputs = form.querySelectorAll('input:not([type="date"]):not([type="radio"]), select:not(#transaction-currency), textarea');
        inputs.forEach(input => {
            if (input.type !== 'radio') input.value = '';
        });
        document.getElementById('transaction-amount').focus();
        showToast('success', 'Transazione Aggiunta', 'Puoi continuare ad aggiungere transazioni');
    } else {
        hideAddTransactionModal();
        showToast('success', 'Transazione Aggiunta', 'La transazione è stata posizionata nel calendario');
    }
}

function addTransaction(transactionData) {
    const transactionDate = new Date(transactionData.date);
    const monthIndex = transactionDate.getMonth();
    
    // Create transaction object
    const transaction = {
        id: `${currentAdmin}-${Date.now()}-${Math.random()}`,
        date: transactionDate,
        admin: currentAdmin,
        category: transactionData.category,
        subcategory: transactionData.subcategory,
        type: transactionData.type,
        amount: transactionData.amount,
        currency: transactionData.currency,
        notes: transactionData.notes,
        description: transactionData.description
    };
    
    // Add to admin transactions
    if (!adminTransactions[currentAdmin][monthIndex]) {
        adminTransactions[currentAdmin][monthIndex] = [];
    }
    adminTransactions[currentAdmin][monthIndex].push(transaction);
    
    // Add to global transactions for detail view
    transactions.push(transaction);
    transactions.sort((a, b) => b.date - a.date);
    
    // Update calendar view with animation
    updateMonthCard(monthIndex);
    updateQuickStats();
    updateMultiCurrencyAnalysis();
    updateKPIs();
    
    // Highlight the month card
    const monthCard = document.querySelector(`[data-month="${monthIndex}"]`);
    if (monthCard) {
        monthCard.classList.add('highlight');
        setTimeout(() => {
            monthCard.classList.remove('highlight');
        }, 800);
    }
    
    // Update detail view if visible
    if (document.getElementById('cashflow-detail').classList.contains('active')) {
        applyFilters();
    }
}

// Month Details Modal
function initializeMonthDetailsModal() {
    if (!monthDetailsModal) return;
    
    const closeBtn = monthDetailsModal.querySelector('.close-modal');
    const closeDetailsBtn = monthDetailsModal.querySelector('.close-month-details');
    
    if (closeBtn) closeBtn.addEventListener('click', hideMonthDetailsModal);
    if (closeDetailsBtn) closeDetailsBtn.addEventListener('click', hideMonthDetailsModal);
    
    monthDetailsModal.addEventListener('click', function(e) {
        if (e.target === monthDetailsModal) {
            hideMonthDetailsModal();
        }
    });
}

function showMonthDetails(monthIndex) {
    console.log('Showing month details for:', appData.mesi_completi[monthIndex]);
    
    const monthTitle = document.getElementById('month-title');
    const monthContent = document.getElementById('month-details-content');
    
    if (!monthTitle || !monthContent) return;
    
    const monthEmojis = ['❄️', '🌨️', '🌸', '🌷', '🌺', '☀️', '🌻', '🌾', '🍂', '🎃', '🍁', '🎄'];
    monthTitle.textContent = `${monthEmojis[monthIndex]} ${appData.mesi_completi[monthIndex]} 2025 - ${currentAdmin}`;
    
    const transactions = adminTransactions[currentAdmin][monthIndex] || [];
    
    // Calculate stats
    let income = 0;
    let expenses = 0;
    let transactionCount = transactions.length;
    
    transactions.forEach(transaction => {
        const amount = convertToCurrency(transaction.amount, transaction.currency, currentAdminCurrency);
        if (transaction.type === 'income') {
            income += amount;
        } else {
            expenses += amount;
        }
    });
    
    const net = income - expenses;
    
    // Generate content
    monthContent.innerHTML = `
        <div class="month-detail-stats">
            <div class="month-detail-stat">
                <div class="month-detail-stat-value" style="color: var(--color-success);">
                    ${formatCurrency(income, currentAdminCurrency)}
                </div>
                <div class="month-detail-stat-label">Entrate</div>
            </div>
            <div class="month-detail-stat">
                <div class="month-detail-stat-value" style="color: var(--color-error);">
                    ${formatCurrency(expenses, currentAdminCurrency)}
                </div>
                <div class="month-detail-stat-label">Spese</div>
            </div>
            <div class="month-detail-stat">
                <div class="month-detail-stat-value" style="color: ${net >= 0 ? 'var(--color-success)' : 'var(--color-error)'};">
                    ${formatCurrency(net, currentAdminCurrency)}
                </div>
                <div class="month-detail-stat-label">Netto</div>
            </div>
            <div class="month-detail-stat">
                <div class="month-detail-stat-value">${transactionCount}</div>
                <div class="month-detail-stat-label">Transazioni</div>
            </div>
        </div>
        
        <div class="month-transactions-list">
            ${transactions.length === 0 ? 
                '<div style="padding: var(--space-24); text-align: center; color: var(--color-text-secondary);">Nessuna transazione in questo mese</div>' :
                transactions.map(transaction => {
                    const amount = convertToCurrency(transaction.amount, transaction.currency, currentAdminCurrency);
                    return `
                        <div class="month-transaction-item">
                            <div class="transaction-item-header">
                                <div class="transaction-item-title">${transaction.description}</div>
                                <div class="transaction-item-amount ${transaction.type}">
                                    ${formatCurrency(amount, currentAdminCurrency)}
                                </div>
                            </div>
                            <div class="transaction-item-details">
                                <div><strong>Data:</strong> ${transaction.date.toLocaleDateString('it-IT')}</div>
                                <div><strong>Categoria:</strong> ${transaction.category}</div>
                                ${transaction.subcategory ? `<div><strong>Sottocategoria:</strong> ${transaction.subcategory}</div>` : ''}
                                <div><strong>Tipo:</strong> ${transaction.type === 'income' ? 'Entrata' : 'Spesa'}</div>
                                <div><strong>Valuta:</strong> ${transaction.currency}</div>
                                ${transaction.notes ? `<div><strong>Note:</strong> ${transaction.notes}</div>` : ''}
                            </div>
                        </div>
                    `;
                }).join('')
            }
        </div>
    `;
    
    monthDetailsModal.classList.remove('hidden');
}

function hideMonthDetailsModal() {
    if (!monthDetailsModal) return;
    monthDetailsModal.classList.add('hidden');
}

// Multi-Currency Analysis
function updateMultiCurrencyAnalysis() {
    const currencies = ['CHF', 'EUR', 'USD'];
    
    currencies.forEach(currency => {
        let total = 0;
        
        // Calculate total for this admin in this currency
        appData.mesi.forEach((mese, index) => {
            const transactions = adminTransactions[currentAdmin][index] || [];
            transactions.forEach(transaction => {
                const amount = convertToCurrency(transaction.amount, transaction.currency, currency);
                if (transaction.type === 'income') {
                    total += amount;
                } else {
                    total -= amount;
                }
            });
        });
        
        // Update display
        const totalElement = document.getElementById(`${currency.toLowerCase()}-total`);
        if (totalElement) {
            totalElement.textContent = formatCurrency(total, currency);
            totalElement.style.color = total >= 0 ? 'var(--color-success)' : 'var(--color-error)';
        }
        
        // Update mini chart (simplified)
        updateMiniChart(currency.toLowerCase(), total);
    });
}

function initializeMultiCurrencyCharts() {
    const currencies = ['chf', 'eur', 'usd'];
    
    currencies.forEach(currency => {
        const canvas = document.getElementById(`${currency}-mini-chart`);
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        charts[`${currency}MiniChart`] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Q1', 'Q2', 'Q3', 'Q4'],
                datasets: [{
                    data: [100, 150, 120, 180],
                    borderColor: currency === 'chf' ? '#1FB8CD' : currency === 'eur' ? '#FFC185' : '#B4413C',
                    backgroundColor: `rgba(${currency === 'chf' ? '31, 184, 205' : currency === 'eur' ? '255, 193, 133' : '180, 65, 60'}, 0.1)`,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 0,
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    x: { display: false },
                    y: { display: false }
                },
                elements: {
                    point: { radius: 0 }
                }
            }
        });
    });
}

function updateMiniChart(currency, value) {
    const chart = charts[`${currency}MiniChart`];
    if (!chart) return;
    
    // Generate simple trend data
    const baseValue = Math.abs(value) || 1000;
    const trendData = [
        baseValue * 0.8,
        baseValue * 0.9,
        baseValue * 1.1,
        baseValue
    ];
    
    chart.data.datasets[0].data = trendData;
    chart.update('none');
}

// Shared Expenses (Keep existing functionality)
function initializeSharedExpenses() {
    createSharedExpensesTable();
    
    const addBtn = document.querySelector('.add-shared-expense-btn');
    if (addBtn) {
        addBtn.addEventListener('click', function(e) {
            e.preventDefault();
            showSharedExpenseModal();
        });
    }
    
    // Initialize shared expense modal
    if (sharedExpenseModal) {
        const closeBtn = sharedExpenseModal.querySelector('.close-modal');
        const cancelBtn = sharedExpenseModal.querySelector('.cancel-add-row');
        const confirmBtn = sharedExpenseModal.querySelector('.confirm-add-row');
        
        if (closeBtn) closeBtn.addEventListener('click', hideSharedExpenseModal);
        if (cancelBtn) cancelBtn.addEventListener('click', hideSharedExpenseModal);
        if (confirmBtn) confirmBtn.addEventListener('click', confirmAddSharedExpense);
        
        sharedExpenseModal.addEventListener('click', function(e) {
            if (e.target === sharedExpenseModal) {
                hideSharedExpenseModal();
            }
        });
    }
}

function createSharedExpensesTable() {
    const tbody = document.getElementById('shared-expenses-body');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    appData.spese_condivise.forEach(categoria => {
        addSharedExpenseRow(categoria);
    });
}

function addSharedExpenseRow(categoria) {
    const tbody = document.getElementById('shared-expenses-body');
    if (!tbody) return;
    
    const row = document.createElement('tr');
    
    let html = `<td class="category-cell">${categoria}</td>`;
    
    // Add monthly input cells
    appData.mesi.forEach((mese, index) => {
        html += `<td><input type="number" step="0.01" min="0" data-month="${index}" data-category="${categoria}" class="shared-month-input" placeholder="0.00"></td>`;
    });
    
    // Add total cell
    html += `<td class="total-cell" data-category="${categoria}">CHF 0.00</td>`;
    html += `<td style="position: relative;"><button class="delete-row-btn" onclick="deleteSharedExpenseRow(this, '${categoria}')">&times;</button></td>`;
    
    row.innerHTML = html;
    tbody.appendChild(row);
    
    // Add event listeners
    const inputs = row.querySelectorAll('.shared-month-input');
    inputs.forEach(input => {
        input.addEventListener('input', function() {
            updateSharedExpenseTotal(categoria);
            updateKPIs();
        });
    });
    
    // Store in shared expenses data
    if (!sharedExpensesData[categoria]) {
        sharedExpensesData[categoria] = new Array(12).fill(0);
    }
}

function updateSharedExpenseTotal(categoria) {
    const inputs = document.querySelectorAll(`input[data-category="${categoria}"].shared-month-input`);
    const totalCell = document.querySelector(`td.total-cell[data-category="${categoria}"]`);
    
    if (!totalCell) return;
    
    let total = 0;
    inputs.forEach(input => {
        const value = parseFloat(input.value) || 0;
        total += value;
        
        // Update data
        const monthIndex = parseInt(input.dataset.month);
        if (sharedExpensesData[categoria]) {
            sharedExpensesData[categoria][monthIndex] = value;
        }
    });
    
    totalCell.textContent = formatCurrency(total, 'CHF');
}

function showSharedExpenseModal() {
    if (!sharedExpenseModal) return;
    
    const categorySelect = document.getElementById('shared-category-select');
    if (categorySelect) {
        categorySelect.innerHTML = '<option value="">Seleziona categoria...</option>';
        appData.spese_condivise.forEach(categoria => {
            const option = document.createElement('option');
            option.value = categoria;
            option.textContent = categoria;
            categorySelect.appendChild(option);
        });
    }
    
    sharedExpenseModal.classList.remove('hidden');
}

function hideSharedExpenseModal() {
    if (!sharedExpenseModal) return;
    sharedExpenseModal.classList.add('hidden');
}

function confirmAddSharedExpense() {
    const categorySelect = document.getElementById('shared-category-select');
    if (!categorySelect || !categorySelect.value) {
        showToast('error', 'Errore', 'Seleziona una categoria');
        return;
    }
    
    addSharedExpenseRow(categorySelect.value);
    hideSharedExpenseModal();
    showToast('success', 'Spesa Aggiunta', `La categoria "${categorySelect.value}" è stata aggiunta`);
}

// Global function for delete shared expense row
window.deleteSharedExpenseRow = function(button, categoria) {
    const row = button.closest('tr');
    row.remove();
    delete sharedExpensesData[categoria];
    updateKPIs();
    showToast('info', 'Spesa Eliminata', `La categoria "${categoria}" è stata rimossa`);
};

// Exchange Rates
function initializeExchangeRates() {
    updateExchangeRatesDisplay();
}

function updateExchangeRates() {
    // Simulate real-time exchange rate fluctuations
    Object.keys(exchangeRates).forEach(pair => {
        const currentRate = exchangeRates[pair];
        const change = (Math.random() - 0.5) * 0.01; // ±0.5% change
        exchangeRates[pair] = Math.max(0.1, currentRate + change);
    });
    
    updateExchangeRatesDisplay();
    updateKPIs();
    updateCalendarView();
    updateMultiCurrencyAnalysis();
    showToast('update', 'Tassi Aggiornati', 'I tassi di cambio sono stati aggiornati');
}

function updateExchangeRatesDisplay() {
    const pairs = ['EURCHF', 'USDCHF', 'EURUSD'];
    const elements = ['eur-chf', 'usd-chf', 'eur-usd'];
    
    pairs.forEach((pair, index) => {
        const element = document.getElementById(`rate-${elements[index]}`);
        if (element) {
            const rateValue = element.querySelector('.rate-value');
            const rateChange = element.querySelector('.rate-change');
            
            if (rateValue && rateChange) {
                const currentRate = exchangeRates[pair];
                const previousRate = appData.tassi_iniziali[pair];
                const change = currentRate - previousRate;
                
                rateValue.textContent = currentRate.toFixed(4);
                rateChange.textContent = change.toFixed(4);
                rateChange.className = `rate-change ${change >= 0 ? 'positive' : 'negative'}`;
                rateChange.classList.add('updated');
                
                setTimeout(() => {
                    rateChange.classList.remove('updated');
                }, 600);
            }
        }
    });
}

// Currency Conversion
function convertToCurrency(amount, fromCurrency, toCurrency) {
    if (fromCurrency === toCurrency) return amount;
    
    // Convert to CHF first if needed
    let chfAmount = amount;
    if (fromCurrency === 'EUR') {
        chfAmount = amount * exchangeRates.EURCHF;
    } else if (fromCurrency === 'USD') {
        chfAmount = amount * exchangeRates.USDCHF;
    }
    
    // Convert from CHF to target currency
    if (toCurrency === 'CHF') {
        return chfAmount;
    } else if (toCurrency === 'EUR') {
        return chfAmount / exchangeRates.EURCHF;
    } else if (toCurrency === 'USD') {
        return chfAmount / exchangeRates.USDCHF;
    }
    
    return amount;
}

function formatCurrency(amount, currency) {
    const locale = currency === 'USD' ? 'en-US' : 'de-CH';
    return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: currency
    }).format(amount);
}

// KPI Updates
function updateKPIs() {
    let totalIncome = 0;
    let totalExpenses = 0;
    
    // Calculate from all admin data
    appData.amministratori.forEach(admin => {
        appData.mesi.forEach((mese, index) => {
            const transactions = adminTransactions[admin][index] || [];
            transactions.forEach(transaction => {
                const amount = convertToCurrency(transaction.amount, transaction.currency, 'CHF');
                if (transaction.type === 'income') {
                    totalIncome += amount;
                } else {
                    totalExpenses += amount;
                }
            });
        });
    });
    
    // Add shared expenses
    Object.values(sharedExpensesData).forEach(monthlyData => {
        const yearTotal = monthlyData.reduce((sum, value) => sum + value, 0);
        totalExpenses += yearTotal;
    });
    
    const netAmount = totalIncome - totalExpenses;
    const liquidity = netAmount; // Simplified calculation
    
    // Update KPI displays
    const entrateValue = document.querySelector('#kpi-entrate .kpi-value');
    const speseValue = document.querySelector('#kpi-spese .kpi-value');
    const nettoValue = document.querySelector('#kpi-netto .kpi-value');
    const liquiditaValue = document.querySelector('#kpi-liquidita .kpi-value');
    
    if (entrateValue) entrateValue.textContent = formatCurrency(totalIncome, 'CHF');
    if (speseValue) speseValue.textContent = formatCurrency(totalExpenses, 'CHF');
    if (nettoValue) nettoValue.textContent = formatCurrency(netAmount, 'CHF');
    if (liquiditaValue) liquiditaValue.textContent = formatCurrency(liquidity, 'CHF');
    
    // Update colors based on values
    const nettoCard = document.getElementById('kpi-netto');
    const liquiditaCard = document.getElementById('kpi-liquidita');
    
    if (nettoCard) {
        if (netAmount >= 0) {
            nettoCard.style.borderLeft = '4px solid var(--color-success)';
        } else {
            nettoCard.style.borderLeft = '4px solid var(--color-error)';
        }
    }
    
    if (liquiditaCard) {
        if (liquidity >= 0) {
            liquiditaCard.style.borderLeft = '4px solid var(--color-success)';
        } else {
            liquiditaCard.style.borderLeft = '4px solid var(--color-error)';
        }
    }
}

// Dashboard Charts
function initializeDashboardCharts() {
    console.log('Initializing dashboard charts...');
    
    const pieChartCanvas = document.getElementById('dashboardPieChart');
    const trendChartCanvas = document.getElementById('dashboardTrendChart');
    const quarterlyChartCanvas = document.getElementById('dashboardQuarterlyChart');
    
    if (pieChartCanvas) {
        const ctx = pieChartCanvas.getContext('2d');
        charts.dashboardPieChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: appData.amministratori,
                datasets: [{
                    data: [30000, 25000, 20000],
                    backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C'],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true
                        }
                    }
                }
            }
        });
    }
    
    if (trendChartCanvas) {
        const ctx = trendChartCanvas.getContext('2d');
        charts.dashboardTrendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: appData.mesi,
                datasets: [{
                    label: 'Netto Mensile',
                    data: [5000, 8000, 3000, 12000, 7000, 9000, 6000, 11000, 4000, 8500, 7500, 10000],
                    borderColor: '#1FB8CD',
                    backgroundColor: 'rgba(31, 184, 205, 0.1)',
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#1FB8CD',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return 'CHF ' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }
    
    if (quarterlyChartCanvas) {
        const ctx = quarterlyChartCanvas.getContext('2d');
        charts.dashboardQuarterlyChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Q1', 'Q2', 'Q3', 'Q4'],
                datasets: [{
                    label: 'Entrate',
                    data: [45000, 52000, 48000, 55000],
                    backgroundColor: '#1FB8CD',
                    borderColor: '#1FB8CD',
                    borderWidth: 1
                }, {
                    label: 'Spese',
                    data: [30000, 35000, 32000, 38000],
                    backgroundColor: '#B4413C',
                    borderColor: '#B4413C',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return 'CHF ' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }
}

function updateDashboardCharts() {
    if (!charts.dashboardPieChart) return;
    
    // Update pie chart with admin income distribution
    const adminIncomes = [];
    appData.amministratori.forEach(admin => {
        let income = 0;
        appData.mesi.forEach((mese, index) => {
            const transactions = adminTransactions[admin][index] || [];
            transactions.forEach(transaction => {
                if (transaction.type === 'income') {
                    const amount = convertToCurrency(transaction.amount, transaction.currency, 'CHF');
                    income += amount;
                }
            });
        });
        adminIncomes.push(income || Math.random() * 50000 + 10000);
    });
    
    charts.dashboardPieChart.data.datasets[0].data = adminIncomes;
    charts.dashboardPieChart.update();
}

// Detailed Charts (Keep existing implementation)
function initializeDetailedCharts() {
    console.log('Initializing detailed charts...');
    
    try {
        initializeCumulativeChart();
        initializeCategoryChart();
        initializePerformanceChart();
        initializeWaterfallChart();
        initializeVolatilityChart();
        initializeProjectionChart();
    } catch (error) {
        console.error('Error initializing detailed charts:', error);
    }
}

function initializeCumulativeChart() {
    const canvas = document.getElementById('cumulativeChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    charts.cumulativeChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: appData.mesi,
            datasets: [{
                label: 'Cashflow Cumulativo',
                data: [5000, 13000, 16000, 28000, 35000, 44000, 50000, 61000, 65000, 73500, 81000, 91000],
                borderColor: '#1FB8CD',
                backgroundColor: 'rgba(31, 184, 205, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'CHF ' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

function initializeCategoryChart() {
    const canvas = document.getElementById('categoryChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const categories = [...appData.categorie_spese];
    
    charts.categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: categories,
            datasets: [{
                data: [15000, 8000, 12000, 5000, 7000, 3000, 9000, 4000, 6000, 2000],
                backgroundColor: ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F', '#DB4545', '#D2BA4C', '#964325', '#944454', '#13343B'],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        boxWidth: 12,
                        padding: 10
                    }
                }
            }
        }
    });
}

function initializePerformanceChart() {
    const canvas = document.getElementById('performanceChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    charts.performanceChart = new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['Entrate', 'Controllo Spese', 'Puntualità', 'Efficienza', 'Crescita', 'Liquidità'],
            datasets: appData.amministratori.map((admin, index) => ({
                label: admin,
                data: [85, 78, 92, 88, 75, 90],
                borderColor: ['#1FB8CD', '#FFC185', '#B4413C'][index],
                backgroundColor: `rgba(${index === 0 ? '31, 184, 205' : index === 1 ? '255, 193, 133' : '180, 65, 60'}, 0.2)`,
                pointBackgroundColor: ['#1FB8CD', '#FFC185', '#B4413C'][index],
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: ['#1FB8CD', '#FFC185', '#B4413C'][index]
            }))
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            elements: {
                line: {
                    borderWidth: 3
                }
            },
            scales: {
                r: {
                    angleLines: {
                        display: false
                    },
                    suggestedMin: 0,
                    suggestedMax: 100
                }
            }
        }
    });
}

function initializeWaterfallChart() {
    const canvas = document.getElementById('waterfallChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    charts.waterfallChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Entrate Iniziali', 'Spese Operative', 'Spese Condivise', 'Investimenti', 'Netto Finale'],
            datasets: [{
                label: 'Breakdown Finanziario',
                data: [200000, -135000, -25000, -15000, 25000],
                backgroundColor: ['#1FB8CD', '#B4413C', '#FFC185', '#ECEBD5', '#5D878F'],
                borderColor: ['#1FB8CD', '#B4413C', '#FFC185', '#ECEBD5', '#5D878F'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'CHF ' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

function initializeVolatilityChart() {
    const canvas = document.getElementById('volatilityChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    charts.volatilityChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Array.from({length: 30}, (_, i) => `Giorno ${i + 1}`),
            datasets: [{
                label: 'EUR/CHF',
                data: Array.from({length: 30}, (_, i) => 1.05 + Math.sin(i * 0.2) * 0.03 + Math.random() * 0.02),
                borderColor: '#1FB8CD',
                backgroundColor: 'rgba(31, 184, 205, 0.1)',
                tension: 0.4
            }, {
                label: 'USD/CHF',
                data: Array.from({length: 30}, (_, i) => 0.88 + Math.cos(i * 0.15) * 0.025 + Math.random() * 0.015),
                borderColor: '#B4413C',
                backgroundColor: 'rgba(180, 65, 60, 0.1)',
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: false,
                    ticks: {
                        callback: function(value) {
                            return value.toFixed(4);
                        }
                    }
                }
            }
        }
    });
}

function initializeProjectionChart() {
    const canvas = document.getElementById('projectionChart');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    const allMonths = [...appData.mesi, 'Gen+1', 'Feb+1', 'Mar+1', 'Apr+1', 'Mag+1', 'Giu+1'];
    
    charts.projectionChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: allMonths,
            datasets: [{
                label: 'Dati Effettivi',
                data: [5000, 8000, 3000, 12000, 7000, 9000, 6000, 11000, 4000, 8500, 7500, 10000, null, null, null, null, null, null],
                borderColor: '#1FB8CD',
                backgroundColor: 'rgba(31, 184, 205, 0.2)',
                tension: 0.4
            }, {
                label: 'Proiezione',
                data: [null, null, null, null, null, null, null, null, null, null, null, 10000, 11000, 8500, 12500, 9000, 13000, 10500],
                borderColor: '#FFC185',
                backgroundColor: 'rgba(255, 193, 133, 0.2)',
                borderDash: [5, 5],
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'CHF ' + value.toLocaleString();
                        }
                    }
                }
            }
        }
    });
}

function updateDetailedCharts() {
    console.log('Detailed charts updated');
}

// Cashflow Detail Management (Keep existing implementation)
function initializeCashflowDetail() {
    console.log('Initializing cashflow detail...');
    
    // Initialize filters
    const filterAdmin = document.getElementById('filter-admin');
    const filterCategory = document.getElementById('filter-category');
    const filterType = document.getElementById('filter-type');
    const filterSearch = document.getElementById('filter-search');
    
    // Populate category filter
    if (filterCategory) {
        const allCategories = [...appData.categorie_entrate, ...appData.categorie_spese, ...appData.spese_condivise];
        allCategories.forEach(categoria => {
            const option = document.createElement('option');
            option.value = categoria;
            option.textContent = categoria;
            filterCategory.appendChild(option);
        });
    }
    
    // Add event listeners for filters
    [filterAdmin, filterCategory, filterType, filterSearch].forEach(filter => {
        if (filter) {
            filter.addEventListener('change', applyFilters);
            if (filter.type === 'text') {
                filter.addEventListener('input', debounce(applyFilters, 300));
            }
        }
    });
    
    // Initialize pagination
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    
    if (prevBtn) prevBtn.addEventListener('click', () => changePage(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => changePage(1));
    
    // Initialize export buttons
    const csvBtn = document.querySelector('.export-csv-btn');
    const pdfBtn = document.querySelector('.export-pdf-btn');
    
    if (csvBtn) csvBtn.addEventListener('click', exportToCSV);
    if (pdfBtn) pdfBtn.addEventListener('click', exportToPDF);
    
    applyFilters();
}

function generateSampleTransactions() {
    transactions = [];
    
    appData.amministratori.forEach(admin => {
        // Generate random transactions for each admin
        for (let i = 0; i < 15; i++) {
            const isIncome = Math.random() > 0.4;
            const categories = isIncome ? appData.categorie_entrate : appData.categorie_spese;
            const category = categories[Math.floor(Math.random() * categories.length)];
            const subcategory = appData.sottocategorie_esempio[Math.floor(Math.random() * appData.sottocategorie_esempio.length)];
            const monthIndex = Math.floor(Math.random() * 12);
            
            const transaction = {
                id: `${admin}-${i}`,
                date: new Date(2025, monthIndex, Math.floor(Math.random() * 28) + 1),
                admin: admin,
                category: category,
                subcategory: subcategory,
                type: isIncome ? 'income' : 'expense',
                amount: Math.random() * 5000 + 100,
                currency: appData.valute[Math.floor(Math.random() * appData.valute.length)],
                notes: `Transazione ${i + 1} per ${admin}`,
                description: `${category} - ${subcategory}`
            };
            
            transactions.push(transaction);
            
            // Add to admin transactions structure
            if (!adminTransactions[admin][monthIndex]) {
                adminTransactions[admin][monthIndex] = [];
            }
            adminTransactions[admin][monthIndex].push(transaction);
        }
    });
    
    // Sort by date
    transactions.sort((a, b) => b.date - a.date);
}

function applyFilters() {
    const adminFilter = document.getElementById('filter-admin')?.value || '';
    const categoryFilter = document.getElementById('filter-category')?.value || '';
    const typeFilter = document.getElementById('filter-type')?.value || '';
    const searchFilter = document.getElementById('filter-search')?.value.toLowerCase() || '';
    
    filteredTransactions = transactions.filter(transaction => {
        const matchesAdmin = !adminFilter || transaction.admin === adminFilter;
        const matchesCategory = !categoryFilter || transaction.category === categoryFilter;
        const matchesType = !typeFilter || transaction.type === typeFilter;
        const matchesSearch = !searchFilter || 
            transaction.description.toLowerCase().includes(searchFilter) ||
            transaction.notes.toLowerCase().includes(searchFilter) ||
            transaction.subcategory.toLowerCase().includes(searchFilter);
        
        return matchesAdmin && matchesCategory && matchesType && matchesSearch;
    });
    
    currentPage = 1;
    updateTransactionsTable();
    updateSummaryCards();
    updatePagination();
}

function updateTransactionsTable() {
    const tbody = document.getElementById('transactions-body');
    if (!tbody) return;
    
    const startIndex = (currentPage - 1) * transactionsPerPage;
    const endIndex = startIndex + transactionsPerPage;
    const pageTransactions = filteredTransactions.slice(startIndex, endIndex);
    
    tbody.innerHTML = '';
    
    pageTransactions.forEach(transaction => {
        const row = document.createElement('tr');
        const amountClass = transaction.type === 'income' ? 'transaction-amount income' : 'transaction-amount expense';
        
        row.innerHTML = `
            <td>${transaction.date.toLocaleDateString('it-IT')}</td>
            <td>${transaction.admin}</td>
            <td>${transaction.category}</td>
            <td>${transaction.subcategory}</td>
            <td><span class="transaction-${transaction.type}">${transaction.type === 'income' ? 'Entrata' : 'Spesa'}</span></td>
            <td class="${amountClass}">${formatCurrency(transaction.amount, transaction.currency)}</td>
            <td><span class="currency-symbol">${transaction.currency}</span></td>
            <td>${transaction.notes}</td>
        `;
        
        tbody.appendChild(row);
    });
}

function updateSummaryCards() {
    const totalCount = filteredTransactions.length;
    const totalIncome = filteredTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + convertToCurrency(t.amount, t.currency, 'CHF'), 0);
    const totalExpenses = filteredTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + convertToCurrency(t.amount, t.currency, 'CHF'), 0);
    const net = totalIncome - totalExpenses;
    
    const countElement = document.getElementById('filtered-count');
    const incomeElement = document.getElementById('filtered-income');
    const expensesElement = document.getElementById('filtered-expenses');
    const netElement = document.getElementById('filtered-net');
    
    if (countElement) countElement.textContent = totalCount.toLocaleString();
    if (incomeElement) incomeElement.textContent = formatCurrency(totalIncome, 'CHF');
    if (expensesElement) expensesElement.textContent = formatCurrency(totalExpenses, 'CHF');
    if (netElement) {
        netElement.textContent = formatCurrency(net, 'CHF');
        netElement.style.color = net >= 0 ? 'var(--color-success)' : 'var(--color-error)';
    }
}

function updatePagination() {
    const totalPages = Math.ceil(filteredTransactions.length / transactionsPerPage);
    const pageInfo = document.getElementById('page-info');
    const prevBtn = document.getElementById('prev-page');
    const nextBtn = document.getElementById('next-page');
    
    if (pageInfo) pageInfo.textContent = `Pagina ${currentPage} di ${totalPages}`;
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
}

function changePage(direction) {
    const totalPages = Math.ceil(filteredTransactions.length / transactionsPerPage);
    const newPage = currentPage + direction;
    
    if (newPage >= 1 && newPage <= totalPages) {
        currentPage = newPage;
        updateTransactionsTable();
        updatePagination();
    }
}

// Export Functions
function exportToCSV() {
    const csvContent = [
        ['Data', 'Amministratore', 'Categoria', 'Sottocategoria', 'Tipo', 'Importo', 'Valuta', 'Note'].join(','),
        ...filteredTransactions.map(t => [
            t.date.toISOString().split('T')[0],
            t.admin,
            `"${t.category}"`,
            `"${t.subcategory}"`,
            t.type === 'income' ? 'Entrata' : 'Spesa',
            t.amount,
            t.currency,
            `"${t.notes}"`
        ].join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `cashflow_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    showToast('success', 'Export Completato', `${filteredTransactions.length} transazioni esportate in CSV`);
}

function exportToPDF() {
    showToast('info', 'Export PDF', 'Generazione PDF in corso... (simulazione)');
    
    setTimeout(() => {
        showToast('success', 'Export Completato', `${filteredTransactions.length} transazioni esportate in PDF`);
    }, 2000);
}

// Toast Notifications
function showToast(type, title, message) {
    console.log('Showing toast:', type, title, message);
    
    if (!toastContainer) {
        console.error('Toast container not found');
        return;
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icons = {
        success: '✅',
        error: '❌',
        warning: '⚠️',
        info: 'ℹ️',
        update: '🔄'
    };
    
    toast.innerHTML = `
        <div class="toast-icon">${icons[type] || icons.info}</div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close">&times;</button>
    `;
    
    const closeBtn = toast.querySelector('.toast-close');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            removeToast(toast);
        });
    }
    
    toastContainer.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        removeToast(toast);
    }, 5000);
}

function removeToast(toast) {
    if (toast && toast.parentNode) {
        toast.style.animation = 'slideOut 0.3s ease-in-out forwards';
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, 300);
    }
}

// Utility Functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}