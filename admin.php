<?php
session_start();
require_once '../config/database.php';

$database = new Database();
$db = $database->getConnection();
$method = $_SERVER['REQUEST_METHOD'];

if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit();
}

switch($method) {
    case 'GET':
        if(isset($_GET['action'])) {
            $action = $_GET['action'];
            
            if($action === 'orders') {
                $query = "SELECT o.*, u.name as user_name, u.email as user_email 
                          FROM orders o
                          JOIN users u ON o.user_id = u.id
                          ORDER BY o.created_at DESC";
                $stmt = $db->prepare($query);
                $stmt->execute();
                $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
                echo json_encode($orders);
            }
            
            elseif($action === 'stats') {
                $query1 = "SELECT COUNT(*) as total_products FROM products";
                $stmt1 = $db->prepare($query1);
                $stmt1->execute();
                $total_products = $stmt1->fetch(PDO::FETCH_ASSOC);
                
                $query2 = "SELECT COUNT(*) as total_users FROM users";
                $stmt2 = $db->prepare($query2);
                $stmt2->execute();
                $total_users = $stmt2->fetch(PDO::FETCH_ASSOC);
                
                $query3 = "SELECT SUM(total) as total_revenue FROM orders WHERE status = 'получен'";
                $stmt3 = $db->prepare($query3);
                $stmt3->execute();
                $total_revenue = $stmt3->fetch(PDO::FETCH_ASSOC);
                
                $query4 = "SELECT COUNT(*) as total_orders FROM orders";
                $stmt4 = $db->prepare($query4);
                $stmt4->execute();
                $total_orders = $stmt4->fetch(PDO::FETCH_ASSOC);
                
                $query5 = "SELECT p.id, p.name, p.image_url, SUM(oi.quantity) as total_sold
                           FROM order_items oi
                           JOIN products p ON oi.product_id = p.id
                           GROUP BY p.id, p.name, p.image_url
                           ORDER BY total_sold DESC
                           LIMIT 5";
                $stmt5 = $db->prepare($query5);
                $stmt5->execute();
                $popular_products = $stmt5->fetchAll(PDO::FETCH_ASSOC);
                
                echo json_encode([
                    'total_products' => $total_products['total_products'],
                    'total_users' => $total_users['total_users'],
                    'total_revenue' => $total_revenue['total_revenue'] ?? 0,
                    'total_orders' => $total_orders['total_orders'],
                    'popular_products' => $popular_products
                ]);
            }
            
            elseif($action === 'users') {
                $query = "SELECT id, email, name, phone FROM users ORDER BY id";
                $stmt = $db->prepare($query);
                $stmt->execute();
                $users = $stmt->fetchAll(PDO::FETCH_ASSOC);
                echo json_encode($users);
            }
            
            elseif($action === 'low-stock') {
                $query = "SELECT p.id, p.name, ps.size, ps.quantity 
                          FROM product_sizes ps
                          JOIN products p ON ps.product_id = p.id
                          WHERE ps.quantity < 5
                          ORDER BY ps.quantity ASC";
                $stmt = $db->prepare($query);
                $stmt->execute();
                $low_stock = $stmt->fetchAll(PDO::FETCH_ASSOC);
                echo json_encode($low_stock);
            }
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        if(isset($data->order_id) && isset($data->status)) {
            $query = "UPDATE orders SET status = :status WHERE id = :order_id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':status', $data->status);
            $stmt->bindParam(':order_id', $data->order_id);
            
            if($stmt->execute()) {
                echo json_encode(['success' => true, 'message' => 'Order status updated']);
            } else {
                http_response_code(500);
                echo json_encode(['error' => 'Failed to update order status']);
            }
        }
        break;
        
    case 'DELETE':
        if(isset($_GET['product_id'])) {
            $product_id = $_GET['product_id'];
            
            $query1 = "DELETE FROM product_sizes WHERE product_id = :product_id";
            $stmt1 = $db->prepare($query1);
            $stmt1->bindParam(':product_id', $product_id);
            $stmt1->execute();
            
            $query2 = "DELETE FROM products WHERE id = :product_id";
            $stmt2 = $db->prepare($query2);
            $stmt2->bindParam(':product_id', $product_id);
            
            if($stmt2->execute()) {
                echo json_encode(['success' => true, 'message' => 'Product deleted']);
            } else {
                http_response_code(500);
                echo json_encode(['error' => 'Failed to delete product']);
            }
        }
        break;
}
?>