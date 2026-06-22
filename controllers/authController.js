const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { registrarLog } = require('../services/loggerService');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const loginConGoogle = async (req, res) => {
    const { credential } = req.body;

    if (!credential) {
        return res.status(400).json({ error: 'Credencial de Google no proporcionada' });
    }

    try {
        const ticket = await client.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        
        const payload = ticket.getPayload();
        const userEmail = payload.email;
        const userName = payload.name;

        const token = jwt.sign(
            { email: userEmail, nombre: userName },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        registrarLog('INFO', 'Inicio de Sesion', 'Autenticacion con Google exitosa', { email: userEmail, token: token });

        res.status(200).json({
            mensaje: 'Inicio de sesion exitoso',
            token: token,
            usuario: { nombre: userName, email: userEmail }
        });

    } catch (error) {
        registrarLog('ERROR', 'Autenticacion Fallida', error.message);
        res.status(401).json({ error: 'Autenticacion fallida o token invalido' });
    }
};

const logout = async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(400).json({ error: 'Token no proporcionado' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.decode(token);
        if (!decoded) {
            return res.status(400).json({ error: 'Token malformado' });
        }

        const expirationDate = new Date(decoded.exp * 1000);

        const query = 'INSERT INTO token_blacklist (token, fecha_expiracion) VALUES (?, ?)';
        await pool.execute(query, [token, expirationDate]);

        registrarLog('INFO', 'Cierre de Sesion', 'Token invalidado exitosamente', { usuario: decoded.email, token: token });

        res.status(200).json({ mensaje: 'Sesion cerrada exitosamente, token invalidado' });
    } catch (error) {
        registrarLog('ERROR', 'Error al cerrar sesion', error.message);
        res.status(500).json({ error: 'Error interno del servidor al cerrar sesion' });
    }
};

const simularLogin = async (req, res) => {
    try {
        const userEmail = "usuario.prueba@gmail.com";
        const userName = "Freddy Jimenez";

        const token = jwt.sign(
            { email: userEmail, nombre: userName },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        registrarLog('INFO', 'Inicio de Sesion Simulado', 'Generacion de token de prueba', { email: userEmail, token: token });

        res.status(200).json({
            mensaje: 'Simulacion de inicio de sesion exitosa',
            token: token,
            usuario: { nombre: userName, email: userEmail }
        });
    } catch (error) {
        registrarLog('ERROR', 'Fallo simulacion login', error.message);
        res.status(500).json({ error: 'Error al simular el login' });
    }
};

module.exports = { loginConGoogle, logout, simularLogin };