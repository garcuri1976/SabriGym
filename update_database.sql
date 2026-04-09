-- Script para agregar columna apellido a la tabla alumnos
USE sabri_gimnasio;

-- Agregar columna apellido a la tabla alumnos
ALTER TABLE alumnos ADD COLUMN apellido VARCHAR(255) AFTER nombre;

-- Actualizar datos existentes para separar nombre y apellido
-- Esto intentará separar los nombres completos existentes
UPDATE alumnos SET 
    apellido = CASE 
        WHEN LOCATE(' ', nombre) > 0 THEN SUBSTRING(nombre, LOCATE(' ', nombre) + 1)
        ELSE ''
    END,
    nombre = CASE 
        WHEN LOCATE(' ', nombre) > 0 THEN SUBSTRING(nombre, 1, LOCATE(' ', nombre) - 1)
        ELSE nombre
    END
WHERE apellido IS NULL;

-- Mostrar la estructura actualizada
DESCRIBE alumnos;
