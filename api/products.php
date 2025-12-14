<?php
session_start();
require "../config/db.php";

header("Content-Type: application/json");

if (!isset($_SESSION['admin'])) {
    echo json_encode(["error" => "Unauthorized"]);
    exit;
}

$action = $_GET['action'] ?? '';

try {

    if ($action === "read") {
        $stmt = $pdo->query("SELECT * FROM products");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        echo json_encode(["error" => "Invalid request method"]);
        exit;
    }

    if ($action === "create") {
        $name = trim($_POST['name']);
        $price = trim($_POST['price']);
        $desc = trim($_POST['description']);

        // Handle image
        $img = null;
        if (!empty($_FILES['image']['name'])) {
            $img = uniqid() . "_" . basename($_FILES['image']['name']);
            move_uploaded_file($_FILES['image']['tmp_name'], "../uploads/$img");
        }

        $stmt = $pdo->prepare(
            "INSERT INTO products (name, price, description, image) VALUES (?, ?, ?, ?)"
        );
        $stmt->execute([$name, $price, $desc, $img]);
        echo json_encode(["success" => true]);
        exit;
    }

    if ($action === "update") {
        $id = $_POST['id'];
        $name = trim($_POST['name']);
        $price = trim($_POST['price']);
        $desc = trim($_POST['description']);

        if (!empty($_FILES['image']['name'])) {
            $img = uniqid() . "_" . basename($_FILES['image']['name']);
            move_uploaded_file($_FILES['image']['tmp_name'], "../uploads/$img");

            $stmt = $pdo->prepare(
                "UPDATE products SET name=?, price=?, description=?, image=? WHERE id=?"
            );
            $stmt->execute([$name, $price, $desc, $img, $id]);
        } else {
            $stmt = $pdo->prepare(
                "UPDATE products SET name=?, price=?, description=? WHERE id=?"
            );
            $stmt->execute([$name, $price, $desc, $id]);
        }
        echo json_encode(["success" => true]);
        exit;
    }

    if ($action === "delete") {
        $id = $_POST['id'];
        $stmt = $pdo->prepare("DELETE FROM products WHERE id=?");
        $stmt->execute([$id]);
        echo json_encode(["success" => true]);
        exit;
    }

    echo json_encode(["error" => "Invalid action"]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
