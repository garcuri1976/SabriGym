const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Servir archivos estáticos (CSS, JS, imágenes)
app.use(express.static(__dirname));

// Ruta principal - servir la aplicación web MySQL
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// Evitar que sirva index.html por defecto
app.get('/index.html', (req, res) => {
    res.redirect('/');
});

// Conexión a la base de datos MySQL
const db = mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'sabri_gimnasio',
    charset: 'utf8mb4'
});

// Conectar a la base de datos
db.connect((err) => {
    if (err) {
        console.error('Error conectando a la base de datos:', err);
        return;
    }
    console.log('Conectado exitosamente a la base de datos MySQL');
});

// Middleware para manejar errores de base de datos
const handleDbError = (res, err, message) => {
    console.error(message, err);
    res.status(500).json({ error: message, details: err.message });
};

// ==================== API ROUTES ====================

// ALUMNOS
app.get('/api/alumnos', (req, res) => {
    const query = 'SELECT * FROM alumnos WHERE activo = 1 ORDER BY nombre';
    db.query(query, (err, results) => {
        if (err) return handleDbError(res, err, 'Error al obtener alumnos');
        res.json(results);
    });
});

app.post('/api/alumnos', (req, res) => {
    const { nombre, telefono, email } = req.body;
    const query = 'INSERT INTO alumnos (nombre, telefono, email) VALUES (?, ?, ?)';
    db.query(query, [nombre, telefono, email], (err, result) => {
        if (err) return handleDbError(res, err, 'Error al crear alumno');
        res.json({ id: result.insertId, nombre, telefono, email });
    });
});

app.put('/api/alumnos/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, apellido, telefono, email } = req.body;
    const query = 'UPDATE alumnos SET nombre = ?, apellido = ?, telefono = ?, email = ? WHERE id = ?';
    db.query(query, [nombre, apellido, telefono, email, id], (err, result) => {
        if (err) return handleDbError(res, err, 'Error al actualizar alumno');
        res.json({ message: 'Alumno actualizado exitosamente' });
    });
});

app.delete('/api/alumnos/:id', (req, res) => {
    const { id } = req.params;
    const query = 'UPDATE alumnos SET activo = 0 WHERE id = ?';
    db.query(query, [id], (err, result) => {
        if (err) return handleDbError(res, err, 'Error al eliminar alumno');
        res.json({ message: 'Alumno eliminado exitosamente' });
    });
});

// CLASES
app.get('/api/clases', (req, res) => {
    const query = 'SELECT * FROM clases WHERE activa = 1 ORDER BY dia, hora';
    db.query(query, (err, results) => {
        if (err) return handleDbError(res, err, 'Error al obtener clases');
        res.json(results);
    });
});

app.post('/api/clases', (req, res) => {
    const { nombre, dia, hora, precio } = req.body;
    const query = 'INSERT INTO clases (nombre, dia, hora, precio) VALUES (?, ?, ?, ?)';
    db.query(query, [nombre, dia, hora, precio], (err, result) => {
        if (err) return handleDbError(res, err, 'Error al crear clase');
        res.json({ id: result.insertId, nombre, dia, hora, precio });
    });
});

app.put('/api/clases/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, dia, hora, precio, activa } = req.body;
    const query = 'UPDATE clases SET nombre = ?, dia = ?, hora = ?, precio = ?, activa = ? WHERE id = ?';
    db.query(query, [nombre, dia, hora, precio, activa, id], (err, result) => {
        if (err) return handleDbError(res, err, 'Error al actualizar clase');
        res.json({ message: 'Clase actualizada exitosamente' });
    });
});

app.delete('/api/clases/:id', (req, res) => {
    const { id } = req.params;
    const query = 'UPDATE clases SET activa = 0 WHERE id = ?';
    db.query(query, [id], (err, result) => {
        if (err) return handleDbError(res, err, 'Error al eliminar clase');
        res.json({ message: 'Clase eliminada exitosamente' });
    });
});

// ASIGNACIONES
app.get('/api/asignaciones', (req, res) => {
    const query = `
        SELECT a.*, al.nombre as alumno_nombre, c.nombre as clase_nombre, c.dia, c.hora
        FROM asignaciones a
        JOIN alumnos al ON a.alumno_id = al.id
        JOIN clases c ON a.clase_id = c.id
        WHERE a.estado = 'Activa'
        ORDER BY al.nombre, c.dia, c.hora
    `;
    db.query(query, (err, results) => {
        if (err) return handleDbError(res, err, 'Error al obtener asignaciones');
        res.json(results);
    });
});

