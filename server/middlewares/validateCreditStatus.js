import Wallet from '../models/Wallet.model.js';

/**
 * Middleware para validar que el usuario no tenga un crédito activo
 * antes de permitir crear una nueva solicitud de crédito
 */
export const validateNoActiveCredit = async (req, res, next) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ 
                message: 'Usuario no autenticado' 
            });
        }

        // Buscar la wallet del usuario
        const wallet = await Wallet.findOne({ usuario: req.user.id });

        // Si no tiene wallet o no tiene crédito activo, permitir continuar
        if (!wallet || wallet.credit_status !== 'ACTIVE') {
            return next();
        }

        // Si tiene crédito activo, rechazar la solicitud
        return res.status(400).json({
            message: 'Ya tienes una línea de crédito activa',
            code: 'CREDIT_ALREADY_ACTIVE',
            wallet: {
                credit_status: wallet.credit_status,
                saldoDisponible: wallet.saldoDisponible,
                limiteCredito: wallet.limiteCredito,
                saldoUtilizado: wallet.saldoUtilizado
            },
            hint: 'No puedes solicitar un nuevo crédito mientras tengas uno activo. Usa tu saldo disponible para tus compras.'
        });
    } catch (error) {
        console.error('Error en validación de crédito:', error);
        return res.status(500).json({ 
            message: 'Error al validar estado de crédito' 
        });
    }
};

