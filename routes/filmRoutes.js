const express = require('express');
const router = express.Router();
const { verificarTokenProxy } = require('../middlewares/authMiddleware');
const {
    listarPeliculas,
    buscarPelicula,
    crearPelicula,
    actualizarPelicula,
    eliminarPelicula,
    alquilarPelicula
} = require('../controllers/filmController');

router.use(verificarTokenProxy);

router.get('/', listarPeliculas);
router.get('/buscar', buscarPelicula);
router.post('/', crearPelicula);
router.put('/:id', actualizarPelicula);
router.delete('/:id', eliminarPelicula);
router.post('/alquilar', alquilarPelicula);

module.exports = router;