app.post('/api/asignaciones', (req, res) => {
    const { alumno_id, clase_id, fecha_inicio } = req.body;
    const query = 'INSERT INTO asignaciones (alumno_id, clase_id, fecha_inicio) VALUES (?, ?, ?)';
    db.query(query, [alumno_id, clase_id, fecha_inicio], (err, result) => {
        if (err) return handleDbError(res, err, 'Error al crear asignación');
        res.json({ id: result.insertId, alumno_id, clase_id, fecha_inicio, estado: 'Activa' });
    });
});

app.put('/api/asignaciones/:id', (req, res) => {
    const { id } = req.params;
    const { estado, fecha_fin } = req.body;
    const query = 'UPDATE asignaciones SET estado = ?, fecha_fin = ? WHERE id = ?';
    db.query(query, [estado, fecha_fin, id], (err, result) => {
        if (err) return handleDbError(res, err, 'Error al actualizar asignación');
        res.json({ message: 'Asignación actualizada exitosamente' });
    });
});

app.delete('/api/asignaciones/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM asignaciones WHERE id = ?';
    db.query(query, [id], (err, result) => {
        if (err) return handleDbError(res, err, 'Error al eliminar asignación');
        res.json({ message: 'Asignación eliminada exitosamente' });
    });
});

// PAGOS
app.get('/api/pagos', (req, res) => {
    const query = `
        SELECT p.*, al.nombre as alumno_nombre, c.nombre as clase_nombre, c.dia, c.hora
        FROM pagos p
        JOIN alumnos al ON p.alumno_id = al.id
        JOIN clases c ON p.clase_id = c.id
        ORDER BY p.fecha_pago DESC
    `;
    db.query(query, (err, results) => {
        if (err) return handleDbError(res, err, 'Error al obtener pagos');
        res.json(results);
    });
});

app.post('/api/pagos', (req, res) => {
    const { alumno_id, clase_id, monto, fecha_pago, mes_correspondiente, estado, observaciones } = req.body;
    const query = 'INSERT INTO pagos (alumno_id, clase_id, monto, fecha_pago, mes_correspondiente, estado, observaciones) VALUES (?, ?, ?, ?, ?, ?, ?)';
    db.query(query, [alumno_id, clase_id, monto, fecha_pago, mes_correspondiente, estado, observaciones], (err, result) => {
        if (err) return handleDbError(res, err, 'Error al crear pago');
        res.json({ id: result.insertId, alumno_id, clase_id, monto, fecha_pago, mes_correspondiente, estado, observaciones });
    });
});

app.put('/api/pagos/:id', (req, res) => {
    const { id } = req.params;
    const { monto, fecha_pago, estado, observaciones } = req.body;
    const query = 'UPDATE pagos SET monto = ?, fecha_pago = ?, estado = ?, observaciones = ? WHERE id = ?';
    db.query(query, [monto, fecha_pago, estado, observaciones, id], (err, result) => {
        if (err) return handleDbError(res, err, 'Error al actualizar pago');
        res.json({ message: 'Pago actualizado exitosamente' });
    });
});

app.delete('/api/pagos/:id', (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM pagos WHERE id = ?';
    db.query(query, [id], (err, result) => {
        if (err) return handleDbError(res, err, 'Error al eliminar pago');
        res.json({ message: 'Pago eliminado exitosamente' });
    });
});

// REPORTES
app.get('/api/reportes/pagos-pendientes', (req, res) => {
    const query = `
        SELECT p.*, al.nombre as alumno_nombre, al.telefono, c.nombre as clase_nombre
        FROM pagos p
        JOIN alumnos al ON p.alumno_id = al.id
        JOIN clases c ON p.clase_id = c.id
        WHERE p.estado = 'Pendiente' OR p.estado = 'Atrasado'
        ORDER BY p.fecha_pago ASC
    `;
    db.query(query, (err, results) => {
        if (err) return handleDbError(res, err, 'Error al obtener pagos pendientes');
        res.json(results);
    });
});

app.get('/api/reportes/alumnos-por-clase/:claseId', (req, res) => {
    const { claseId } = req.params;
    const query = `
        SELECT al.*, a.fecha_inicio, a.estado
        FROM alumnos al
        JOIN asignaciones a ON al.id = a.alumno_id
        WHERE a.clase_id = ? AND a.estado = 'Activa'
        ORDER BY al.nombre
    `;
    db.query(query, [claseId], (err, results) => {
        if (err) return handleDbError(res, err, 'Error al obtener alumnos por clase');
        res.json(results);
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
