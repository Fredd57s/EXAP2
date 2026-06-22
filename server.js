const express = require('express');
const cors = require('cors');
require('dotenv').config();
const pool = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const filmRoutes = require('./routes/filmRoutes');
const { manejadorErrores } = require('./middlewares/errorHandler');
const { registrarLog } = require('./services/loggerService');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
    registrarLog('INFO', 'Peticion Entrante', `Acceso a la ruta ${req.path}`, { metodo: req.method });
    next();
});

app.use('/api/auth', authRoutes);
app.use('/api/peliculas', filmRoutes);

app.get('/', (req, res) => {
    res.json({ mensaje: 'Servidor de Sakila corriendo correctamente' });
});
app.use(manejadorErrores);

app.listen(PORT, () => {
    registrarLog('INFO', 'Arranque del Servidor', `Servidor corriendo en el puerto ${PORT}`);
});