import mongoose from 'mongoose';

const ordenItemSchema = new mongoose.Schema({
  producto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Producto',
    required: true
  },
  // Agregar referencia al proveedor para consultas más eficientes
  proveedor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  nombre: String,
  cantidad: {
    type: Number,
    required: true,
    min: 1
  },
  precioUnitario: {
    type: Number,
    required: true,
    min: 0
  },
  subtotal: {
    type: Number,
    required: true,
    min: 0
  }
});

const ordenSchema = new mongoose.Schema({
  numeroOrden: {
    type: String,
    required: true,
    unique: true
  },
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  },
  items: [ordenItemSchema],
  subtotal: {
    type: Number,
    required: true,
    min: 0
  },
  impuestos: {
    type: Number,
    default: 0
  },
  envio: {
    type: Number,
    default: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  },
  // Campos de monetización - Comisión de CrediLink a las tiendas
  commission_rate: {
    type: Number,
    default: 0.05, // 5% por defecto
    min: 0,
    max: 1
  },
  platform_fee: {
    type: Number,
    default: 0,
    min: 0,
    comment: 'Comisión de CrediLink (ganancia de la plataforma)'
  },
  store_payout: {
    type: Number,
    default: 0,
    min: 0,
    comment: 'Pago neto que recibe la tienda (total - platform_fee)'
  },
  // Campos de financiamiento
  financiamiento: {
    activo: {
      type: Boolean,
      default: false,
      comment: 'Indica si la orden utiliza financiamiento de CrediLink'
    },
    tasa_pago_inicial: {
      type: Number,
      default: 0.30, // 30% por defecto
      min: 0,
      max: 1,
      comment: 'Porcentaje del total que paga el usuario inicialmente'
    },
    pago_inicial: {
      type: Number,
      default: 0,
      min: 0,
      comment: 'Monto que paga el usuario inicialmente (30%)'
    },
    pago_inicial_pagado: {
      type: Boolean,
      default: false,
      comment: 'Indica si el pago inicial del 30% ya fue procesado'
    },
    monto_financiado: {
      type: Number,
      default: 0,
      min: 0,
      comment: 'Monto financiado por CrediLink (70%) que se descuenta de la wallet'
    },
    monto_financiado_descontado: {
      type: Boolean,
      default: false,
      comment: 'Indica si el 70% ya fue descontado de la wallet del usuario'
    }
  },
  direccionEnvio: {
    calle: String,
    ciudad: String,
    estado: String,
    codigoPostal: String,
    pais: { type: String, default: 'MX' },
    coordenadas: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point'
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: function (v) {
            return v.length === 2 &&
              v[0] >= -90 && v[0] <= 90 &&
              v[1] >= -180 && v[1] <= 180;
          },
          message: 'Las coordenadas deben ser [latitud, longitud] válidas'
        }
      }
    }
  },
  datosContacto: {
    nombre: String,
    telefono: String,
    email: String
  },
  estadoPago: {
    type: String,
    enum: ['pendiente', 'procesando', 'completado', 'fallido', 'reembolsado'],
    default: 'pendiente'
  },
  estadoEnvio: {
    type: String,
    enum: ['pendiente', 'procesando', 'enviado', 'entregado', 'cancelado'],
    default: 'pendiente'
  },
  metodoPago: {
    type: String,
    enum: ['stripe', 'efectivo', 'transferencia'],
    default: 'stripe'
  },
  stripePaymentIntentId: String,
  stripeChargeId: String,
  stripePagoDetalles: {
    marca: String,
    ultimos4: String,
    tipo: String
  },
  fechaPago: Date,
  notas: String
}, {
  timestamps: true
});

// Generar número de orden único
ordenSchema.pre('save', async function (next) {
  if (!this.numeroOrden) {
    const count = await mongoose.model('Orden').countDocuments();
    this.numeroOrden = `ORD-${Date.now()}-${count + 1}`;
  }
  next();
});

// Índices para mejorar el rendimiento
ordenSchema.index({ usuario: 1 });
// numeroOrden index created automatically by unique: true
ordenSchema.index({ estadoPago: 1 });
ordenSchema.index({ estadoEnvio: 1 });
ordenSchema.index({ createdAt: -1 });
// Nuevo índice para consultas por proveedor
ordenSchema.index({ 'items.proveedor': 1 });

const Orden = mongoose.models.Orden || mongoose.model('Orden', ordenSchema);

export default Orden;