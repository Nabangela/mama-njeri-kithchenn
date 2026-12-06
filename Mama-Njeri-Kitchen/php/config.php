<?php
/**
 * Database settings and a shared connection helper.
 * Defaults match a fresh XAMPP install (user "root", empty password).
 * Change them here if your MySQL setup is different.
 */
declare(strict_types=1);

const DB_HOST = 'localhost';
const DB_USER = 'root';
const DB_PASS = '';
const DB_NAME = 'mama_njeri_kitchen';

date_default_timezone_set('Africa/Nairobi');

/** Opening hours by weekday (0 = Sunday ... 6 = Saturday): [open, close] as H:i. */
const OPENING_HOURS = [
    0 => ['09:00', '20:00'],
    1 => ['07:00', '22:00'],
    2 => ['07:00', '22:00'],
    3 => ['07:00', '22:00'],
    4 => ['07:00', '22:00'],
    5 => ['07:00', '22:00'],
    6 => ['08:00', '23:00'],
];

/** Opens a UTF-8 mysqli connection that throws exceptions on errors. */
function db_connect(): mysqli
{
    mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
    $db = new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME);
    $db->set_charset('utf8mb4');
    return $db;
}
