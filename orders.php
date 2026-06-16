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

$user_id = $_SESSION['user_id'];

switch($method) {
    case 'GET':
        if(isset($_GET['id'])) {
            $order_id = $_GET['id'];
            
            $query = "SELECT * FROM orders WHERE id = :order_id AND user_id = :user_id";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':order_id', $order_id);
            $stmt->bindParam(':user_id', $user_id);
            $stmt->execute();
            $order = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if($order) {
                $query2 = "SELECT * FROM order_items WHERE order_id = :order_id";
                $stmt2 = $db->prepare($query2);
                $stmt2->bindParam(':order_id', $order_id);
                $stmt2->execute();
                $order['items'] = $stmt2->fetchAll(PDO::FETCH_ASSOC);
                
                echo json_encode($order);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Order not found']);
            }
        } else {
            $query = "SELECT * FROM orders WHERE user_id = :user_id ORDER BY created_at DESC";
            $stmt = $db->prepare($query);
            $stmt->bindParam(':user_id', $user_id);
            $stmt->execute();
            $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($orders);
        }
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents("php://input"));
        
        $db->beginTransaction();
        
        try {
            $order_number = 'ENV-' . date('Ymd') . '-' . rand(100, 999);
            
            $cart_query = "SELECT ci.product_id, ci.size, ci.quantity, p.name, p.price 
                          FROM cart_items ci
                          JOIN products p ON ci.product_id = p.id
                          WHERE ci.user_id = :user_id";
            $cart_stmt = $db->prepare($cart_query);
            $cart_stmt->bindParam(':user_id', $user_id);
            $cart_stmt->execute();
            $cart_items = $cart_stmt->fetchAll(PDO::FETCH_ASSOC);
            
            if(empty($cart_items)) {
                throw new Exception('Cart is empty');
            }
            
            $total = 0;
            foreach($cart_items as $item) {
                $total += $item['price'] * $item['quantity'];
            }
            
            $order_query = "INSERT INTO orders (user_id, order_number, delivery_address, delivery_method, payment_method, total, comment) 
                           VALUES (:user_id, :order_number, :delivery_address, :delivery_method, :payment_method, :total, :comment)";
            $order_stmt = $db->prepare($order_query);
            $order_stmt->bindParam(':user_id', $user_id);
            $order_stmt->bindParam(':order_number', $order_number);
            $order_stmt->bindParam(':delivery_address', $data->delivery_address);
            $order_stmt->bindParam(':delivery_method', $data->delivery_method);
            $order_stmt->bindParam(':payment_method', $data->payment_method);
            $order_stmt->bindParam(':total', $total);
            $order_stmt->bindParam(':comment', $data->comment);
            $order_stmt->execute();
            
            $order_id = $db->lastInsertId();
            
            $item_query = "INSERT INTO order_items (order_id, product_id, product_name, size, price, quantity) 
                          VALUES (:order_id, :product_id, :product_name, :size, :price, :quantity)";
            $item_stmt = $db->prepare($item_query);
            
            $update_stock_query = "UPDATE product_sizes SET quantity = quantity - :quantity 
                                  WHERE product_id = :product_id AND size = :size";
            $update_stock_stmt = $db->prepare($update_stock_query);
            
            foreach($cart_items as $item) {
                $item_stmt->bindParam(':order_id', $order_id);
                $item_stmt->bindParam(':product_id', $item['product_id']);
                $item_stmt->bindParam(':product_name', $item['name']);
                $item_stmt->bindParam(':size', $item['size']);
                $item_stmt->bindParam(':price', $item['price']);
                $item_stmt->bindParam(':quantity', $item['quantity']);
                $item_stmt->execute();
                
                $update_stock_stmt->bindParam(':quantity', $item['quantity']);
                $update_stock_stmt->bindParam(':product_id', $item['product_id']);
                $update_stock_stmt->bindParam(':size', $item['size']);
                $update_stock_stmt->execute();
            }
            
            $clear_cart_query = "DELETE FROM cart_items WHERE user_id = :user_id";
            $clear_cart_stmt = $db->prepare($clear_cart_query);
            $clear_cart_stmt->bindParam(':user_id', $user_id);
            $clear_cart_stmt->execute();
            
            $db->commit();
            
            echo json_encode([
                'success' => true, 
                'order_id' => $order_id,
                'order_number' => $order_number,
                'message' => 'Order created successfully'
            ]);
            
        } catch(Exception $e) {
            $db->rollBack();
            http_response_code(500);
            echo json_encode(['error' => $e->getMessage()]);
        }
        break;
        
    case 'PUT':
        $data = json_decode(file_get_contents("php://input"));
        
        if(isset($data->order_id) && isset($data->action) && $data->action === 'cancel') {
            $check_query = "SELECT status FROM orders WHERE id = :order_id AND user_id = :user_id";
            $check_stmt = $db->prepare($check_query);
            $check_stmt->bindParam(':order_id', $data->order_id);
            $check_stmt->bindParam(':user_id', $user_id);
            $check_stmt->execute();
            $order = $check_stmt->fetch(PDO::FETCH_ASSOC);
            
            if($order && $order['status'] === 'новый') {
                $query = "UPDATE orders SET status = 'отменен' WHERE id = :order_id AND user_id = :user_id";
                $stmt = $db->prepare($query);
                $stmt->bindParam(':order_id', $data->order_id);
                $stmt->bindParam(':user_id', $user_id);
                
                if($stmt->execute()) {
                    echo json_encode(['success' => true, 'message' => 'Order cancelled']);
                } else {
                    http_response_code(500);
                    echo json_encode(['error' => 'Failed to cancel order']);
                }
            } else {
                http_response_code(400);
                echo json_encode(['error' => 'Order cannot be cancelled']);
            }
        }
        break;
}
?>