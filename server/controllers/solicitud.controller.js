import Solicitud from '../models/Solicitud.model.js';
import Wallet from '../models/Wallet.model.js';

export const crearSolicitud = async (req, res) => {
    try {
        const {
            datosPersonales,
            situacionLaboral,
            estabilidadFinanciera,
            montoSolicitado
        } = req.body;

        // Validar que el usuario esté autenticado (asumiendo que req.user existe gracias al middleware de auth)
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Usuario no autenticado' });
        }

        // Validar que no tenga crédito activo
        const wallet = await Wallet.findOne({ usuario: req.user.id });
        
        // Considerar crédito activo si:
        // 1. credit_status === 'ACTIVE'
        // 2. O si tiene limiteCredito > 0 (para wallets antiguas sin credit_status establecido)
        const hasActiveCredit = wallet && (
            wallet.credit_status === 'ACTIVE' || 
            (wallet.limiteCredito > 0 && wallet.saldoDisponible !== undefined)
        );
        
        if (hasActiveCredit) {
            // Actualizar credit_status si no está establecido pero tiene límite
            if (wallet.limiteCredito > 0 && wallet.credit_status !== 'ACTIVE') {
                wallet.credit_status = 'ACTIVE';
                await wallet.save();
            }
            
            return res.status(400).json({
                message: 'Ya tienes una línea de crédito activa',
                code: 'CREDIT_ALREADY_ACTIVE',
                wallet: {
                    credit_status: wallet.credit_status || 'ACTIVE',
                    saldoDisponible: wallet.saldoDisponible,
                    limiteCredito: wallet.limiteCredito,
                    saldoUtilizado: wallet.saldoUtilizado
                },
                hint: 'No puedes solicitar un nuevo crédito mientras tengas uno activo. Usa tu saldo disponible para tus compras.'
            });
        }

        const nuevaSolicitud = new Solicitud({
            usuario: req.user.id,
            datosPersonales,
            situacionLaboral,
            estabilidadFinanciera,
            montoSolicitado
        });

        await nuevaSolicitud.save();

        res.status(201).json({
            message: 'Solicitud creada exitosamente',
            solicitud: nuevaSolicitud
        });
    } catch (error) {
        console.error('Error al crear solicitud:', error);
        res.status(500).json({ message: 'Error al procesar la solicitud', error: error.message });
    }
};

export const obtenerSolicitudes = async (req, res) => {
    try {
        const solicitudes = await Solicitud.find()
            .populate('usuario', 'nombre email')
            .sort({ createdAt: -1 });
        res.json(solicitudes);
    } catch (error) {
        console.error('Error al obtener solicitudes:', error);
        res.status(500).json({ message: 'Error al obtener las solicitudes' });
    }
};

export const actualizarEstadoSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        const { estado, limiteCredito } = req.body;

        if (!['PENDIENTE', 'APROBADO', 'RECHAZADO'].includes(estado)) {
            return res.status(400).json({ message: 'Estado inválido' });
        }

        const updateData = { estado };
        if (estado === 'APROBADO' && limiteCredito) {
            updateData.limiteCredito = limiteCredito;
        }

        const solicitud = await Solicitud.findByIdAndUpdate(
            id,
            updateData,
            { new: true }
        );

        if (!solicitud) {
            return res.status(404).json({ message: 'Solicitud no encontrada' });
        }

        // Si la solicitud es aprobada, crear o actualizar la Wallet del usuario
        if (estado === 'APROBADO') {
            let wallet = await Wallet.findOne({ usuario: solicitud.usuario });

            if (wallet) {
                // Si ya existe una wallet, actualizar el límite y establecer como activa
                wallet.limiteCredito = solicitud.limiteCredito || wallet.limiteCredito;
                wallet.saldoDisponible = wallet.limiteCredito; // Restaurar saldo disponible al límite completo
                wallet.credit_status = 'ACTIVE';
                wallet.fechaActualizacion = new Date();
                await wallet.save();
            } else {
                // Crear nueva wallet con crédito activo
                wallet = new Wallet({
                    usuario: solicitud.usuario,
                    limiteCredito: solicitud.limiteCredito,
                    saldoDisponible: solicitud.limiteCredito, // Inicialmente todo disponible
                    credit_status: 'ACTIVE'
                });
                await wallet.save();
            }
        }

        res.json({
            message: 'Estado actualizado exitosamente',
            solicitud
        });
    } catch (error) {
        console.error('Error al actualizar estado:', error);
        res.status(500).json({ message: 'Error al actualizar el estado' });
    }
};

export const obtenerEstadoSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        const solicitud = await Solicitud.findById(id).select('estado limiteCredito');

        if (!solicitud) {
            return res.status(404).json({ message: 'Solicitud no encontrada' });
        }

        res.json(solicitud);
    } catch (error) {
        console.error('Error al obtener estado:', error);
        res.status(500).json({ message: 'Error al obtener estado' });
    }
};

export const obtenerMisSolicitudes = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Usuario no autenticado' });
        }

        const solicitudes = await Solicitud.find({ usuario: req.user.id }).sort({ createdAt: -1 });
        res.json(solicitudes);
    } catch (error) {
        console.error('Error al obtener mis solicitudes:', error);
        res.status(500).json({ message: 'Error al obtener las solicitudes' });
    }
};
