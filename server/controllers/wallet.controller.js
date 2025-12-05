import Wallet from '../models/Wallet.model.js';

export const obtenerMiWallet = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Usuario no autenticado' });
        }

        const wallet = await Wallet.findOne({ usuario: req.user.id });

        if (!wallet) {
            return res.status(404).json({ message: 'Wallet no encontrada' });
        }

        // Asegurar que credit_status esté presente (para wallets antiguas)
        if (!wallet.credit_status) {
            wallet.credit_status = wallet.limiteCredito > 0 ? 'ACTIVE' : 'NONE';
            await wallet.save();
        }

        res.json(wallet);
    } catch (error) {
        console.error('Error al obtener wallet:', error);
        res.status(500).json({ message: 'Error al obtener la wallet' });
    }
};

/**
 * Obtener wallet de tienda con balance y transacciones
 */
export const obtenerWalletTienda = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Usuario no autenticado' });
        }

        let wallet = await Wallet.findOne({ usuario: req.user.id });

        // Si no existe wallet, crear una nueva
        if (!wallet) {
            wallet = new Wallet({
                usuario: req.user.id,
                balanceTienda: 0,
                transacciones: []
            });
            await wallet.save();
        }

        // Ordenar transacciones por fecha descendente
        const walletObj = wallet.toObject();
        if (walletObj.transacciones && walletObj.transacciones.length > 0) {
            walletObj.transacciones.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
        }

        res.json({
            success: true,
            data: {
                balanceTienda: wallet.balanceTienda || 0,
                transacciones: walletObj.transacciones || [],
                totalTransacciones: walletObj.transacciones?.length || 0
            }
        });
    } catch (error) {
        console.error('Error al obtener wallet de tienda:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener la wallet de la tienda'
        });
    }
};

/**
 * Procesar un pago y restaurar el saldo disponible en el crédito rotativo
 * @param {Object} req - Request object con userId y monto
 * @param {Object} res - Response object
 */
export const processPayment = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Usuario no autenticado' });
        }

        const { monto } = req.body;

        // Validar que se proporcione un monto
        if (!monto || monto <= 0) {
            return res.status(400).json({
                message: 'El monto debe ser mayor a cero'
            });
        }

        // Buscar la wallet del usuario
        const wallet = await Wallet.findOne({ usuario: req.user.id });

        if (!wallet) {
            return res.status(404).json({
                message: 'Wallet no encontrada. Debes tener un crédito activo para realizar pagos.'
            });
        }

        // Validar que tenga crédito activo
        if (wallet.credit_status !== 'ACTIVE') {
            return res.status(400).json({
                message: 'No tienes un crédito activo para realizar pagos',
                credit_status: wallet.credit_status
            });
        }

        // Validar que el monto a pagar no exceda el saldo utilizado
        const saldoUtilizado = wallet.limiteCredito - wallet.saldoDisponible;
        if (monto > saldoUtilizado) {
            return res.status(400).json({
                message: `El monto a pagar (${monto}) excede el saldo utilizado (${saldoUtilizado})`,
                saldoUtilizado,
                montoPagado: monto
            });
        }

        // Restaurar el saldo disponible
        const nuevoSaldoDisponible = wallet.saldoDisponible + monto;

        // Asegurar que no exceda el límite de crédito
        wallet.saldoDisponible = Math.min(nuevoSaldoDisponible, wallet.limiteCredito);
        wallet.fechaActualizacion = new Date();

        // El saldoUtilizado se calculará automáticamente en el pre-save hook
        await wallet.save();

        res.json({
            message: 'Pago procesado exitosamente',
            wallet: {
                saldoDisponible: wallet.saldoDisponible,
                limiteCredito: wallet.limiteCredito,
                saldoUtilizado: wallet.saldoUtilizado,
                credit_status: wallet.credit_status
            },
            pago: {
                monto,
                saldoAnterior: wallet.saldoDisponible - monto,
                saldoNuevo: wallet.saldoDisponible
            }
        });
    } catch (error) {
        console.error('Error al procesar pago:', error);
        res.status(500).json({
            message: 'Error al procesar el pago',
            error: error.message
        });
    }
};
