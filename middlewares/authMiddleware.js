const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { registrarLog } = require('../services/loggerService');

const verificarTokenProxy = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        registrarLog('ADVERTENCIA', 'Intento de Acceso sin Token', 'Intento de acceder a ruta protegida', { ruta: req.originalUrl, ip: req.ip });
        return res.status(401).json({ error: 'Acceso denegado, token no proporcionado' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const query = 'SELECT id FROM token_blacklist WHERE token = ?';
        const [rows] = await pool.execute(query, [token]);

        if (rows.length > 0) {
            registrarLog('ADVERTENCIA', 'Uso de Token Revocado', 'Se intento usar un token de la lista negra', { token: token, ip: req.ip });
            return res.status(401).json({ error: 'Token revocado, la sesion ya fue cerrada' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        
        next();
    } catch (error) {
        registrarLog('ERROR', 'Fallo de Verificacion de Token', error.message, { token: token, ip: req.ip });
        return res.status(401).json({ error: 'Token invalido o vencido' });
    }
};

module.exports = { verificarTokenProxy };