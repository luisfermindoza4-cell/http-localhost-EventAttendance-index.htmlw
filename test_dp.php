
<?php
$conn = new mysqli("localhost", "root", "", "event_attendance");

if ($conn->connect_error) {
    die("Database Connection Failed: " . $conn->connect_error);
}

echo "SUCCESS! Database Connected!";
?>
