<?php
session_start();
require_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

switch($method) {
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        $action = isset($_GET['action']) ? $_GET['action'] : '';
        
        if($action === 'login') {
            $query = "SELECT id, email, name, phone FROM users WHERE email = :email AND password = :password";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':email', $data->email);
            $stmt->bindParam(':password', $data->password);
            $stmt->execute();
            
            if($user = $stmt->fetch(PDO::FETCH_ASSOC)) {
                $_SESSION['user_id'] = $user['id'];
                $_SESSION['user_name'] = $user['name'];
                $_SESSION['user_email'] = $user['email'];
                echo json_encode(['success' => true, 'user' => $user]);
            } else {
                http_response_code(401);
                echo json_encode(['error' => 'Invalid credentials']);
            }
        } 
        elseif($action === 'register') {
            $query = "INSERT INTO users (email, password, name, phone) VALUES (:email, :password, :name, :phone)";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':email', $data->email);
            $stmt->bindParam(':password', $data->password);
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':phone', $data->phone);
            
            if($stmt->execute()) {
                $user_id = $db->lastInsertId();
                $_SESSION['user_id'] = $user_id;
                $_SESSION['user_name'] = $data->name;
                $_SESSION['user_email'] = $data->email;
                echo json_encode(['success' => true, 'user' => ['id' => $user_id, 'name' => $data->name, 'email' => $data->email]]);
            } else {
                http_response_code(500);
                echo json_encode(['error' => 'Registration failed']);
            }
        }
        elseif($action === 'logout') {
            session_destroy();
            echo json_encode(['success' => true]);
        }
        break;
        
    case 'GET':
        if(isset($_GET['action']) && $_GET['action'] === 'check') {
            if(isset($_SESSION['user_id'])) {
                echo json_encode(['logged_in' => true, 'user' => [
                    'id' => $_SESSION['user_id'],
                    'name' => $_SESSION['user_name'],
                    'email' => $_SESSION['user_email']
                ]]);
            } else {
                echo json_encode(['logged_in' => false]);
            }
        }
        break;
}
?>