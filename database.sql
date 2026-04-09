-- Base de datos para el Sistema de Control de Gimnasio (IDs Numéricos)
CREATE DATABASE IF NOT EXISTS sabri_gimnasio;
USE sabri_gimnasio;

-- Tabla de Alumnos
CREATE TABLE IF NOT EXISTS alumnos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    telefono VARCHAR(50) NOT NULL,
    email VARCHAR(255),
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN DEFAULT TRUE
);

-- Tabla de Clases/Turnos
CREATE TABLE IF NOT EXISTS clases (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(255) NOT NULL,
    dia ENUM('Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo') NOT NULL,
    hora TIME NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    activa BOOLEAN DEFAULT TRUE
);

-- Tabla de Asignaciones (Alumnos a Clases)
CREATE TABLE IF NOT EXISTS asignaciones (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alumno_id INT NOT NULL,
    clase_id INT NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE,
    estado ENUM('Activa', 'Pausada', 'Finalizada') DEFAULT 'Activa',
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (alumno_id) REFERENCES alumnos(id) ON DELETE CASCADE,
    FOREIGN KEY (clase_id) REFERENCES clases(id) ON DELETE CASCADE
);

-- Tabla de Pagos
CREATE TABLE IF NOT EXISTS pagos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    alumno_id INT NOT NULL,
    clase_id INT NOT NULL,
    monto DECIMAL(10,2) NOT NULL,
    fecha_pago DATE NOT NULL,
    estado ENUM('Pagado', 'Pendiente', 'Atrasado') DEFAULT 'Pagado',
    mes_correspondiente VARCHAR(20) NOT NULL,
    observaciones TEXT,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (alumno_id) REFERENCES alumnos(id) ON DELETE CASCADE,
    FOREIGN KEY (clase_id) REFERENCES clases(id) ON DELETE CASCADE
);

-- Insertar datos de ejemplo
INSERT INTO alumnos (nombre, telefono, email) VALUES
('Juan Pérez', '2991234567', 'juan.perez@email.com'),
('María González', '2999876543', 'maria.gonzalez@email.com'),
('Carlos López', '2995551234', 'carlos.lopez@email.com'),
('Ana Martínez', '2994445556', 'ana.martinez@email.com'),
('Roberto Díaz', '2997778889', 'roberto.diaz@email.com');

INSERT INTO clases (nombre, dia, hora, precio) VALUES
('Yoga', 'Lunes', '08:00:00', 1500.00),
('Spinning', 'Martes', '18:00:00', 2000.00),
('Pilates', 'Miércoles', '10:00:00', 1800.00),
('CrossFit', 'Jueves', '19:00:00', 2500.00),
('Zumba', 'Viernes', '17:00:00', 1600.00),
('Boxeo', 'Sábado', '09:00:00', 2200.00);

INSERT INTO asignaciones (alumno_id, clase_id, fecha_inicio) VALUES
(1, 1, '2024-01-01'),  -- Juan Pérez - Yoga
(1, 2, '2024-01-01'),  -- Juan Pérez - Spinning
(2, 3, '2024-01-01'),  -- María González - Pilates
(3, 4, '2024-01-01'),  -- Carlos López - CrossFit
(4, 5, '2024-01-01'),  -- Ana Martínez - Zumba
(5, 6, '2024-01-01');  -- Roberto Díaz - Boxeo

INSERT INTO pagos (alumno_id, clase_id, monto, fecha_pago, mes_correspondiente, estado) VALUES
(1, 1, 1500.00, '2024-01-05', 'Enero 2024', 'Pagado'),
(1, 2, 2000.00, '2024-01-05', 'Enero 2024', 'Pagado'),
(2, 3, 1800.00, '2024-01-06', 'Enero 2024', 'Pagado'),
(3, 4, 2500.00, '2024-01-07', 'Enero 2024', 'Pendiente'),
(4, 5, 1600.00, '2024-01-08', 'Enero 2024', 'Pagado'),
(5, 6, 2200.00, '2024-01-09', 'Enero 2024', 'Pagado');

-- Crear índices para mejor rendimiento
CREATE INDEX idx_asignaciones_alumno ON asignaciones(alumno_id);
CREATE INDEX idx_asignaciones_clase ON asignaciones(clase_id);
CREATE INDEX idx_pagos_alumno ON pagos(alumno_id);
CREATE INDEX idx_pagos_clase ON pagos(clase_id);
CREATE INDEX idx_pagos_mes ON pagos(mes_correspondiente);
