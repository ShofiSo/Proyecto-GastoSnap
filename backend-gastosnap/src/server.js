const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./config/database');

const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use((req, res, next) => {
  console.log('SOLICITUD RECIBIDA:', req.method, req.url);
  next();
});
const authRoutes = require('./routes/auth.routes');
const gastosRoutes = require('./routes/gastos.routes');

app.use('/api/auth', authRoutes);
app.use('/api/gastos', gastosRoutes);

app.get('/', (req, res) => {
    res.json({
        mensaje: 'API de GastoSnap funcionando correctamente'
    });
});

app.get('/api/test-db', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT NOW()');

        res.json({
            mensaje: 'Conexión exitosa con PostgreSQL',
            fecha: resultado.rows[0].now
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al conectar con PostgreSQL'
        });
    }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor GastoSnap ejecutándose en el puerto ${PORT}`);
    console.log('Disponible en http://192.168.0.3:3000');
});