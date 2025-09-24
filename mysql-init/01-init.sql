-- Inicialización de base de datos para Restaurante Pika
-- Se ejecuta automáticamente al crear el contenedor MySQL

CREATE DATABASE IF NOT EXISTS restaurante_pika CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Crear usuario específico para la aplicación
CREATE USER IF NOT EXISTS 'restaurante_user'@'%' IDENTIFIED BY 'RestaurantePika2023!';
GRANT ALL PRIVILEGES ON restaurante_pika.* TO 'restaurante_user'@'%';
GRANT ALL PRIVILEGES ON restaurante_pika.* TO 'root'@'%';

FLUSH PRIVILEGES;