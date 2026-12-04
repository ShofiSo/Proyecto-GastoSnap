
const pool = require('../config/database');

const categoriasPermitidas = [
    'Alimentación',
    'Transporte',
    'Servicios',
    'Entretenimiento',
    'Otros'
];

// CREAR GASTO
const crearGasto = async (req, res) => {
    try {
        const { descripcion, monto, categoria, fecha, nota, foto_url } = req.body;
        const id_usuario = req.usuario.id_usuario;

        if (!descripcion || !monto || !categoria || !fecha) {
            return res.status(400).json({
                mensaje: 'Descripción, monto, categoría y fecha son obligatorios'
            });
        }

        const cantidad = Number(monto);

        if (!Number.isFinite(cantidad) || cantidad <= 0 ||
            !/^\d+(\.\d{1,2})?$/.test(String(monto))) {
            return res.status(400).json({
                mensaje: 'El monto debe ser positivo y tener máximo dos decimales'
            });
        }

        if (descripcion.trim().length < 3 || descripcion.trim().length > 50) {
            return res.status(400).json({
                mensaje: 'La descripción debe tener entre 3 y 50 caracteres'
            });
        }

        if (!categoriasPermitidas.includes(categoria)) {
            return res.status(400).json({
                mensaje: 'La categoría no es válida'
            });
        }

        const fechaGasto = new Date(`${fecha}T00:00:00`);
        const hoy = new Date();
        hoy.setHours(23, 59, 59, 999);

        if (Number.isNaN(fechaGasto.getTime()) || fechaGasto > hoy) {
            return res.status(400).json({
                mensaje: 'La fecha no es válida o es futura'
            });
        }

        if (nota && nota.length > 150) {
            return res.status(400).json({
                mensaje: 'La nota no puede superar 150 caracteres'
            });
        }

        if (categoria === 'Otros' && (!nota || !nota.trim())) {
            return res.status(400).json({
                mensaje: 'La nota es obligatoria para la categoría Otros'
            });
        }

        if (cantidad >= 100 && !foto_url) {
            return res.status(400).json({
                mensaje: 'Debes adjuntar un recibo para gastos de Q100 o más'
            });
        }

        const resultado = await pool.query(
            `INSERT INTO gastos
            (id_usuario, descripcion, monto, categoria, fecha, nota, foto_url)
            VALUES ($1, $2, $3, $4, $5, $6, $7)
            RETURNING *`,
            [
                id_usuario,
                descripcion.trim(),
                cantidad,
                categoria,
                fecha,
                nota ? nota.trim() : null,
                foto_url || null
            ]
        );

        return res.status(201).json({
            mensaje: 'Gasto guardado correctamente',
            gasto: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al crear gasto:', error);
        return res.status(500).json({
            mensaje: 'Error al guardar el gasto'
        });
    }
};

// CONSULTAR GASTOS DEL USUARIO
const obtenerGastos = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        const resultado = await pool.query(
            `SELECT * FROM gastos
             WHERE id_usuario = $1
             ORDER BY fecha DESC, id_gasto DESC`,
            [id_usuario]
        );

        return res.json({
            gastos: resultado.rows
        });

    } catch (error) {
        console.error('Error al consultar gastos:', error);
        return res.status(500).json({
            mensaje: 'Error al consultar los gastos'
        });
    }
};

// ELIMINAR GASTO
const eliminarGasto = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;
        const id_gasto = Number(req.params.id);

        if (!Number.isInteger(id_gasto) || id_gasto <= 0) {
            return res.status(400).json({
                mensaje: 'Identificador de gasto no válido'
            });
        }

        const resultado = await pool.query(
            `DELETE FROM gastos
             WHERE id_gasto = $1 AND id_usuario = $2
             RETURNING id_gasto`,
            [id_gasto, id_usuario]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensaje: 'Gasto no encontrado'
            });
        }

        return res.json({
            mensaje: 'Gasto eliminado correctamente'
        });

    } catch (error) {
        console.error('Error al eliminar gasto:', error);
        return res.status(500).json({
            mensaje: 'Error al eliminar el gasto'
        });
    }
};

module.exports = {
    crearGasto,
    obtenerGastos,
    eliminarGasto
};
