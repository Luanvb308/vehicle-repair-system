CREATE DATABASE IF NOT EXISTS motorcycle_shop;
USE motorcycle_shop;

CREATE TABLE IF NOT EXISTS categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS brands (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS vehicle_types (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    product_code VARCHAR(100) UNIQUE NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    image VARCHAR(255),
    quantity INT NOT NULL DEFAULT 0,
    description TEXT,
    category_id INT,
    brand_id INT,
    vehicle_type_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE SET NULL,
    FOREIGN KEY (vehicle_type_id) REFERENCES vehicle_types(id) ON DELETE SET NULL
);

-- Insert Sample Data
INSERT IGNORE INTO categories (id, name) VALUES 
(1, 'Engine Parts'), 
(2, 'Body Parts'), 
(3, 'Accessories');

INSERT IGNORE INTO brands (id, name) VALUES 
(1, 'Honda'), 
(2, 'Yamaha'), 
(3, 'Suzuki');

INSERT IGNORE INTO vehicle_types (id, name) VALUES 
(1, 'Scooter'), 
(2, 'Sportbike'), 
(3, 'Cruiser');

INSERT IGNORE INTO products (id, name, product_code, price, image, quantity, description, category_id, brand_id, vehicle_type_id) 
VALUES 
(1, 'Standard Spark Plug', 'SP-001', 15.00, 'spark.jpg', 100, 'High quality spark plug for scooters', 1, 1, 1),
(2, 'Sport Brake Pads', 'BP-002', 45.50, 'brake.jpg', 50, 'Ceramic brake pads', 2, 2, 2);
