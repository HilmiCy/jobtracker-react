<?php
// backend/api/index.php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit;
}

try {
    require_once __DIR__ . '/../config/database.php';
    require_once __DIR__ . '/../helpers/response.php';

    $requestUri = $_SERVER['REQUEST_URI'];
    // Remove subdirectory from URI if present (e.g., /jobtracker/backend/api/...)
    $basePath = '/jobtracker/backend/api'; 
    $path = str_replace($basePath, '', $requestUri);
    $path = explode('?', $path)[0];
    $path = trim($path, '/');

    $method = $_SERVER['REQUEST_METHOD'];
    $parts = explode('/', $path);
    $resource = $parts[0] ?? '';
    $id = $parts[1] ?? null;

    // Routing logic
    switch ($resource) {
        case 'applications':
            handleApplications($method, $id, $pdo);
            break;
        case 'interviews':
            handleInterviews($method, $id, $pdo);
            break;
        case 'activities':
            handleActivities($method, $id, $pdo);
            break;
        case 'dashboard':
            handleDashboard($method, $pdo);
            break;
        case 'database':
            handleDatabase($method, $pdo);
            break;
        default:
            sendError('Resource not found: ' . $resource, 404);
    }
} catch (Exception $e) {
    sendError($e->getMessage(), 500);
}

function handleApplications($method, $id, $pdo) {
    switch ($method) {
        case 'GET':
            if ($id) {
                $stmt = $pdo->prepare("SELECT * FROM applications WHERE id = ?");
                $stmt->execute([$id]);
                $data = $stmt->fetch();
                if (!$data) sendError('Application not found', 404);
                sendResponse($data);
            } else {
                $stmt = $pdo->query("SELECT * FROM applications ORDER BY created_at DESC");
                sendResponse($stmt->fetchAll());
            }
            break;
        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true);
            $sql = "INSERT INTO applications (company_name, position, job_category, location, application_date, source, status, notes, announcement_link) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $input['company_name'],
                $input['position'],
                $input['job_category'] ?? null,
                $input['location'] ?? null,
                $input['application_date'],
                $input['source'] ?? null,
                $input['status'] ?? 'Applied',
                $input['notes'] ?? null,
                $input['announcement_link'] ?? null
            ]);
            $newId = $pdo->lastInsertId();
            
            // Record activity
            $stmtAct = $pdo->prepare("INSERT INTO activities (application_id, activity) VALUES (?, ?)");
            $stmtAct->execute([$newId, "Application Created"]);
            
            sendResponse(['id' => $newId], 201);
            break;
        case 'PUT':
            if (!$id) sendError('ID required', 400);
            $input = json_decode(file_get_contents('php://input'), true);
            
            // Get old status for activity log
            $stmtOld = $pdo->prepare("SELECT status FROM applications WHERE id = ?");
            $stmtOld->execute([$id]);
            $oldStatus = $stmtOld->fetchColumn();

            $sql = "UPDATE applications SET company_name=?, position=?, job_category=?, location=?, application_date=?, source=?, status=?, notes=?, announcement_link=? WHERE id=?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $input['company_name'],
                $input['position'],
                $input['job_category'],
                $input['location'],
                $input['application_date'],
                $input['source'],
                $input['status'],
                $input['notes'],
                $input['announcement_link'],
                $id
            ]);

            if ($oldStatus !== $input['status']) {
                $stmtAct = $pdo->prepare("INSERT INTO activities (application_id, activity) VALUES (?, ?)");
                $stmtAct->execute([$id, "Status Changed: $oldStatus → " . $input['status']]);
            }

            sendResponse(['message' => 'Updated successfully']);
            break;
        case 'DELETE':
            if (!$id) sendError('ID required', 400);
            $stmt = $pdo->prepare("DELETE FROM applications WHERE id = ?");
            $stmt->execute([$id]);
            sendResponse(['message' => 'Deleted successfully']);
            break;
    }
}

