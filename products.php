<?php
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);
header('Content-Type: application/json; charset=utf-8');

require_once '../config/database.php';

try {
    $database = new Database();
    $db = $database->getConnection();
    $method = $_SERVER['REQUEST_METHOD'];
    
    switch($method) {
        case 'GET':
            if(isset($_GET['id'])) {
                // Get single product
                $query = "SELECT p.*, 
                          GROUP_CONCAT(CONCAT(ps.size, ':', ps.quantity) SEPARATOR ',') as sizes
                          FROM products p
                          LEFT JOIN product_sizes ps ON p.id = ps.product_id
                          WHERE p.id = ?
                          GROUP BY p.id, p.name, p.category, p.price, p.description, 
                                   p.country, p.size_advice, p.in_stock, p.image_url, p.rating";
                $stmt = $db->prepare($query);
                $stmt->execute([$_GET['id']]);
                $product = $stmt->fetch(PDO::FETCH_ASSOC);
                
                if($product) {
                    if($product['sizes']) {
                        $sizes_array = [];
                        $size_parts = explode(',', $product['sizes']);
                        foreach($size_parts as $part) {
                            list($size, $qty) = explode(':', $part);
                            $sizes_array[] = ['size' => $size, 'quantity' => (int)$qty];
                        }
                        $product['sizes'] = $sizes_array;
                    }
                    echo json_encode($product);
                } else {
                    http_response_code(404);
                    echo json_encode(['error' => 'Product not found']);
                }
            } else {
                // Get all products
                $category = isset($_GET['category']) ? $_GET['category'] : '';
                $query = "SELECT p.*, 
                          (SELECT size FROM product_sizes WHERE product_id = p.id AND quantity > 0 LIMIT 1) as available_size
                          FROM products p WHERE 1=1";
                
                if($category) {
                    $query .= " AND p.category = :category";
                }
                
                $query .= " ORDER BY p.id";
                
                $stmt = $db->prepare($query);
                if($category) {
                    $stmt->bindParam(':category', $category);
                }
                $stmt->execute();
                $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
                echo json_encode($products);
            }
            break;
            
        case 'POST':
            $data = json_decode(file_get_contents("php://input"));
            
            $query = "INSERT INTO products (name, category, price, description, country, size_advice, in_stock, image_url, rating) 
                      VALUES (:name, :category, :price, :description, :country, :size_advice, :in_stock, :image_url, :rating)";
            
            $stmt = $db->prepare($query);
            
            $stmt->bindParam(':name', $data->name);
            $stmt->bindParam(':category', $data->category);
            $stmt->bindParam(':price', $data->price);
            $stmt->bindParam(':description', $data->description);
            $stmt->bindParam(':country', $data->country);
            $stmt->bindParam(':size_advice', $data->size_advice);
            $stmt->bindParam(':in_stock', $data->in_stock);
            $stmt->bindParam(':image_url', $data->image_url);
            $stmt->bindParam(':rating', $data->rating);
            
            if($stmt->execute()) {
                $product_id = $db->lastInsertId();
                
                if(isset($data->sizes)) {
                    $size_query = "INSERT INTO product_sizes (product_id, size, quantity) VALUES (?, ?, ?)";
                    $size_stmt = $db->prepare($size_query);
                    foreach($data->sizes as $size) {
                        $size_stmt->execute([$product_id, $size->size, $size->quantity]);
                    }
                }
                
                echo json_encode(['success' => true, 'id' => $product_id]);
            } else {
                http_response_code(500);
                echo json_encode(['error' => 'Failed to add product']);
            }
            break;
    }
} catch(Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>