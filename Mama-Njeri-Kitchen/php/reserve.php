<?php
/**
 * Processes and stores a table reservation.
 *
 * - Validates every field again on the server (JavaScript checks can be bypassed).
 * - Stores the booking with a prepared statement (protects against SQL injection).
 * - Replies with JSON when called by fetch(), or redirects back to the page when
 *   the form was submitted without JavaScript.
 */
declare(strict_types=1);

require __DIR__ . '/config.php';

const PAGE_URL = '../html/index.html';

/** Does the caller want JSON (fetch) rather than a page redirect? */
function wants_json(): bool
{
    return strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false;
}

/** Sends the result as JSON or as a redirect, then stops. */
function respond(bool $ok, string $message, array $errors = [], int $status = 200, array $extra = []): never
{
    if (wants_json()) {
        http_response_code($status);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'message' => $message, 'errors' => $errors] + $extra);
    } else {
        $state = $ok ? 'success' : 'error';
        header('Location: ' . PAGE_URL . '?reservation=' . $state . '#reservations');
    }
    exit;
}

/** Trims text and removes control characters. */
function clean(?string $value): string
{
    return trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', (string) $value) ?? '');
}

// ---- Only accept POST ------------------------------------------------------
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    respond(false, 'Please use the reservation form.', [], 405);
}

// ---- Honeypot: real visitors never fill this hidden field ------------------
if (clean($_POST['website'] ?? '') !== '') {
    respond(true, 'Thank you! Your reservation request has been received.');
}

// ---- Read input ------------------------------------------------------------
$name     = clean($_POST['name'] ?? '');
$email    = strtolower(clean($_POST['email'] ?? ''));
$phone    = preg_replace('/[\s\-()]/', '', clean($_POST['phone'] ?? ''));
$date     = clean($_POST['date'] ?? '');
$time     = clean($_POST['time'] ?? '');
$guests   = clean($_POST['guests'] ?? '');
$occasion = clean($_POST['occasion'] ?? 'none');
$message  = clean($_POST['message'] ?? '');

$errors = [];

// ---- Validate --------------------------------------------------------------
if (mb_strlen($name) < 2 || mb_strlen($name) > 60 || !preg_match("/^[\p{L}][\p{L} .'\-]*$/u", $name)) {
    $errors['name'] = 'Enter your full name (2-60 letters).';
}

if (strlen($email) > 120 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Enter a valid email address.';
}

// Kenyan mobile numbers: 07XXXXXXXX, 01XXXXXXXX, +2547XXXXXXXX, 2547XXXXXXXX
if (!preg_match('/^(?:\+?254|0)([17]\d{8})$/', $phone, $m)) {
    $errors['phone'] = 'Enter a valid Kenyan phone number, e.g. 0712 345 678.';
} else {
    $phone = '+254' . $m[1];
}

$dateObj = DateTimeImmutable::createFromFormat('!Y-m-d', $date);
$today   = new DateTimeImmutable('today');
if (!$dateObj || $dateObj->format('Y-m-d') !== $date) {
    $errors['date'] = 'Choose a reservation date.';
} elseif ($dateObj < $today) {
    $errors['date'] = 'The date cannot be in the past.';
} elseif ($dateObj > $today->modify('+90 days')) {
    $errors['date'] = 'We take bookings up to 90 days ahead.';
}

if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $time)) {
    $errors['time'] = 'Choose a reservation time.';
} elseif (!isset($errors['date'])) {
    [$open, $close] = OPENING_HOURS[(int) $dateObj->format('w')];
    $lastBooking = date('H:i', strtotime($close) - 3600); // last table is 1 hour before closing
    if ($time < $open || $time > $lastBooking) {
        $errors['time'] = 'On that day we take bookings from ' . date('g:i A', strtotime($open))
            . ' to ' . date('g:i A', strtotime($lastBooking)) . '.';
    } elseif ($date === $today->format('Y-m-d') && $time <= date('H:i')) {
        $errors['time'] = 'That time has already passed today.';
    }
}

if (!ctype_digit($guests) || (int) $guests < 1 || (int) $guests > 20) {
    $errors['guests'] = 'Choose between 1 and 20 guests (call us for bigger groups).';
}

$allowedOccasions = ['none', 'birthday', 'business', 'anniversary', 'family', 'other'];
if (!in_array($occasion, $allowedOccasions, true)) {
    $errors['occasion'] = 'Choose an occasion from the list.';
}

if (mb_strlen($message) > 300) {
    $errors['message'] = 'Keep your message under 300 characters.';
}

if ($errors) {
    respond(false, 'Please correct the highlighted fields.', $errors, 422);
}

// ---- Store -----------------------------------------------------------------
try {
    $db   = db_connect();
    $stmt = $db->prepare(
        'INSERT INTO reservations
            (full_name, email, phone, reservation_date, reservation_time, guests, occasion, message)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );
    $guestCount = (int) $guests;
    $note       = $message === '' ? null : $message;
    $stmt->bind_param('sssssiss', $name, $email, $phone, $date, $time, $guestCount, $occasion, $note);
    $stmt->execute();
    $reference = sprintf('MNK-%05d', $db->insert_id);
    $stmt->close();
    $db->close();
} catch (mysqli_sql_exception $e) {
    if ($e->getCode() === 1062) { // duplicate key: same email, date and time
        respond(false, 'You already have a booking for that date and time.', ['time' => 'This slot is already booked under your email.'], 409);
    }
    error_log('Reservation error: ' . $e->getMessage());
    respond(false, 'Sorry, we could not save your reservation. Please call us instead.', [], 500);
}

respond(
    true,
    "Thank you, $name! Your table request is received (ref $reference). We will confirm by phone or email shortly.",
    [],
    201,
    ['reference' => $reference]
);
