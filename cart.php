<?php
session_start();
require_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if(!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

$user_id = $_SESSION['user_id'];

switch($method) {
    case 'GET':
        $query = "SELECT ci.id, ci.product_id, ci.size, ci.quantity, ci.added_at,
                         p.name, p.price, p.image_url
                  FROM cart_items ci
                  JOIN products p ON ci.product_id = p.id
                  WHERE ci.user_id = ?";
        $stmt = $db->prepare($query);
        $stmt->execute([$user_id]);
        $cart = $stmt->fetchAll(PDO::FETCH_ASSOC);
        
        $total = 0;
        foreach($cart as &$item) {
            $item['total'] = $item['price'] * $item['quantity'];
            $total += $item['total'];
        }
        
        echo json_encode(['items' => $cart, 'total' => $total]);
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        $check_query = "SELECT id, quantity FROM cart_items 
                        WHERE user_id = ? AND product_id = ? AND size = ?";
        $check_stmt = $db->prepare($check_query);
        $check_stmt->execute([$user_id, $data->product_id, $data->size]);
        
        if($existing = $check_stmt->fetch(PDO::FETCH_ASSOC)) {
            $new_quantity = $existing['quantity'] + $data->quantity;
            $update_query = "UPDATE cart_items SET quantity = ? WHERE id = ?";
            $update_stmt = $db->prepare($update_query);
            $update_stmt->execute([$new_quantity, $existing['id']]);
            echo json_encode(['success' => true, 'message' => 'Cart updated']);
        } else {
            $query = "INSERT INTO cart_items (user_id, product_id, size, quantity) VALUES (?, ?, ?, ?)";
            $stmt = $db->prepare($query);
            $stmt->execute([$user_id, $data->product_id, $data->size, $data->quantity]);
            echo json_encode(['success' => true, 'message' => 'Item added to cart']);
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        $query = "UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?";
        $stmt = $db->prepare($query);
        $stmt->execute([$data->quantity, $data->item_id, $user_id]);
        echo json_encode(['success' => true]);
        break;
        
    case 'DELETE':
        $item_id = isset($_GET['id']) ? $_GET['id'] : null;
        if($item_id) {
            $query = "DELETE FROM cart_items WHERE id = ? AND user_id = ?";
            $stmt = $db->prepare($query);
            $stmt->execute([$item_id, $user_id]);
            echo json_encode(['success' => true]);
        }
        break;
}
?>