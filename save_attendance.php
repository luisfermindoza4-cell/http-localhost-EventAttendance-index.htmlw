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

$action = $_POST["action"] ?? "";

try {
    if ($action === "time_in") {
        $studentId = trim($_POST["student_id"] ?? "");
        if ($studentId === "") {
            respond(["success" => false, "message" => "Missing Student ID."], 422);
        }

        // Only registered students can time in; name and event come from the students table.
        $stmt = $conn->prepare("SELECT student_name, event FROM students WHERE student_id = ?");
        $stmt->bind_param("s", $studentId);
        $stmt->execute();
        $student = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$student) {
            respond(["success" => false, "message" => "Student ID not registered."], 404);
        }
        $studentName = $student["student_name"];
        $eventName   = $student["event"];

        // Already timed in today and not yet timed out? Resume that record instead of duplicating.
        $stmt = $conn->prepare(
            "SELECT id, student_id, student_name, event, date, time_in
             FROM attendance
             WHERE student_id = ? AND date = CURDATE() AND time_out IS NULL
             ORDER BY id DESC LIMIT 1"
        );
        $stmt->bind_param("s", $studentId);
        $stmt->execute();
        $existing = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if ($existing) {
            $existing["already_in"] = true;
            respond(["success" => true, "record" => $existing]);
        }

        $stmt = $conn->prepare(
            "INSERT INTO attendance (student_id, student_name, event, date, time_in)
             VALUES (?, ?, ?, CURDATE(), CURTIME())"
        );
        $stmt->bind_param("sss", $studentId, $studentName, $eventName);
        $stmt->execute();
        $newId = $conn->insert_id;
        $stmt->close();

        $stmt = $conn->prepare(
            "SELECT id, student_id, student_name, event, date, time_in FROM attendance WHERE id = ?"
        );
        $stmt->bind_param("i", $newId);
        $stmt->execute();
        $record = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        $record["already_in"] = false;
        respond(["success" => true, "message" => "Time In saved!", "record" => $record]);

    } elseif ($action === "time_out") {
        $id = (int)($_POST["id"] ?? 0);
        if ($id <= 0) {
            respond(["success" => false, "message" => "Invalid record."], 422);
        }

        $stmt = $conn->prepare(
            "UPDATE attendance SET time_out = CURTIME() WHERE id = ? AND time_out IS NULL"
        );
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $updated = $stmt->affected_rows > 0;
        $stmt->close();

        if (!$updated) {
            respond(["success" => false, "message" => "Already timed out or record not found."], 409);
        }

        $stmt = $conn->prepare("SELECT time_out FROM attendance WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $row = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        respond(["success" => true, "time_out" => $row["time_out"]]);

    } else {
        respond(["success" => false, "message" => "Invalid action."], 400);
    }
} catch (mysqli_sql_exception $e) {
    error_log("save_attendance error: " . $e->getMessage());
    respond(["success" => false, "message" => "Database error. Please try again."], 500);
} finally {
    $conn->close();
}