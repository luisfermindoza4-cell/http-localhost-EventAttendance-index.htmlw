<?php

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $conn = new mysqli("localhost", "root", "", "event_attendance");
    $conn->set_charset("utf8mb4");
} catch (mysqli_sql_exception $e) {
    error_log("DB connection failed: " . $e->getMessage());
    http_response_code(500);
    exit("Database connection failed.");
}
const ADMIN_PASSWORD_HASH = '$2y$10$aFT4NohMADLPb3nJkSXrz.l.QMQy7lr3RAr6sRRv9JmdQeyNOovoO';