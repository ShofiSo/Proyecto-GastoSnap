
const pool = require('../config/database');

const categorias = [
    'Alimentación',
    'Transporte',
    'Servicios',
    'Entretenimiento',
    'Otros'
];

const crearGasto = async (req, res) => {
    try {
        const { descripcion, monto, categoria, fecha, nota, foto_url } = req.body;
        const id_usuario = req.usuario.id_usuario;

        if (!descripcion || monto === undefined || !categoria || !fecha) {
            return res.status(400).json({
                mensaje: 'Completa los campos obligatorios'
            });
        }

        const cantidad = Number(monto);

        if (!Number.isFinite(cantidad) || cantidad <= 0 ||
            !/^\d+(\.\d{1,2})?$/.test(String(monto))) {
            return res.status(400).json({
                mensaje: 'Monto no válido'
            });
        }

        if (descripcion.trim().length < 3 ||
            descripcion.trim().length > 50) {
            return res.status(400).json({
                mensaje: 'La descripción debe tener entre 3 y 50 caracteres'
            });
        }

        if (!categorias.includes(categoria)) {
            return res.status(400).json({
                mensaje: 'Categoría no válida'
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha) ||
            Number.isNaN(Date.parse(fecha)) ||
            new Date(fecha + 'T00:00:00') > new Date(new Date().toDateString())) {
            return res.status(400).json({
                mensaje: 'La fecha no es válida o es futura'
            });
        }

        if (nota && nota.length > 150) {
            return res.status(400).json({
                mensaje: 'La nota supera los 150 caracteres'
            });
        }

        if (categoria === 'Otros' && (!nota || !nota.trim())) {
            return res.status(400).json({
                mensaje: 'La nota es obligatoria para Otros'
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

        res.status(201).json({
            mensaje: 'Gasto guardado correctamente',
            gasto: resultado.rows[0]
        });

    } catch (error) {
        console.error('Error al crear gasto:', error);
        res.status(500).json({
            mensaje: 'Error al guardar el gasto'
        });
    }
};

const obtenerGastos = async (req, res) => {
    try {
        const resultado = await pool.query(
            `SELECT * FROM gastos
             WHERE id_usuario = $1
             ORDER BY fecha DESC, id_gasto DESC`,
            [req.usuario.id_usuario]
        );

        res.json({ gastos: resultado.rows });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al consultar los gastos'
        });
    }
};

const eliminarGasto = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: 'Identificador no válido'
            });
        }

        const resultado = await pool.query(
            `DELETE FROM gastos
             WHERE id_gasto = $1 AND id_usuario = $2
             RETURNING id_gasto`,
            [id, req.usuario.id_usuario]
        );

        if (resultado.rowCount === 0) {
            return res.status(404).json({
                mensaje: 'Gasto no encontrado'
            });
        }

        res.json({
            mensaje: 'Gasto eliminado correctamente'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al eliminar el gasto'
        });
    }
};

module.exports = {
    crearGasto,
    obtenerGastos,
    eliminarGasto
};
