import PlanPago from '../models/PlanPago.model.js';
import Orden from '../models/Orden.model.js';

// Obtener todos los planes de pago del usuario
export const obtenerPlanesPago = async (req, res) => {
    try {
        const planes = await PlanPago.find({ usuario: req.user._id })
            .populate('orden', 'numeroOrden total createdAt')
            .sort({ fechaCreacion: -1 });

        res.json(planes);
    } catch (error) {
        console.error('Error al obtener planes de pago:', error);
        res.status(500).json({ message: error.message });
    }
};

// Obtener un plan de pago específico
export const obtenerPlanPagoPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const plan = await PlanPago.findOne({
            _id: id,
            usuario: req.user._id
        }).populate('orden', 'numeroOrden total items createdAt direccionEnvio');

        if (!plan) {
            return res.status(404).json({ message: 'Plan de pago no encontrado' });
        }

        // Verificar cuotas vencidas
        plan.verificarCuotasVencidas();
        await plan.save();

        res.json(plan);
    } catch (error) {
        console.error('Error al obtener plan de pago:', error);
        res.status(500).json({ message: error.message });
    }
};

// Pagar una cuota
export const pagarCuota = async (req, res) => {
    try {
        const { id, numeroCuota } = req.params;
        const { metodoPago = 'manual' } = req.body;

        const plan = await PlanPago.findOne({
            _id: id,
            usuario: req.user._id
        });

        if (!plan) {
            return res.status(404).json({ message: 'Plan de pago no encontrado' });
        }

        // Pagar la cuota
        const cuotaPagada = plan.pagarCuota(parseInt(numeroCuota), metodoPago);
        await plan.save();

        res.json({
            message: 'Cuota pagada exitosamente',
            cuota: cuotaPagada,
            planEstado: plan.estado
        });
    } catch (error) {
        console.error('Error al pagar cuota:', error);
        res.status(400).json({ message: error.message });
    }
};
