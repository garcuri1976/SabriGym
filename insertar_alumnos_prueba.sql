-- Script para insertar 30 alumnos de prueba
-- Base de datos: sabri_gimnasio

USE sabri_gimnasio;

-- Limpiar alumnos existentes (opcional)
-- DELETE FROM alumnos WHERE id > 0;
-- ALTER TABLE alumnos AUTO_INCREMENT = 1;

-- Insertar 30 alumnos de prueba
INSERT INTO alumnos (nombre, apellido, telefono, email, activo) VALUES
('Juan', 'Pérez', '11-1234-5678', 'juan.perez@email.com', 1),
('María', 'González', '11-2345-6789', 'maria.gonzalez@email.com', 1),
('Carlos', 'Rodríguez', '11-3456-7890', 'carlos.rodriguez@email.com', 1),
('Ana', 'Martínez', '11-4567-8901', 'ana.martinez@email.com', 1),
('Luis', 'López', '11-5678-9012', 'luis.lopez@email.com', 1),
('Laura', 'Sánchez', '11-6789-0123', 'laura.sanchez@email.com', 1),
('Diego', 'Ramírez', '11-7890-1234', 'diego.ramirez@email.com', 1),
('Sofía', 'Torres', '11-8901-2345', 'sofia.torres@email.com', 1),
('Pedro', 'Flores', '11-9012-3456', 'pedro.flores@email.com', 1),
('Valentina', 'García', '11-0123-4567', 'valentina.garcia@email.com', 1),
('Miguel', 'Díaz', '11-1234-5679', 'miguel.diaz@email.com', 1),
('Camila', 'Hernández', '11-2345-6780', 'camila.hernandez@email.com', 1),
('Javier', 'Vargas', '11-3456-7891', 'javier.vargas@email.com', 1),
('Isabella', 'Castro', '11-4567-8902', 'isabella.castro@email.com', 1),
('Andrés', 'Silva', '11-5678-9013', 'andres.silva@email.com', 1),
('Luciana', 'Mendoza', '11-6789-0124', 'luciana.mendoza@email.com', 1),
('Sebastián', 'Morales', '11-7890-1235', 'sebastian.morales@email.com', 1),
('Emilia', 'Ortega', '11-8901-2346', 'emilia.ortega@email.com', 1),
('Gabriel', 'Rojas', '11-9012-3457', 'gabriel.rojas@email.com', 1),
('Victoria', 'Reyes', '11-0123-4568', 'victoria.reyes@email.com', 1),
('Nicolás', 'Paredes', '11-1234-5680', 'nicolas.paredes@email.com', 1),
('Martina', 'Cruz', '11-2345-6791', 'martina.cruz@email.com', 1),
('Felipe', 'Navarro', '11-3456-7802', 'felipe.navarro@email.com', 1),
('Julieta', 'Salazar', '11-4567-8913', 'julieta.salazar@email.com', 1),
('Bruno', 'Espinosa', '11-5678-9024', 'bruno.espinosa@email.com', 1),
('Renata', 'León', '11-6789-0135', 'renata.leon@email.com', 1),
('Tomás', 'Ríos', '11-7890-1246', 'tomas.rios@email.com', 1),
('Clara', 'Molina', '11-8901-2357', 'clara.molina@email.com', 1),
('Mateo', 'Santos', '11-9012-3468', 'mateo.santos@email.com', 1),
('Antonella', 'Cervantes', '11-0123-4579', 'antonella.cervantes@email.com', 1);

-- Mostrar resultados
SELECT COUNT(*) as 'Total alumnos insertados' FROM alumnos WHERE activo = 1;
SELECT * FROM alumnos WHERE activo = 1 ORDER BY id DESC LIMIT 5;
