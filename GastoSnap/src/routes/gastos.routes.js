
const express = require('express');
const router = express.Router();

const verificarToken = require('../middleware/auth.middleware');

const {
    crearGasto,
    obtenerGastos,
    eliminarGasto
} = require('../controllers/gastos.controller');

router.post('/', verificarToken, crearGasto);
router.get('/', verificarToken, obtenerGastos);
router.delete('/:id', verificarToken, eliminarGasto);

module.exports = router;
