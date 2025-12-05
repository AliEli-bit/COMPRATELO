import OpenAI from 'openai';
import dotenv from 'dotenv';
import { knowledgeBase } from '../data/knowledgeBase.js';
import Wallet from '../models/Wallet.model.js';
import PlanPago from '../models/PlanPago.model.js';

dotenv.config();

// Configuración de OpenAI
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export const chatWithAI = async (req, res) => {
    let message = '';
    let wallet = null;
    let planesActivos = [];

    try {
        // Debug
        const hasKey = !!process.env.OPENAI_API_KEY;
        console.log(`🤖 Chat OpenAI Request. Key: ${hasKey ? 'OK' : 'MISSING'}`);

        // Solo necesitamos el mensaje
        ({ message } = req.body);
        const user = req.user;

        if (!message) return res.status(400).json({ message: 'Mensaje requerido' });

        // 1. CONSULTA A LA BASE DE DATOS (RAG Dinámico)
        wallet = await Wallet.findOne({ usuario: user._id });

        planesActivos = await PlanPago.find({
            usuario: user._id,
            estado: { $ne: 'completado' }
        }).populate('orden', 'numeroOrden');

        if (!process.env.OPENAI_API_KEY) throw new Error('NO_API_KEY');

        // 2. PREPARAR EL CONTEXTO FINANCIERO
        let dbContext = `
    DATOS FINANCIEROS EN TIEMPO REAL DEL USUARIO:
    - Cliente: ${user.nombre} ${user.apellido || ''}
    - Saldo Disponible: $${wallet ? wallet.saldoDisponible.toFixed(2) : '0.00'}
    - Saldo Utilizado (Deuda Total): $${wallet ? wallet.saldoUtilizado.toFixed(2) : '0.00'}
    - Límite Total: $${wallet ? wallet.limiteCredito.toFixed(2) : '0.00'}
    `;

        if (planesActivos.length > 0) {
            dbContext += `\n    DETALLE DE DEUDAS ACTIVAS:`;
            planesActivos.forEach((plan, index) => {
                const cuotasPendientes = plan.cuotas.filter(c => c.estado !== 'pagada');
                const proximaCuota = cuotasPendientes[0];

                dbContext += `
            ${index + 1}. Orden #${plan.orden?.numeroOrden || 'N/A'}:
               - Deuda Restante en este plan: $${(plan.montoFinanciado - (plan.cuotas.filter(c => c.estado === 'pagada').reduce((acc, c) => acc + c.monto, 0))).toFixed(2)}
               - Próxima Cuota: #${proximaCuota?.numeroCuota || '?'} de $${proximaCuota?.monto.toFixed(2)} vence el ${new Date(proximaCuota?.fechaVencimiento).toLocaleDateString()}
            `;
            });
        } else {
            dbContext += `\n    - El usuario NO tiene deudas activas ni pagos pendientes.`;
        }

        // 3. CONSTRUIR PROMPT
        const systemPrompt = `Eres el asistente financiero experto de CrediLink.
    
    TU CONOCIMIENTO GENERAL (Políticas, Tasas, etc.):
    """
    ${knowledgeBase}
    """

    TU CONOCIMIENTO ESPECÍFICO DEL USUARIO (Base de Datos en vivo):
    """
    ${dbContext}
    """
    
    INSTRUCCIONES:
    1. Usa los datos de la BD para responder con precisión sobre saldos, fechas y montos.
    2. Si el usuario pregunta "¿cuánto debo?", suma sus deudas o dale el total de "Saldo Utilizado".
    3. Si pregunta "¿cuándo vence mi pago?", busca la fecha de la próxima cuota más cercana.
    4. Sé amable, profesional y conciso.
    `;

        // Llamada a OpenAI
        const completion = await openai.chat.completions.create({
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: message }
            ],
            model: "gpt-3.5-turbo", // Puedes cambiar a "gpt-4o" si tienes acceso
            temperature: 0.7,
            max_tokens: 300
        });

        const aiResponse = completion.choices[0].message.content;

        res.json({ response: aiResponse, sender: 'bot' });

    } catch (error) {
        console.error('Error en chat OpenAI:', error);

        // --- MODO HÍBRIDO / OFFLINE INTELIGENTE ---
        console.warn('⚠️ Usando Modo Híbrido (Reglas + BD) por error en API');

        let mockResponse = "¡Hola! Soy el asistente virtual de CrediLink. Actualmente estoy operando en modo de respaldo.";
        const msgLower = (message || '').toLowerCase();

        // 1. Preguntas sobre DEUDA / SALDO / CUÁNTO DEBO
        if (msgLower.includes('debo') || msgLower.includes('deuda') || msgLower.includes('saldo') || msgLower.includes('cuanto') || msgLower.includes('cuenta')) {
            if (wallet) {
                const deuda = wallet.saldoUtilizado;
                const disponible = wallet.saldoDisponible;

                mockResponse = `Tu estado actual es:\n• Saldo Disponible: $${disponible.toFixed(2)}\n• Deuda Total: $${deuda.toFixed(2)}`;

                if (planesActivos.length > 0) {
                    const proxima = planesActivos[0].cuotas.find(c => c.estado !== 'pagada');
                    if (proxima) {
                        mockResponse += `\n\n⚠️ Tienes un pago próximo de $${proxima.monto.toFixed(2)} que vence el ${new Date(proxima.fechaVencimiento).toLocaleDateString()}.`;
                    }
                } else {
                    mockResponse += `\n\n¡Felicidades! No tienes pagos pendientes.`;
                }
            } else {
                mockResponse = "No pude acceder a tu información financiera en este momento. Por favor revisa la pantalla de inicio.";
            }
        }
        // 2. Preguntas sobre PAGOS / CÓMO PAGAR
        else if (msgLower.includes('pagar') || msgLower.includes('pago') || msgLower.includes('transferencia')) {
            mockResponse = "Para realizar un pago:\n1. Ve a la sección 'Mi Billetera'.\n2. Selecciona el plan o cuota que deseas pagar.\n3. Presiona el botón 'Pagar'.\n\nAceptamos tarjetas de débito, crédito y transferencias QR.";
        }
        // 3. Preguntas sobre INTERESES / TASAS
        else if (msgLower.includes('interes') || msgLower.includes('tasa') || msgLower.includes('cobran')) {
            mockResponse = "Nuestra tasa de interés es del 5% mensual fijo sobre el saldo financiado. No cobramos comisiones ocultas.";
        }
        // 4. Preguntas sobre REQUISITOS / SOLICITUD
        else if (msgLower.includes('requisito') || msgLower.includes('pedir') || msgLower.includes('solicitar')) {
            mockResponse = "Para solicitar un nuevo crédito necesitas:\n- Tener tu carnet de identidad vigente.\n- No tener deudas vencidas con nosotros.\n- Tener capacidad de pago demostrable.";
        }
        // 5. Saludos y despedidas
        else if (msgLower.includes('hola') || msgLower.includes('buenos')) {
            mockResponse = `¡Hola ${req.user.nombre}! Soy el asistente de CrediLink. Puedo ayudarte con información sobre tus saldos, fechas de pago y requisitos. ¿Qué necesitas saber?`;
        }
        else if (msgLower.includes('gracias') || msgLower.includes('chau') || msgLower.includes('adios')) {
            mockResponse = "¡De nada! Estoy aquí para ayudarte 24/7. Que tengas un excelente día.";
        }
        // 6. Default
        else {
            mockResponse = "Entiendo. Para darte una respuesta precisa sobre eso, te sugiero contactar a nuestro soporte humano al WhatsApp +591 70000000, o intenta preguntarme sobre tu 'saldo', 'deuda' o 'cómo pagar'.";
        }

        return res.json({
            response: mockResponse,
            sender: 'bot',
            isMock: true
        });
    }
};
