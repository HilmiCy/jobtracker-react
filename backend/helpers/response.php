<?php
// backend/helpers/response.php

function sendResponse($data, $status = 200) {
    header('Content-Type: application/json');
    http_response_code($status);
    echo json_encode($data);
    exit;
}

function sendError($message, $status = 500) {
    sendResponse(['error' => $message], $status);
}
