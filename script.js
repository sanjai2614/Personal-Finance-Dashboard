// initial Salary

let salaryInput = document.getElementById("salaryInput")
let save = document.getElementById("saveSalary")

let salaryDisplay = document.getElementById("salary")
let remain = document.getElementById("remain")

let warning = document.getElementById("warning")

let financeChart;
let categoryChart;
let salary = 0


save.addEventListener("click", () => {
    salary = Number(salaryInput.value)

    if (salary <= 0) {
        alert("Enter valid Salary")
        return
    }
    localStorage.setItem("salary", salary);
    salaryDisplay.textContent = `Salary: ₹${salary}`
    salaryInput.value = ""

    fetchExpenses()
})

loadSalary = () => {
    let salaryStored = localStorage.getItem("salary")
    if (salaryStored) {
        salary = Number(salaryStored)
        salaryDisplay.textContent = `Salary: ₹${salary}`
    }
}

loadSalary()








let form = document.getElementById("expenseForm");
let total = document.getElementById("total");
let list = document.getElementById("list");



let url = "https://6985996c6964f10bf253c8d2.mockapi.io/UserLogin";

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    let title = document.getElementById("title").value.trim();
    let amount = Number(document.getElementById("amount").value);
    let category = document.getElementById("category").value;

    if (!title || amount <= 0) {
        alert("invalid details");
        return;
    }

    try {
        await axios.post(url, { title, amount, category });
        e.target.reset();
        fetchExpenses();
    } catch (err) {
        console.log(err);
    }
});

async function fetchExpenses() {
    try {
        let res = await axios.get(url);
        let data = res.data;

        list.innerHTML = "";
        let totalAmount = 0;


        let categoryTotals = {};

        data.forEach(item => {
            totalAmount += Number(item.amount);

            let cat = item.category;
            if (!categoryTotals[cat]) {
                categoryTotals[cat] = 0;
            }
            categoryTotals[cat] += Number(item.amount);


            // let li = document.createElement("li");
            // li.innerHTML = `Title: ${item.title} 
            // Amount: ₹${item.amount} 
            // Category: ${item.category} 
            // <button onclick="del(${item.id})">Delete</button>`;
            // list.append(li);

            let li = document.createElement("li");

            let info = document.createElement("div");
            info.innerHTML = `
            <strong>${item.title}</strong><br>
            ₹${item.amount} • ${item.category}
            `;

            let btn = document.createElement("button");
            btn.textContent = "Delete";
            btn.onclick = () => del(item.id);

            li.appendChild(info);
            li.appendChild(btn);

            list.appendChild(li);
        });

        total.innerHTML = `Total: ₹${totalAmount}`;

        let remaining = salary - totalAmount
        remain.innerHTML = `Remaining: ₹${remaining}`

        if (remaining < 0) {
            warning.innerHTML = `⚠ Budget Exceeded by ₹${Math.abs(remaining)}`;
            warning.style.color = "red";
            remain.style.color = "red";
        } else if (remaining === 0) {
            warning.innerHTML = `No Savings This Month`;
            warning.style.color = "orange";
        } else {
            warning.innerHTML = `You Saved ₹${remaining}`;
            warning.style.color = "green";
            remain.style.color = "green";
        }

        updateChart(totalAmount);
        updateCategoryChart(categoryTotals);

    } catch (err) {
        console.log(err);
    }


}

async function del(id) {
    try {
        await axios.delete(`${url}/${id}`)
        fetchExpenses()
    } catch (err) {
        console.log(err)
    }

}

fetchExpenses();



function updateChart(totalExpense) {

    let remaining = salary - totalExpense;

    if (salary <= 0) {
        remaining = 0;
    }
    if (remaining < 0) {
        remaining = 0;  // prevent negative chart slice
    }

    const ctx = document.getElementById("financeChart");

    // Destroy old chart before creating new one
    if (financeChart) {
        financeChart.destroy();
    }

    financeChart = new Chart(ctx, {
        type: "doughnut",
        data: {
            labels: ["Spent", "Remaining"],
            datasets: [{
                data: [totalExpense, remaining],
                backgroundColor: ["#ff4d4d", "#4CAF50"]
            }]
        }
    });
}


function updateCategoryChart(categoryTotals) {

    const ctx = document.getElementById("categoryChart");

    if (categoryChart) {
        categoryChart.destroy();
    }

    categoryChart = new Chart(ctx, {
        type: "pie",
        data: {
            labels: Object.keys(categoryTotals),
            datasets: [{
                data: Object.values(categoryTotals),
                backgroundColor: [
                    "#ff6384",
                    "#36a2eb",
                    "#ffce56",
                    "#4bc0c0",
                    "#9966ff"
                ]
            }]
        }
    });
}