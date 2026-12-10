// ui.js: connects the page to logic.js and saves data with localStorage.
// The rules live in logic.js. This file only touches the page and the storage.

const STORAGE_KEY = "miniKhataData";

// R7: load the saved data, or start empty if there is none or it is broken.
function loadKhata() {
  let saved = null;
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch (error) {
    saved = null;
  }
  return createKhata(saved);
}

const khata = loadKhata();

// R7: save everything the logic layer says must be saved.
function saveKhata() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(khata.getData()));
}

// R6: show a clear message to the shopkeeper.
function showMessage(text, isError) {
  const message = document.getElementById("message");
  message.textContent = text;
  message.className = isError ? "error" : "ok";
}

// R3: show every customer with their own balance. A zero balance is said in words.
function renderCustomers() {
  const list = document.getElementById("customers");
  list.innerHTML = "";

  const customers = khata.getData().customers;
  if (customers.length === 0) {
    const item = document.createElement("li");
    item.textContent = "No customers yet.";
    list.appendChild(item);
  } else {
    for (const customer of customers) {
      const balance = khata.getBalance(customer.phone);
      const item = document.createElement("li");
      item.textContent = customer.name + " (" + customer.phone + ") | limit Rs " +
        customer.limit + " | " + (balance === 0 ? "no balance" : "balance Rs " + balance);
      list.appendChild(item);
    }
  }

  fillCustomerSelects(customers);
}

// Put every customer into both customer pickers, keeping the current choice if possible.
function fillCustomerSelects(customers) {
  for (const id of ["udhaar-customer", "payment-customer"]) {
    const select = document.getElementById(id);
    const chosen = select.value;
    select.innerHTML = "";

    if (customers.length === 0) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = "No customers yet.";
      select.appendChild(option);
      continue;
    }

    for (const customer of customers) {
      const option = document.createElement("option");
      option.value = customer.phone;
      option.textContent = customer.name + " (" + customer.phone + ")";
      select.appendChild(option);
    }
    if (chosen) select.value = chosen;
    else select.value = customers[0].phone;
  }
}

// Save and re-draw after an accepted change (used by the forms).
function refresh() {
  saveKhata();
  renderCustomers();
}

// Task 6: the "Add customer" form. The logic layer does all checking.
function handleAddCustomer(event) {
  event.preventDefault();

  const result = khata.addCustomer({
    name: document.getElementById("name").value,
    phone: document.getElementById("phone").value,
    limit: document.getElementById("limit").value
  });

  if (result.ok) {
    document.getElementById("customer-form").reset();
    showMessage("Customer added.", false);
    refresh();
  } else {
    showMessage(result.error, true); // R6: clear message, keep the typed values
  }
}

document.getElementById("customer-form").addEventListener("submit", handleAddCustomer);

// Task 7: the "Add udhaar" form.
function handleAddUdhaar(event) {
  event.preventDefault();

  const result = khata.addUdhaar(
    document.getElementById("udhaar-customer").value,
    document.getElementById("udhaar-amount").value,
    document.getElementById("udhaar-date").value
  );

  if (result.ok) {
    document.getElementById("udhaar-amount").value = ""; // keep customer and date for the next entry
    showMessage("Udhaar added.", false);
    refresh();
  } else {
    showMessage(result.error, true); // R6: clear message, nothing changes
  }
}

// Task 7: the "Receive payment" form.
function handleAddPayment(event) {
  event.preventDefault();

  const result = khata.addPayment(
    document.getElementById("payment-customer").value,
    document.getElementById("payment-amount").value,
    document.getElementById("payment-date").value
  );

  if (result.ok) {
    document.getElementById("payment-amount").value = "";
    showMessage("Payment received.", false);
    refresh();
  } else {
    showMessage(result.error, true); // R6
  }
}

document.getElementById("udhaar-form").addEventListener("submit", handleAddUdhaar);
document.getElementById("payment-form").addEventListener("submit", handleAddPayment);

renderCustomers();
