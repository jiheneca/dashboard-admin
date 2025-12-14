<?php
session_start();
require "../config/db.php";
header("Content-Type: application/json");

$action = $_GET['action'] ?? '';

if ($action === "login") {
    $stmt = $pdo->prepare("SELECT * FROM admins WHERE email=?");
    $stmt->execute([$_POST['email']]);
    $admin = $stmt->fetch();

    if ($admin && password_verify($_POST['password'], $admin['password'])) {
        $_SESSION['admin'] = true;
        echo json_encode(["success" => true]);
    } else {
        echo json_encode(["success" => false]);
    }
}

if ($action === "logout") {
    session_destroy();
    echo json_encode(["success" => true]);
}
