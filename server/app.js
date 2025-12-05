import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
// import fundacionRoutes from './routes/fundacion.routes.js'; // Comentado - ya no se usa fundaciones
import proveedorRoutes from './routes/proveedor.routes.js';
import usuarioRoutes from './routes/usuario.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
import productoRoutes from './routes/producto.routes.js';
import carritoRoutes from './routes/carrito.routes.js';
import ordenRoutes from './routes/orden.routes.js';
import solicitudRoutes from './routes/solicitud.routes.js';
import walletRoutes from './routes/wallet.routes.js';
import planPagoRoutes from './routes/planPago.routes.js';
import stripeRoutes from './routes/stripe.routes.js';
import tesoreriaRoutes from './routes/tesoreria.routes.js';
import categoriaRoutes from './routes/categoria.routes.js';
import configRoutes from './routes/config.routes.js';
import chatRoutes from './routes/chat.routes.js';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Webhook de Stripe debe ir antes que body parser
app.use('/api/carrito/webhook-stripe', express.raw({ type: 'application/json' }));

// Middlewares
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:5174'
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-session-id']
}));

// Logging middleware
app.use(morgan('dev'));

// Body parser
app.use(express.json());

// Rutas
// app.use('/api/fundaciones', fundacionRoutes); // Comentado - ya no se usa fundaciones
app.use('/api/proveedores', proveedorRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/productos', productoRoutes);
app.use('/api/carrito', carritoRoutes);
app.use('/api/ordenes', ordenRoutes);
app.use('/api/solicitudes', solicitudRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/planes-pago', planPagoRoutes);
app.use('/api/stripe', stripeRoutes);
app.use('/api/tesoreria', tesoreriaRoutes);
app.use('/api/categorias', categoriaRoutes);
app.use('/api/config', configRoutes);
app.use('/api/chat', chatRoutes);


// Manejo de errores global
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

export default app;