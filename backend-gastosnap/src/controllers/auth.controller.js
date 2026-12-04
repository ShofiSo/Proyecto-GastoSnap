const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// REGISTRAR USUARIO
const registrarUsuario = async (req, res) => {
    try {
        const { nombre, correo, contrasena, carnet } = req.body;

        if (!nombre || !correo || !contrasena || !carnet) {
            return res.status(400).json({
                mensaje: 'Todos los campos son obligatorios'
            });
        }

        if (contrasena.length < 6) {
            return res.status(400).json({
                mensaje: 'La contraseña debe tener al menos 6 caracteres'
            });
        }

        const correoNormalizado = correo.trim().toLowerCase();

        const usuarioExistente = await pool.query(
            'SELECT id_usuario FROM usuarios WHERE correo = $1',
            [correoNormalizado]
        );

        if (usuarioExistente.rows.length > 0) {
            return res.status(409).json({
                mensaje: 'Este correo ya está registrado'
            });
        }

        const hash = await bcrypt.hash(contrasena, 10);

        const resultado = await pool.query(
            `INSERT INTO usuarios (nombre, correo, contrasena, carnet)
             VALUES ($1, $2, $3, $4)
             RETURNING id_usuario, nombre, correo, carnet`,
            [nombre.trim(), correoNormalizado, hash, carnet.trim()]
        );

        const usuario = resultado.rows[0];

        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario,
                nombre: usuario.nombre,
                carnet: usuario.carnet
            },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        return res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario,
            token
        });

    } catch (error) {
        console.error('Error al registrar usuario:', error);

        return res.status(500).json({
            mensaje: 'Error interno al registrar usuario'
        });
    }
};

// INICIAR SESIÓN
const iniciarSesion = async (req, res) => {
    try {
        const { correo, contrasena } = req.body;

        if (!correo || !contrasena) {
            return res.status(400).json({
                mensaje: 'El correo y la contraseña son obligatorios'
            });
        }

        const correoNormalizado = correo.trim().toLowerCase();

        const resultado = await pool.query(
            'SELECT * FROM usuarios WHERE correo = $1',
            [correoNormalizado]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        const usuario = resultado.rows[0];

        const contrasenaValida = await bcrypt.compare(
            contrasena,
            usuario.contrasena
        );

        if (!contrasenaValida) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario,
                nombre: usuario.nombre,
                carnet: usuario.carnet
            },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        return res.json({
            mensaje: 'Inicio de sesión exitoso',
            usuario: {
                id_usuario: usuario.id_usuario,
                nombre: usuario.nombre,
                correo: usuario.correo,
                carnet: usuario.carnet
            },
            token
        });

    } catch (error) {
        console.error('Error al iniciar sesión:', error);

        return res.status(500).json({
            mensaje: 'Error interno al iniciar sesión'
        });
    }
};

module.exports = {
    registrarUsuario,
    iniciarSesion
};