function handleInterviews($method, $id, $pdo) {
    switch ($method) {
        case 'GET':
            $appId = $_GET['application_id'] ?? null;
            if ($appId) {
                $stmt = $pdo->prepare("SELECT * FROM interviews WHERE application_id = ? ORDER BY interview_date DESC");
                $stmt->execute([$appId]);
            } else {
                $stmt = $pdo->query("SELECT * FROM interviews ORDER BY interview_date DESC");
            }
            sendResponse($stmt->fetchAll());
            break;
        case 'POST':
            $input = json_decode(file_get_contents('php://input'), true);
            $sql = "INSERT INTO interviews (application_id, interview_date, interview_time, interview_type, interviewer, meeting_link, notes) 
                    VALUES (?, ?, ?, ?, ?, ?, ?)";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $input['application_id'],
                $input['interview_date'],
                $input['interview_time'],
                $input['interview_type'],
                $input['interviewer'] ?? null,
                $input['meeting_link'] ?? null,
                $input['notes'] ?? null
            ]);
            
            // Record activity
            $stmtAct = $pdo->prepare("INSERT INTO activities (application_id, activity) VALUES (?, ?)");
            $stmtAct->execute([$input['application_id'], "Interview Scheduled: " . $input['interview_type']]);
            
            sendResponse(['id' => $pdo->lastInsertId()], 201);
            break;
        case 'PUT':
            if (!$id) sendError('ID required', 400);
            $input = json_decode(file_get_contents('php://input'), true);
            $sql = "UPDATE interviews SET interview_date=?, interview_time=?, interview_type=?, interviewer=?, meeting_link=?, result=?, notes=? WHERE id=?";
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                $input['interview_date'],
                $input['interview_time'],
                $input['interview_type'],
                $input['interviewer'],
                $input['meeting_link'],
                $input['result'],
                $input['notes'],
                $id
            ]);
            sendResponse(['message' => 'Updated successfully']);
            break;
        case 'DELETE':
            if (!$id) sendError('ID required', 400);
            $stmt = $pdo->prepare("DELETE FROM interviews WHERE id = ?");
            $stmt->execute([$id]);
            sendResponse(['message' => 'Deleted successfully']);
            break;
    }
}

function handleActivities($method, $id, $pdo) {
    if ($method === 'GET') {
        $appId = $_GET['application_id'] ?? null;
        if ($appId) {
            $stmt = $pdo->prepare("SELECT * FROM activities WHERE application_id = ? ORDER BY created_at DESC");
            $stmt->execute([$appId]);
        } else {
            $stmt = $pdo->query("SELECT * FROM activities ORDER BY created_at DESC LIMIT 50");
        }
        sendResponse($stmt->fetchAll());
    }
}

function handleDashboard($method, $pdo) {
    if ($method === 'GET') {
        $stats = [
            'total' => $pdo->query("SELECT COUNT(*) FROM applications")->fetchColumn(),
            'active' => $pdo->query("SELECT COUNT(*) FROM applications WHERE status NOT IN ('Accepted', 'Rejected', 'No Response')")->fetchColumn(),
            'interviews' => $pdo->query("SELECT COUNT(*) FROM interviews")->fetchColumn(),
            'accepted' => $pdo->query("SELECT COUNT(*) FROM applications WHERE status = 'Accepted'")->fetchColumn(),
            'rejected' => $pdo->query("SELECT COUNT(*) FROM applications WHERE status = 'Rejected'")->fetchColumn(),
            'no_response' => $pdo->query("SELECT COUNT(*) FROM applications WHERE status = 'No Response'")->fetchColumn(),
        ];
        
        // Fetch upcoming interviews
        $stmtUpcoming = $pdo->query("SELECT i.*, a.company_name FROM interviews i JOIN applications a ON i.application_id = a.id WHERE i.interview_date >= CURDATE() ORDER BY i.interview_date ASC LIMIT 5");
        $stats['upcoming_interviews'] = $stmtUpcoming->fetchAll();

        // Fetch recent activity
        $stmtRecent = $pdo->query("SELECT act.*, a.company_name FROM activities act JOIN applications a ON act.application_id = a.id ORDER BY act.created_at DESC LIMIT 10");
        $stats['recent_activity'] = $stmtRecent->fetchAll();

        sendResponse($stats);
    }
}

function handleDatabase($method, $pdo) {
    if ($method === 'DELETE') {
        try {
            $pdo->exec("SET FOREIGN_KEY_CHECKS = 0; TRUNCATE TABLE activities; TRUNCATE TABLE interviews; TRUNCATE TABLE applications; SET FOREIGN_KEY_CHECKS = 1;");
            sendResponse(['message' => 'Database reset successfully']);
        } catch (Exception $e) {
            sendError('Failed to reset database: ' . $e->getMessage());
        }
    }
}
