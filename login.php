<?php
require __DIR__ . "/db.php";

header("Content-Type: application/json; charset=utf-8");

function respond(array $payload, int $status = 200): void {
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond(["success" => false, "message" => "POST required."], 405);
}

$studentId = trim($_POST["student_id"] ?? "");
if ($studentId === "") {
    respond(["success" => false, "message" => "Please enter your Student ID."], 422);
}

try {
     $event = trim($_POST["event"] ?? "");
    if (!in_array($event, ["CS DAY", "General Assembly Day", "CS FEB-IBIG"], true)) {
        respond(["success" => false, "message" => "Please select an event."], 422);
    }

    $stmt = $conn->prepare("UPDATE students SET event = ? WHERE student_id = ?");
    $stmt->bind_param("ss", $event, $studentId);
    $stmt->execute();
    $stmt->close();
    $student["event"] = $event;
    $stmt = $conn->prepare("SELECT student_id, student_name, event FROM students WHERE student_id = ?");
    $stmt->bind_param("s", $studentId);
    $stmt->execute();
    $student = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if (!$student) {
        respond(["success" => false, "message" => "Student ID not found. Please sign up first."], 404);
    }

    $stmt = $conn->prepare(
        "SELECT id FROM attendance
         WHERE student_id = ? AND date = CURDATE() AND time_out IS NULL
         ORDER BY id DESC LIMIT 1"
    );
    $stmt->bind_param("s", $studentId);
    $stmt->execute();
    $open = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if ($open) {
        $id = (int)$open["id"];

        $stmt = $conn->prepare("UPDATE attendance SET time_out = CURTIME() WHERE id = ? AND time_out IS NULL");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $stmt->close();

        $stmt = $conn->prepare(
            "SELECT id, student_id, student_name, event, date, time_in, time_out FROM attendance WHERE id = ?"
        );
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $record = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        respond(["success" => true, "student" => $student, "timed_out" => true, "record" => $record]);
    }

    respond(["success" => true, "student" => $student, "timed_out" => false]);
} catch (mysqli_sql_exception $e) {
    error_log("login error: " . $e->getMessage());
    respond(["success" => false, "message" => "Database error. Please try again."], 500);
} finally {
    $conn->close();
}