import stripe from '../config/stripe.js';
import PlanPago from '../models/PlanPago.model.js';
import Wallet from '../models/Wallet.model.js';

// Crear un PaymentIntent para una cuota
export const crearPaymentIntent = async (req, res) => {
    try {
        const { planId, numeroCuota } = req.body;

        // Buscar el plan de pago
        const plan = await PlanPago.findOne({
            _id: planId,
            usuario: req.user._id
        });

        if (!plan) {
            return res.status(404).json({ message: 'Plan de pago no encontrado' });
        }

        // Buscar la cuota
        const cuota = plan.cuotas.find(c => c.numeroCuota === parseInt(numeroCuota));

        if (!cuota) {
            return res.status(404).json({ message: 'Cuota no encontrada' });
        }

        if (cuota.estado === 'pagada') {
            return res.status(400).json({ message: 'La cuota ya está pagada' });
        }

        // Crear el PaymentIntent con Stripe
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(cuota.monto * 100), // Stripe usa centavos
            currency: 'usd',
            metadata: {
                planId: plan._id.toString(),
                numeroCuota: cuota.numeroCuota.toString(),
                usuarioId: req.user._id.toString()
            },
            description: `Pago cuota ${cuota.numeroCuota} - Plan ${plan._id}`
        });

        res.json({
            clientSecret: paymentIntent.client_secret,
            paymentIntentId: paymentIntent.id
        });
    } catch (error) {
        console.error('Error al crear PaymentIntent:', error);
        res.status(500).json({ message: error.message });
    }
};

// Confirmar el pago y actualizar el sistema
export const confirmarPago = async (req, res) => {
    try {
        const { paymentIntentId, planId, numeroCuota } = req.body;

        // Verificar el PaymentIntent con Stripe
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        if (paymentIntent.status !== 'succeeded') {
            return res.status(400).json({
                message: 'El pago no se completó exitosamente',
                status: paymentIntent.status
            });
        }

        // Buscar el plan de pago
        const plan = await PlanPago.findOne({
            _id: planId,
            usuario: req.user._id
        });

        if (!plan) {
            return res.status(404).json({ message: 'Plan de pago no encontrado' });
        }

        // Buscar la cuota
        const cuota = plan.cuotas.find(c => c.numeroCuota === parseInt(numeroCuota));

        if (!cuota) {
            return res.status(404).json({ message: 'Cuota no encontrada' });
        }

        if (cuota.estado === 'pagada') {
            return res.status(400).json({ message: 'La cuota ya está pagada' });
        }

        // Marcar la cuota como pagada
        cuota.estado = 'pagada';
        cuota.fechaPago = new Date();
        cuota.metodoPago = 'stripe';

        // Verificar si todas las cuotas están pagadas
        const todasPagadas = plan.cuotas.every(c => c.estado === 'pagada');
        if (todasPagadas) {
            plan.estado = 'completado';
        }

        await plan.save();

        // Actualizar el wallet
        const wallet = await Wallet.findOne({ usuario: req.user._id });

        if (wallet) {
            // El saldo disponible aumenta (se libera cupo)
            wallet.saldoDisponible += cuota.monto;

            // El saldoUtilizado se calcula automáticamente en el pre-save middleware
            // pero lo podemos actualizar explícitamente aquí también
            wallet.saldoUtilizado = wallet.limiteCredito - wallet.saldoDisponible;

            await wallet.save();
        }

        res.json({
            message: 'Pago procesado exitosamente',
            cuota: {
                numeroCuota: cuota.numeroCuota,
                monto: cuota.monto,
                estado: cuota.estado,
                fechaPago: cuota.fechaPago
            },
            planEstado: plan.estado,
            wallet: wallet ? {
                saldoDisponible: wallet.saldoDisponible,
                saldoUtilizado: wallet.saldoUtilizado,
                limiteCredito: wallet.limiteCredito
            } : null
        });
    } catch (error) {
        console.error('Error al confirmar pago:', error);
        res.status(500).json({ message: error.message });
    }
};
