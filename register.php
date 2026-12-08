<?php
require __DIR__ . "/db.php";

header("Content-Type: application/json; charset=utf-8");

function respond(array $payload, int $status = 200): void {
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

const EVENTS = ["CS DAY", "General Assembly Day", "CS FEB-IBIG"];

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond(["success" => false, "message" => "POST required."], 405);
}

$studentId = trim($_POST["student_id"] ?? "");
$name      = trim($_POST["student_name"] ?? "");
$event     = trim($_POST["event"] ?? "");

if ($studentId === "" || $name === "" || $event === "") {
    respond(["success" => false, "message" => "Please fill in all fields."], 422);
}
if (!in_array($event, EVENTS, true)) {
    respond(["success" => false, "message" => "Invalid event."], 422);
}
if (mb_strlen($studentId) > 50 || mb_strlen($name) > 100) {
    respond(["success" => false, "message" => "Input is too long."], 422);
}

try {
    $stmt = $conn->prepare("INSERT INTO students (student_id, student_name, event) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $studentId, $name, $event);
    $stmt->execute();
    $stmt->close();

    respond(["success" => true, "message" => "Registered!"]);
} catch (mysqli_sql_exception $e) {
    if ((int)$e->getCode() === 1062) { // duplicate Student ID
        respond(["success" => false, "message" => "This Student ID is already registered. Please login."], 409);
    }
    error_log("register error: " . $e->getMessage());
    respond(["success" => false, "message" => "Database error. Please try again."], 500);
} finally {
    $conn->close();
}