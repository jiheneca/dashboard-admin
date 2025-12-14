document.querySelector("#loginForm").addEventListener("submit", e => {
    e.preventDefault();

    fetch("../api/auth.php?action=login", {
        method: "POST",
        body: new FormData(e.target)
    })
    .then(r => r.json())
    .then(d => {
        if (d.success) location.href = "dashboard.html";
        else document.querySelector("#error").classList.remove("d-none");
    });
});
