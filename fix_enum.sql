-- Corregir el enum de la tabla clases para que tenga los valores correctos
ALTER TABLE clases MODIFY COLUMN dia ENUM('Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo') NOT NULL;
