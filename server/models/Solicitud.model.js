import mongoose from 'mongoose';

const solicitudSchema = new mongoose.Schema({
    usuario: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    datosPersonales: {
        nombre: {
            type: String,
            required: true
        },
        carneIdentidad: {
            type: String,
            required: true
        },
        ubicacion: {
            latitud: {
                type: Number,
                required: true
            },
            longitud: {
                type: Number,
                required: true
            },
            direccionCompleta: String
        }
    },
    situacionLaboral: {
        tipo: {
            type: String,
            enum: ['Asalariado', 'Independiente', 'Otro'],
            required: true
        },
        empresa: {
            type: String,
            required: function () { return this.situacionLaboral.tipo === 'Asalariado'; }
        },
        descripcionActividad: {
            type: String,
            required: function () { return this.situacionLaboral.tipo === 'Independiente'; }
        },
        ingresoMensual: {
            type: String,
            required: true
        },
        antiguedad: {
            type: String,
            required: true
        }
    },
    estabilidadFinanciera: {
        tieneDeudas: {
            type: Boolean,
            required: true
        },
        montoDeuda: {
            type: String,
            required: function () { return this.estabilidadFinanciera.tieneDeudas; }
        },
        personasDependientes: {
            type: Number,
            required: true,
            min: 0
        }
    },
    montoSolicitado: {
        type: Number,
        required: true,
        min: 1
    },
    limiteCredito: {
        type: Number,
        default: 0
    },
    estado: {
        type: String,
        enum: ['PENDIENTE', 'APROBADO', 'RECHAZADO'],
        default: 'PENDIENTE'
    }
}, {
    timestamps: true
});

export default mongoose.model('Solicitud', solicitudSchema);
