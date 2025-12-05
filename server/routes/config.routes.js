import express from 'express';

const router = express.Router();

// Endpoint para obtener la Stripe Publishable Key
router.get('/stripe-config', (req, res) => {
    try {
        res.json({
            publishableKey: process.env.STRIPE_PUBLISHABLE_KEY
        });
    } catch (error) {
        console.error('Error al obtener config de Stripe:', error);
        res.status(500).json({ message: 'Error al obtener configuración' });
    }
});

export default router;
