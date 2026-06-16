-- Создание базы данных
CREATE DATABASE IF NOT EXISTS envy_shop;
USE envy_shop;

-- Таблица пользователей
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NULL
);

-- Таблица товаров
CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(20) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description TEXT NULL,
    country VARCHAR(50) NULL,
    size_advice VARCHAR(255) NULL,
    in_stock BOOLEAN NOT NULL DEFAULT 1,
    image_url VARCHAR(500) NOT NULL,
    rating DECIMAL(2,1) NOT NULL DEFAULT 0
);

-- Таблица размеров товаров
CREATE TABLE product_sizes (
    product_id INT NOT NULL,
    size VARCHAR(10) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    PRIMARY KEY (product_id, size),
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Таблица корзины
CREATE TABLE cart_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    size VARCHAR(10) NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    added_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Таблица избранного
CREATE TABLE wishlist (
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    added_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, product_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Таблица заказов
CREATE TABLE orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    order_number VARCHAR(20) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'новый',
    delivery_address TEXT NOT NULL,
    delivery_method VARCHAR(50) NOT NULL DEFAULT 'courier',
    payment_method VARCHAR(50) NOT NULL DEFAULT 'card_online',
    total DECIMAL(10,2) NOT NULL,
    comment TEXT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Таблица позиций заказа
CREATE TABLE order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    size VARCHAR(10) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    quantity INT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);
INSERT INTO users (email, password, name, phone) VALUES
('admin@envy.ru', 'admin123', 'Администратор', '+79000000001'),
('anna.smirnova@mail.ru', 'anna123', 'Анна Смирнова', '+79001234567'),
('maria.kozlov@mail.ru', 'maria123', 'Мария Козлова', '+79007654321'),
('ivan.petrov@mail.ru', 'ivan123', 'Иван Петров', '+79005555555'),
('elena.ivanova@yandex.ru', 'elena123', 'Елена Иванова', '+79001112233'),
('dmitry.sokolov@gmail.com', 'dima123', 'Дмитрий Соколов', '+79004445566'),
('olga.vasilieva@mail.ru', 'olga123', 'Ольга Васильева', '+79009998877'),
('pavel.novikov@bk.ru', 'pavel123', 'Павел Новиков', '+79003334455');

-- Товары
INSERT INTO products (name, category, price, description, country, size_advice, in_stock, image_url, rating) VALUES
('Кожаная куртка оверсайз', 'clothing', 8990.00, 'Натуральная кожа, асимметричная молния, свободный крой. Идеально сочетается с платьями бохо и грубыми ботинками.', 'Турция', 'Берите ваш обычный размер', 1, 'https://cdn.envy-shop.ru/images/jacket_1_main.jpg', 4.8),
('Платье бохо с кружевом', 'clothing', 4590.00, 'Длина миди, рукав колокол, кружевные вставки по подолу. Романтичный образ для летних вечеров.', 'Индия', 'Берите на размер больше', 1, 'https://cdn.envy-shop.ru/images/dress_2_main.jpg', 4.6),
('Классические лоферы', 'shoes', 6990.00, 'Натуральная кожа, мягкая подошва, удобная колодка. Подойдут к офисному дресс-коду и повседневным образам.', 'Италия', 'Размер в размер', 1, 'https://cdn.envy-shop.ru/images/loafers_3_main.jpg', 4.9),
('Свободный худи кэжуал', 'clothing', 3490.00, 'Хлопковый худи с капюшоном и карманом кенгуру. Oversize крой.', 'Россия', 'Оверсайз — берите на размер меньше', 1, 'https://cdn.envy-shop.ru/images/hoodie_4_main.jpg', 4.5),
('Грубые ботинки гранж', 'shoes', 7990.00, 'Тяжёлая подошва, шнуровка, состаренная кожа. Дерзкий акцент в любом образе.', 'Китай', 'Берите на размер больше', 1, 'https://cdn.envy-shop.ru/images/boots_5_main.jpg', 4.7),
('Юбка макси бохо', 'clothing', 3990.00, 'Этнический принт, воланы, резинка на поясе. Летящий силуэт.', 'Марокко', 'Универсальный размер', 1, 'https://cdn.envy-shop.ru/images/skirt_6_main.jpg', 4.4),
('Белый классический пиджак', 'clothing', 12490.00, 'Приталенный силуэт, лацканы, два кармана. База для элегантного образа.', 'Россия', 'Берите ваш обычный размер', 1, 'https://cdn.envy-shop.ru/images/blazer_7_main.jpg', 4.8),
('Кроссовки спорт-шик', 'shoes', 5490.00, 'На платформе, сетчатый верх, яркие акценты. Для активного образа жизни.', 'Вьетнам', 'Размер в размер', 1, 'https://cdn.envy-shop.ru/images/sneakers_8_main.jpg', 4.5),
('Джинсы-клеш классик', 'clothing', 5990.00, 'Высокая посадка, клёш от колена, тёмно-синий цвет.', 'Турция', 'Растягиваются, берите ваш размер', 1, 'https://cdn.envy-shop.ru/images/jeans_9_main.jpg', 4.6),
('Футболка гранж', 'clothing', 1490.00, 'Принт рок-группы, потёртости, эффект винтажа.', 'Россия', 'Унисекс — берите на размер меньше', 1, 'https://cdn.envy-shop.ru/images/tshirt_10_main.jpg', 4.3),
('Шерстяное пальто классик', 'clothing', 15990.00, '60% шерсти, прямой крой, английский воротник.', 'Италия', 'Берите ваш обычный размер', 1, 'https://cdn.envy-shop.ru/images/coat_11_main.jpg', 4.9),
('Спортивный костюм', 'clothing', 4990.00, 'Трикотажный костюм с лампасами. Удобный и стильный.', 'Россия', 'Берите на размер больше', 1, 'https://cdn.envy-shop.ru/images/tracksuit_12_main.jpg', 4.4),
('Ботинки челси', 'shoes', 8990.00, 'Натуральная кожа, резиновая подошва, эластичные вставки.', 'Португалия', 'Размер в размер', 1, 'https://cdn.envy-shop.ru/images/chelsea_13_main.jpg', 4.7),
('Свитер оверсайз', 'clothing', 3990.00, 'Крупная вязка, высокий ворот, свободный крой.', 'Китай', 'Берите на размер меньше', 1, 'https://cdn.envy-shop.ru/images/sweater_14_main.jpg', 4.6),
('Сумка шоппер', 'accessories', 2490.00, 'Хлопковая сумка с принтом EnVy.', 'Россия', 'Универсальный размер', 1, 'https://cdn.envy-shop.ru/images/bag_15_main.jpg', 4.8);

-- Размеры товаров
INSERT INTO product_sizes (product_id, size, quantity) VALUES
-- Куртка оверсайз (1)
(1, 'XS', 5), (1, 'S', 10), (1, 'M', 8), (1, 'L', 3),
-- Платье бохо (2)
(2, 'XS', 2), (2, 'S', 7), (2, 'M', 6), (2, 'L', 4),
-- Лоферы (3)
(3, '36', 5), (3, '37', 8), (3, '38', 10), (3, '39', 6), (3, '40', 3),
-- Худи (4)
(4, 'XS', 0), (4, 'S', 3), (4, 'M', 5), (4, 'L', 4),
-- Ботинки гранж (5)
(5, '36', 2), (5, '37', 4), (5, '38', 6), (5, '39', 3),
-- Юбка макси (6)
(6, 'XS', 4), (6, 'S', 8), (6, 'M', 5), (6, 'L', 2),
-- Пиджак (7)
(7, 'XS', 1), (7, 'S', 4), (7, 'M', 5), (7, 'L', 2),
-- Кроссовки (8)
(8, '36', 6), (8, '37', 9), (8, '38', 7), (8, '39', 5), (8, '40', 4),
-- Джинсы-клеш (9)
(9, 'XS', 3), (9, 'S', 6), (9, 'M', 8), (9, 'L', 4),
-- Футболка гранж (10)
(10, 'XS', 10), (10, 'S', 15), (10, 'M', 12), (10, 'L', 8),
-- Пальто (11)
(11, 'XS', 2), (11, 'S', 4), (11, 'M', 5), (11, 'L', 3), (11, 'XL', 1),
-- Спортивный костюм (12)
(12, 'XS', 0), (12, 'S', 2), (12, 'M', 4), (12, 'L', 3),
-- Ботинки челси (13)
(13, '38', 4), (13, '39', 6), (13, '40', 5), (13, '41', 3),
-- Свитер оверсайз (14)
(14, 'XS', 5), (14, 'S', 8), (14, 'M', 7), (14, 'L', 4),
-- Сумка шоппер (15)
(15, 'ONE SIZE', 20);

-- Корзина
INSERT INTO cart_items (user_id, product_id, size, quantity, added_at) VALUES
(2, 1, 'M', 1, NOW()),
(2, 3, '38', 1, NOW()),
(3, 5, '37', 1, NOW()),
(4, 8, '42', 1, NOW()),
(5, 2, 'S', 2, NOW()),
(6, 11, 'L', 1, NOW()),
(7, 14, 'M', 1, NOW()),
(8, 15, 'ONE SIZE', 1, NOW());

-- Избранное
INSERT INTO wishlist (user_id, product_id, added_at) VALUES
(2, 2, NOW()),
(2, 5, NOW()),
(2, 11, NOW()),
(3, 7, NOW()),
(3, 9, NOW()),
(4, 1, NOW()),
(5, 6, NOW()),
(5, 8, NOW()),
(6, 13, NOW()),
(7, 10, NOW()),
(8, 4, NOW());

-- Заказы
INSERT INTO orders (user_id, order_number, status, delivery_address, delivery_method, payment_method, total, comment, created_at) VALUES
(2, 'ENV-240401-001', 'получен', 'г. Москва, ул. Тверская, д. 10, кв. 5', 'courier', 'card_online', 15980.00, 'Позвонить за час', DATE_SUB(NOW(), INTERVAL 25 DAY)),
(2, 'ENV-240415-002', 'в сборке', 'г. Москва, ул. Тверская, д. 10, кв. 5', 'courier', 'card_online', 8990.00, NULL, DATE_SUB(NOW(), INTERVAL 10 DAY)),
(3, 'ENV-240410-003', 'отправлен', 'г. Санкт-Петербург, Невский пр., д. 25', 'pickup', 'cash', 7990.00, 'Заберу сам', DATE_SUB(NOW(), INTERVAL 15 DAY)),
(5, 'ENV-240420-004', 'новый', 'г. Екатеринбург, ул. Ленина, д. 15, кв. 78', 'courier', 'card_online', 10580.00, 'Домофон 78', DATE_SUB(NOW(), INTERVAL 3 DAY)),
(4, 'ENV-240418-005', 'упакован', 'г. Новосибирск, Красный пр., д. 50', 'courier', 'cash', 5490.00, NULL, DATE_SUB(NOW(), INTERVAL 7 DAY)),
(6, 'ENV-240425-006', 'собран', 'г. Казань, ул. Баумана, д. 10', 'courier', 'card_online', 15990.00, 'Оставить у двери', DATE_SUB(NOW(), INTERVAL 2 DAY)),
(7, 'ENV-240422-007', 'в сборке', 'г. Нижний Новгород, ул. Большая Покровская, д. 5', 'pickup', 'card_online', 3990.00, NULL, DATE_SUB(NOW(), INTERVAL 5 DAY)),
(8, 'ENV-240430-008', 'новый', 'г. Челябинск, ул. Кирова, д. 20', 'courier', 'cash', 2490.00, 'Позвонить за 30 минут', NOW());

-- Позиции заказов
INSERT INTO order_items (order_id, product_id, product_name, size, price, quantity) VALUES
-- Заказ 1 (Анна, получен)
(1, 1, 'Кожаная куртка оверсайз', 'M', 8990.00, 1),
(1, 3, 'Классические лоферы', '38', 6990.00, 1),
-- Заказ 2 (Анна, в сборке)
(2, 1, 'Кожаная куртка оверсайз', 'M', 8990.00, 1),
-- Заказ 3 (Мария, отправлен)
(3, 5, 'Грубые ботинки гранж', '37', 7990.00, 1),
-- Заказ 4 (Елена, новый)
(4, 2, 'Платье бохо с кружевом', 'S', 4590.00, 2),
(4, 6, 'Юбка макси бохо', 'S', 1400.00, 1),
-- Заказ 5 (Иван, упакован)
(5, 8, 'Кроссовки спорт-шик', '42', 5490.00, 1),
-- Заказ 6 (Дмитрий, собран)
(6, 11, 'Шерстяное пальто классик', 'L', 15990.00, 1),
-- Заказ 7 (Ольга, в сборке)
(7, 14, 'Свитер оверсайз', 'M', 3990.00, 1),
-- Заказ 8 (Павел, новый)
(8, 15, 'Сумка шоппер', 'ONE SIZE', 2490.00, 1);
