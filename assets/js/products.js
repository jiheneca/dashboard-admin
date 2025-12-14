// -----------------------------
// DOM ELEMENTS
// -----------------------------
const products = document.querySelector("#products");
const addForm = document.querySelector("#addForm");
const editForm = document.querySelector("#editForm");
const editId = document.querySelector("#editId");
const editName = document.querySelector("#editName");
const editPrice = document.querySelector("#editPrice");
const editDesc = document.querySelector("#editDesc");
const alertBox = document.querySelector("#alert");
const search = document.querySelector("#search");

const modal = new bootstrap.Modal(document.getElementById("editModal"));

// -----------------------------
// HELPER: Show Alert
// -----------------------------
function showAlert(message, type = "success") {
    alertBox.textContent = message;
    alertBox.className = `alert alert-${type}`;
    alertBox.classList.remove("d-none");
    setTimeout(() => alertBox.classList.add("d-none"), 3000);
}

// -----------------------------
// LOAD PRODUCTS
// -----------------------------
function loadProducts() {
    fetch("../api/products.php?action=read")
        .then(r => r.json())
        .then(data => {
            let html = "";
            data.forEach(p => {
                html += `
<tr>
    <td><img src="../uploads/${p.image}" width="50"></td>
    <td>${p.name}</td>
    <td>${p.price}</td>
    <td>
        <button class="btn btn-warning btn-sm edit-btn"
            data-id="${p.id}"
            data-name="${p.name}"
            data-price="${p.price}"
            data-desc="${p.description}">Edit</button>
        <button class="btn btn-danger btn-sm delete-btn" data-id="${p.id}">Delete</button>
    </td>
</tr>`;
            });

            // Put the rows into the table
            products.innerHTML = html;

            // Attach event listeners AFTER rendering
            document.querySelectorAll(".edit-btn").forEach(btn => {
                btn.addEventListener("click", () => {
                    editId.value = btn.dataset.id;
                    editName.value = btn.dataset.name;
                    editPrice.value = btn.dataset.price;
                    editDesc.value = btn.dataset.desc;
                    modal.show();
                });
            });

            document.querySelectorAll(".delete-btn").forEach(btn => {
                btn.addEventListener("click", () => {
                    deleteProduct(btn.dataset.id);
                });
            });
        })
        .catch(err => showAlert("Erreur lors du chargement des produits", "danger"));
}

// Call it once to load products initially
loadProducts();


// -----------------------------
// ADD PRODUCT
// -----------------------------
addForm.addEventListener("submit", e => {
    e.preventDefault();
    fetch("../api/products.php?action=create", {
        method: "POST",
        body: new FormData(addForm)
    })
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            showAlert("Produit ajouté avec succès!");
            loadProducts();
            addForm.reset();
        } else {
            showAlert("Erreur lors de l'ajout", "danger");
        }
    })
    .catch(err => showAlert("Erreur réseau", "danger"));
});

// -----------------------------
// DELETE PRODUCT
// -----------------------------
function deleteProduct(id) {
    if (!confirm("Supprimer ce produit ?")) return;

    fetch("../api/products.php?action=delete", {
        method: "POST",
        body: new URLSearchParams({ id })
    })
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            showAlert("Produit supprimé!");
            loadProducts();
        } else {
            showAlert("Erreur lors de la suppression", "danger");
        }
    })
    .catch(err => showAlert("Erreur réseau", "danger"));
}

// -----------------------------
// OPEN EDIT MODAL
// -----------------------------
function openEdit(p) {
    editId.value = p.id;
    editName.value = p.name;
    editPrice.value = p.price;
    editDesc.value = p.description;
    modal.show();
}

// -----------------------------
// UPDATE PRODUCT
// -----------------------------
editForm.addEventListener("submit", e => {
    e.preventDefault();

    fetch("../api/products.php?action=update", {
        method: "POST",
        body: new FormData(editForm)
    })
    .then(r => r.json())
    .then(data => {
        if (data.success) {
            modal.hide();
            showAlert("Produit mis à jour!");
            loadProducts();
        } else {
            showAlert("Erreur lors de la mise à jour", "danger");
        }
    })
    .catch(err => showAlert("Erreur réseau", "danger"));
});

// -----------------------------
// LOGOUT
// -----------------------------
function logout() {
    fetch("../api/auth.php?action=logout")
        .then(() => location.href = "login.html");
}

// -----------------------------
// SEARCH / FILTER
// -----------------------------
search.addEventListener("keyup", e => {
    const v = e.target.value.toLowerCase();
    document.querySelectorAll("tbody tr").forEach(tr => {
        tr.style.display = tr.textContent.toLowerCase().includes(v) ? "" : "none";
    });
});
