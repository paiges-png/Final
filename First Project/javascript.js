const BUCKET_KEY = "TravelBucketList";
const TRIP_KEY = "TravelTrip";
const EXPENSE_KEY = "TravelExpenses";

function readSavedData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        if (saved) {
            return JSON.parse(saved);
        }
        return fallback;
    }
    catch (error) {
        console.error("Could not read saved data:", error);
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

let bucketItems = readSavedData(BUCKET_KEY, []);

function renderBucketList() {
    const container = document.getElementById("bucket-list");
    if (!container) return;
    container.innerHTML = ""; const completed = bucketItems.filter(
        item => item.visited).length;

    const summary = document.getElementById("bucket-summary");
    summary.textContent =
        `${completed} of ${bucketItems.length} destinations visited`;
    if (bucketItems.length === 0) {
        container.innerHTML =
            '<p class="empty-message">Add to your bucket list!</p>';
        return;
    }

    bucketItems.forEach(item => {
        const card = document.createElement("article"); card.className = "travel-card bucket-card";
        const title = document.createElement("h3"); title.textContent = item.name;
        const category = document.createElement("p"); category.className = "small-detail"; category.textContent = item.category;
        const notes = document.createElement("p"); notes.textContent = item.notes || "No notes";
        const status = document.createElement("p"); status.className = item.visited ? "visited-label" : "not-visited-label";
        status.textContent = item.visited ? "Visited!" : "Not visited yet!";

        const actions = document.createElement("div"); actions.className = "card-actions";
        const visitedButton = document.createElement("button"); visitedButton.type = "button"; visitedButton.className = "secondary-button";
        visitedButton.textContent = item.visited
            ? "Mark not visited"
            : "Mark as visited";

        visitedButton.addEventListener("click", function () {
            item.visited = !item.visited;
            saveData(BUCKET_KEY, bucketItems);
            renderBucketList();
        });

        const deleteButton = document.createElement("button"); deleteButton.type = "button"; deleteButton.className = "delete-button"; deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", function () {
            bucketItems = bucketItems.filter(
                destination => destination.id !== item.id
            );
            saveData(BUCKET_KEY, bucketItems);
            renderBucketList();
        });

        actions.append(visitedButton, deleteButton);
        card.append(title, category, notes, status, actions);
        container.appendChild(card);
    });

}


const bucketForm = document.getElementById("bucket-list-form"); if (bucketForm) {
    bucketForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = document.getElementById("destination").value.trim();
        const category = document.getElementById("destination-category").value;
        const notes = document.getElementById("destination-notes").value.trim();
        const feedback = document.getElementById("bucket-feedback");
        if (!name || !category) {
            feedback.textContent = "Please enter a destination and choose a category.";
            return;
        }

        const newDestination = {
            id: Date.now(), name: name, category: category, notes: notes, visited: false
        };


        bucketItems.push(newDestination);
        saveData(BUCKET_KEY, bucketItems); bucketForm.reset();
        feedback.textContent = "Destination added to your bucket list!"; renderBucketList();
    });

}


const clearBucketButton = document.getElementById("clear-bucket");
if (clearBucketButton) {
    clearBucketButton.addEventListener("click", function () {
        if (bucketItems.length === 0) return; const confirmClear = confirm(
            "Are you sure you want to clear your entire bucket list?"
        );

        if (confirmClear) {
            bucketItems = [];
            saveData(BUCKET_KEY, bucketItems);
            renderBucketList();
        }
    });
}


let trip = readSavedData(TRIP_KEY, {
    name: "",
    limit: 0
});

let expenses = readSavedData(EXPENSE_KEY, []);
function formatMoney(amount) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(amount);
}

