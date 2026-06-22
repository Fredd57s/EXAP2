const pool = require('../config/db');
const { registrarLog } = require('../services/loggerService');

const listarPeliculas = async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT film_id, title, description, release_year, rental_rate FROM film LIMIT 10');
        registrarLog('INFO', 'CRUD - Listar', 'Consulta de listado de peliculas', { usuario: req.user.email });
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Error interno al obtener las peliculas' });
    }
};

const buscarPelicula = async (req, res) => {
    const { termino } = req.query;
    if (!termino) {
        return res.status(400).json({ error: 'Debe proporcionar un termino de busqueda' });
    }
    try {
        const [rows] = await pool.execute('SELECT film_id, title, description, release_year FROM film WHERE title LIKE ? LIMIT 10', [`%${termino}%`]);
        registrarLog('INFO', 'CRUD - Buscar', `Busqueda de pelicula por termino: ${termino}`);
        res.status(200).json(rows);
    } catch (error) {
        res.status(500).json({ error: 'Error interno al buscar la pelicula' });
    }
};

const crearPelicula = async (req, res) => {
    const { title, description, release_year, rental_rate } = req.body;
    if (!title) {
        return res.status(400).json({ error: 'El titulo es obligatorio' });
    }
    try {
        const query = 'INSERT INTO film (title, description, release_year, rental_rate, language_id) VALUES (?, ?, ?, ?, 1)';
        const [result] = await pool.execute(query, [title, description, release_year, rental_rate || 4.99]);
        registrarLog('INFO', 'CRUD - Crear', 'Nueva pelicula registrada', { titulo: title, film_id: result.insertId, usuario: req.user.email });
        res.status(201).json({ mensaje: 'Pelicula creada exitosamente', id: result.insertId });
    } catch (error) {
        res.status(500).json({ error: 'Error interno al crear la pelicula' });
    }
};

const actualizarPelicula = async (req, res) => {
    const { id } = req.params;
    const { title, description, release_year } = req.body;
    try {
        const query = 'UPDATE film SET title = ?, description = ?, release_year = ? WHERE film_id = ?';
        const [result] = await pool.execute(query, [title, description, release_year, id]);
        if (result.affectedRows === 0) {
            registrarLog('ADVERTENCIA', 'CRUD - Actualizar', 'Intento de actualizar pelicula inexistente', { film_id: id });
            return res.status(404).json({ error: 'Pelicula no encontrada' });
        }
        registrarLog('INFO', 'CRUD - Actualizar', 'Pelicula actualizada', { film_id: id });
        res.status(200).json({ mensaje: 'Pelicula actualizada exitosamente' });
    } catch (error) {
        res.status(500).json({ error: 'Error interno al actualizar la pelicula' });
    }
};

const eliminarPelicula = async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await pool.execute('DELETE FROM film WHERE film_id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Pelicula no encontrada' });
        }
        registrarLog('INFO', 'CRUD - Eliminar', 'Pelicula eliminada', { film_id: id, usuario: req.user.email });
        res.status(200).json({ mensaje: 'Pelicula eliminada exitosamente' });
    } catch (error) {
        registrarLog('ERROR', 'Error integridad referencial', error.message, { film_id: id });
        res.status(500).json({ error: 'No se puede eliminar la pelicula porque esta asociada a inventario o alquileres activos' });
    }
};

const alquilarPelicula = async (req, res) => {
    const { film_id, customer_id, store_id, staff_id } = req.body;
    if (!film_id || !customer_id || !store_id || !staff_id) {
        return res.status(400).json({ error: 'Faltan campos obligatorios para procesar el alquiler' });
    }
    try {
        const [filmExists] = await pool.execute('SELECT film_id FROM film WHERE film_id = ?', [film_id]);
        if (filmExists.length === 0) {
            return res.status(404).json({ error: 'La pelicula solicitada no existe' });
        }

        const inventarioQuery = `
            SELECT inventory_id FROM inventory 
            WHERE film_id = ? AND store_id = ? 
            AND inventory_id NOT IN (
                SELECT inventory_id FROM rental WHERE return_date IS NULL
            ) LIMIT 1
        `;
        const [inventory] = await pool.execute(inventarioQuery, [film_id, store_id]);

        if (inventory.length === 0) {
            registrarLog('ADVERTENCIA', 'Falta de Stock', 'Intento de alquiler rechazado por falta de copias', { film_id, store_id });
            return res.status(400).json({ error: 'No hay copias disponibles de esta pelicula en esta tienda' });
        }

        const inventoryId = inventory[0].inventory_id;
        const registrarAlquilerQuery = 'INSERT INTO rental (rental_date, inventory_id, customer_id, staff_id) VALUES (NOW(), ?, ?, ?)';
        const [rentalResult] = await pool.execute(registrarAlquilerQuery, [inventoryId, customer_id, staff_id]);

        registrarLog('INFO', 'Alquiler Exitoso', 'Pelicula alquilada correctamente', { rental_id: rentalResult.insertId, inventory_id: inventoryId, usuario: req.user.email });

        res.status(201).json({ mensaje: 'Alquiler procesado con exito', rental_id: rentalResult.insertId, inventory_id: inventoryId });
    } catch (error) {
        res.status(500).json({ error: 'Error interno al procesar el alquiler' });
    }
};

module.exports = { listarPeliculas, buscarPelicula, crearPelicula, actualizarPelicula, eliminarPelicula, alquilarPelicula };