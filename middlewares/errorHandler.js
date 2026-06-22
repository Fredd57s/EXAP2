
const { registrarLog } = require('../services/loggerService');

const manejadorErrores = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const mensaje = err.message || 'Error interno del servidor';

    registrarLog('ERROR', 'Excepcion del Sistema', mensaje, { 
        ruta: req.originalUrl, 
        metodo: req.method, 
        ip: req.ip 
    });

    res.status(statusCode).json({
        error: true,
        mensaje: mensaje,
        ruta: req.originalUrl
    });
};

module.exports = { manejadorErrores };