import Tesoreria from '../models/Tesoreria.model.js';

// Obtener el estado de la tesorería (Singleton)
export const getTesoreria = async (req, res) => {
    try {
        let tesoreria = await Tesoreria.findOne({ nombre: 'Master Wallet' });

        if (!tesoreria) {
            // Inicializar si no existe
            tesoreria = new Tesoreria({
                nombre: 'Master Wallet',
                saldo: 10000,
                transacciones: [{
                    tipo: 'ingreso',
                    monto: 10000,
                    descripcion: 'Capital Semilla Inicial',
                    referencia: 'INIT',
                    entidadRelacionada: 'Sistema'
                }]
            });
            await tesoreria.save();
        }

        // Ordenar transacciones por fecha descendente
        const tesoreriaObj = tesoreria.toObject();
        tesoreriaObj.transacciones.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

        res.status(200).json({
            success: true,
            data: tesoreriaObj
        });

    } catch (error) {
        console.error('Error al obtener tesorería:', error);
        res.status(500).json({
            success: false,
            message: 'Error al obtener datos de tesorería'
        });
    }
};

// Función interna para registrar movimientos (no expuesta directamente como ruta pública)
export const registrarMovimientoTesoreria = async (tipo, monto, descripcion, referencia, entidadRelacionada) => {
    try {
        let tesoreria = await Tesoreria.findOne({ nombre: 'Master Wallet' });

        if (!tesoreria) {
            tesoreria = new Tesoreria();
            await tesoreria.save();
        }

        if (tipo === 'egreso' && tesoreria.saldo < monto) {
            throw new Error('Fondos insuficientes en Tesorería');
        }

        tesoreria.transacciones.push({
            tipo,
            monto,
            descripcion,
            referencia,
            entidadRelacionada,
            fecha: new Date()
        });

        if (tipo === 'ingreso') {
            tesoreria.saldo += monto;
        } else {
            tesoreria.saldo -= monto;
        }

        await tesoreria.save();
        return tesoreria;

    } catch (error) {
        console.error('Error registrando movimiento en tesorería:', error);
        throw error;
    }
};