function renderBudget() {
    const totalBudgetElement = document.getElementById("total-budget");
    if (!totalBudgetElement) return;
    const totalSpent = expenses.reduce(function (total, expense) {
        return total + expense.cost;
    }, 0);

    const remaining = trip.limit - totalSpent;
    const percent = trip.limit > 0
        ? Math.round((totalSpent / trip.limit) * 100)
        : 0;
    totalBudgetElement.textContent = formatMoney(trip.limit);
    document.getElementById("money-left").textContent =
        formatMoney(remaining);
    document.getElementById("budget-percent").textContent =
        percent + "% used";
    document.getElementById("progress-fill").style.width =
        Math.min(percent, 100) + "%";

    const message = document.getElementById("budget-message");
    if (trip.limit <= 0) {
        message.textContent = "Save a trip budget to get started.";
    } else if (remaining < 0) {
        message.textContent =
            "You are " + formatMoney(Math.abs(remaining)) +
            " over your budget.";
    }

    else {
        message.textContent =
            "You have " + formatMoney(remaining) +
            " left to spend.";
    }
    const expenseList = document.getElementById("expense-list");
    expenseList.innerHTML = "";
    if (expenses.length === 0) {
        expenseList.innerHTML =
            '<tr><td colspan="3">No expenses yet</td></tr>';
        return;
    }

    expenses.forEach(function (expense) {
        const row = document.createElement("tr");
        const nameCell = document.createElement("td");
        const categoryCell = document.createElement("td");
        const costCell = document.createElement("td");
        nameCell.textContent = expense.name;
        categoryCell.textContent = expense.category;
        costCell.textContent = formatMoney(expense.cost) + " ";

        const removeButton = document.createElement("button");
        removeButton.type = "button"; removeButton.textContent = "Remove";
        removeButton.addEventListener("click", function () {
            expenses = expenses.filter(function (item) {
                return item.id !== expense.id;
            });
            saveData(EXPENSE_KEY, expenses);
            renderBudget();
        });

        costCell.appendChild(removeButton); row.append(nameCell, categoryCell, costCell);
        expenseList.appendChild(row);
    });

}
const tripForm = document.getElementById("trip-form"); if (tripForm) {
    document.getElementById("trip-name").value = trip.name || "";
    document.getElementById("trip-limit").value = trip.limit || "";
    tripForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = document.getElementById("trip-name").value.trim();
        const limit = Number(document.getElementById("trip-limit").value);
        const feedback = document.getElementById("trip-feedback");
        if (!name || !Number.isFinite(limit) || limit <= 0) {
            feedback.textContent =
                "Please enter a destination and a budget greater than $0.";
            return;
        }

        trip = {
            name: name,
            limit: limit
        };
        saveData(TRIP_KEY, trip); feedback.textContent = "Your trip budget has been saved!";
        renderBudget();
    });

}
const expenseForm = document.getElementById("expense-form");
if (expenseForm) {
    expenseForm.addEventListener("submit", function (event) {
        event.preventDefault();
        const name = document.getElementById("expense-name").value.trim();
        const category = document.getElementById("expense-category").value;
        const cost = Number(document.getElementById("expense-cost").value);
        const feedback = document.getElementById("expense-feedback");

        if (!name || !category || !Number.isFinite(cost) || cost <= 0) {
            feedback.textContent =
                "Please enter an expense, choose a category, and enter a cost greater than $0.";
            return;
        }

        const newExpense = {
            id: Date.now(), name: name, category: category, cost: cost
        };

        expenses.push(newExpense);
        saveData(EXPENSE_KEY, expenses);
        expenseForm.reset();
        feedback.textContent = "Expense added!";
        renderBudget();
    });

}
const clearExpensesButton = document.getElementById("clear-expenses");
if (clearExpensesButton) {
    clearExpensesButton.addEventListener("click", function () {
        if (expenses.length === 0) return;
        const confirmClear = confirm(
            "Are you sure you want to remove all expenses?"
        );

        if (confirmClear) {
            expenses = [];
            saveData(EXPENSE_KEY, expenses);
            renderBudget();
        }
    });
}
const destinations = [
    "Italy",
    "Greece",
    "Costa Rica",
    "Japan",
    "Hawaii",
    "Switzerland",
    "Thailand",
    "France",
    "Belize",
    "Portugal",
    "Australia",
    "Spain",
    "Iceland",
    "Mexico",
    "Bali",
    "New Zealand",
    "Norway",
    "Croatia",
    "South Africa",
    "Peru",
    "Lewes Delaware",
];
const randomButton = document.getElementById("random-trip-button");
const result = document.getElementById("random-trip-result");

randomButton.addEventListener("click", function () {
    const randomIndex = Math.floor(Math.random() * destinations.length);
    const selectedTrip = destinations[randomIndex];
    result.innerHTML = `<h3>Next Adventure?: ${selectedTrip}!</h3>`;
});
renderBucketList();
renderBudget();
