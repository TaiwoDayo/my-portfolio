const totalBalanceElement = document.querySelector("#totalBalance");
const totalIncomeElement = document.querySelector("#totalIncome");
const totalExpensesElement = document.querySelector("#totalExpenses");

const transactionNameInput = document.querySelector("#transactionName");
const transactionAmountInput = document.querySelector("#transactionAmount");
const transactionTypeInput = document.querySelector("#transactionType");
const addTransactionButton = document.querySelector("#addTransactionButton");

const transactionListElement = document.querySelector("#transactionList");
const clearAllButton = document.querySelector("#clearAllButton");

const customModal = document.querySelector("#customModal");
const modalTitle = document.querySelector("#modalTitle");
const modalMessage = document.querySelector("#modalMessage");
const modalCancelButton = document.querySelector("#modalCancel");
const modalConfirmButton = document.querySelector("#modalConfirm");

const allFilterButton = document.querySelector("#allFilterButton");
const incomeFilterButton = document.querySelector("#incomeFilterButton");
const expenseFilterButton = document.querySelector("#expenseFilterButton");

let currentFilter = "all";

let transactions = [];

let transactionIndexToDelete = null;

let modalAction = null;

// The reuseable Popup function
function showModal(title, message, showCancel = false, confirmText = "OK") {
    modalTitle.textContent = title;
    modalMessage.textContent = message;

    modalCancelButton.style.display = showCancel ? "inline-block" : "none";

    modalConfirmButton.textContent = confirmText;

    customModal.style.display = "flex";
}

modalCancelButton.addEventListener("click", function () {
    customModal.style.display = "none";

    transactionIndexToDelete = null;
    modalAction = null;
});

modalConfirmButton.addEventListener("click", function () {

    if(modalAction === "delete") {
        if (transactionIndexToDelete !== null) {
            transactions.splice(transactionIndexToDelete, 1);

            updateSummary();
            renderTransactions();
            saveTransactions();

            transactionIndexToDelete = null;
        }
    }

    else if (modalAction === "clearAll") {
        transactions = [];
        
        updateSummary();
        renderTransactions();
        saveTransactions();

        modalAction = null;
    }

    customModal.style.display = "none";

    transactionIndexToDelete = null;
    modalAction = null;
});

addTransactionButton.addEventListener("click", function () {
    const name = transactionNameInput.value.trim();
    const amount = Number(transactionAmountInput.value);
    const type = transactionTypeInput.value;

    if (name === ""){
        modalAction = null;

        showModal(
            "Missing Transaction Name",
            "Please enter a transaction name."
        );
        return;
    }

    if (
        transactionAmountInput.value === "" || 
        !Number.isFinite(amount) || 
        amount <= 0) {
        modalAction = null;

        showModal(
            "Invalid Amount",
            "Please enter a valid amount greater than zero."
        );
        return;
    }

    const transaction ={
        name: name,
        amount: amount,
        type: type,
        date: new Date().toISOString()
    };

    transactions.push(transaction);

    updateSummary();
    renderTransactions();
    saveTransactions();

    transactionNameInput.value = "";
    transactionAmountInput.value = "";
});

function updateSummary() {
    let totalIncome = 0;
    let totalExpenses = 0;

    transactions.forEach(function (transaction) {
        if (transaction.type === "income") {
            totalIncome += transaction.amount;
        } else if (transaction.type === "expense") {
            totalExpenses += transaction.amount
        }
    });

    const totalBalance = totalIncome - totalExpenses;

    totalIncomeElement.textContent = `N${totalIncome.toLocaleString()}`;
    totalExpensesElement.textContent = `N${totalExpenses.toLocaleString()}`;
    totalBalanceElement.textContent = `N${totalBalance.toLocaleString()}`;
}

function renderTransactions() {
    transactionListElement.innerHTML = "";

    transactions.forEach(function (transaction, index) {
        if (currentFilter !== "all" && transaction.type !== currentFilter) {
            return
        }
        const listItem = document.createElement("li");

        listItem.classList.add(transaction.type);

        const transactionDetails = document.createElement("div");
        transactionDetails.classList.add("transaction-details");

        const transactionName = document.createElement("span");

        const transactionAmount = document.createElement("span");

        const transactionType = document.createElement("span");

        const transactionDate = document.createElement("small");
        transactionDate.classList.add("transaction-date");

        transactionName.textContent = transaction.name;
        transactionName.classList.add("transaction-name");

        transactionAmount.textContent = `N${transaction.amount.toLocaleString()}`;
        transactionAmount.classList.add("transaction-amount");

        transactionType.textContent = transaction.type;
        transactionType.classList.add("transaction-type");

        transactionDetails.appendChild(transactionName);
        transactionDetails.appendChild(transactionAmount);
        transactionDetails.appendChild(transactionType);

        if (transaction.date) {
            const date = new Date(transaction.date);
            transactionDate.textContent = date.toLocaleDateString();
        } else {
            transactionDate.textContent = "Date unavailable";
        }

        listItem.appendChild(transactionDetails);

        listItem.appendChild(transactionDate);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {
            modalAction = "delete"

            transactionIndexToDelete = index

            showModal(
                "Delete Transaction?",
                "Are you sure you want to delete this transaction?", 
                true,
                "Delete"
            );
        });

        listItem.appendChild(deleteButton)

        transactionListElement.appendChild(listItem);
    });
}

function setFilter(filter) {
    currentFilter = filter;

    allFilterButton.classList.remove("active");
    incomeFilterButton.classList.remove("active");
    expenseFilterButton.classList.remove("active");

    if (filter === "all") {
        allFilterButton.classList.add("active");
    } else if (filter === "income") {
        incomeFilterButton.classList.add("active");
    } else if (filter === "expense") {
        expenseFilterButton.classList.add("active");
    }

    renderTransactions();
}

allFilterButton.addEventListener("click", function () {
    setFilter("all")
}); 

incomeFilterButton.addEventListener("click", function () {
    setFilter("income");
});

expenseFilterButton.addEventListener("click", function () {
    setFilter("expense");
});

function saveTransactions() {
    localStorage.setItem("transactions", JSON.stringify(transactions));
}

function loadTransactions() {
    const savedTransactions = localStorage.getItem("transactions");

    if (savedTransactions !== null) {
        try{
            const parsedTransactions = JSON.parse(savedTransactions);
            
            if (Array.isArray(parsedTransactions)) {
                transactions = parsedTransactions;
            }else {
                transactions = [];
            }
        } catch (error) {
            console.error("Error loading transactions:", error);
            transactions = [];
        }
    }
}

clearAllButton.addEventListener("click", function () {
    modalAction = "clearAll";
    transactionIndexToDelete = null;

    showModal(
        "Clear All Transactions",
        "Are you sure you want to delete all transactions? This action cannot be undone.",
        true,
        "confirm"
    );
});

loadTransactions();
updateSummary();
renderTransactions();