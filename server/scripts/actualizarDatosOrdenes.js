import mongoose from 'mongoose';
import Orden from '../models/Orden.model.js';
import Usuario from '../models/Usuario.model.js';
import dotenv from 'dotenv';

// Cargar variables de entorno
dotenv.config();

// Conectar a MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/credilink';

async function actualizarOrdenesConDatosReales() {
    try {
        await mongoose.connect(MONGO_URI);
        console.log('✅ Conectado a MongoDB');

        // Obtener todas las órdenes
        const ordenes = await Orden.find({});
        console.log(`📦 Encontradas ${ordenes.length} órdenes`);

        let actualizadas = 0;
        let errores = 0;

        for (const orden of ordenes) {
            try {
                // Si la orden tiene usuario asociado
                if (orden.usuario) {
                    const usuario = await Usuario.findById(orden.usuario);

                    if (usuario) {
                        // Actualizar datosContacto con información real del usuario
                        orden.datosContacto = {
                            nombre: usuario.nombre || orden.datosContacto?.nombre || 'Cliente',
                            email: usuario.email || orden.datosContacto?.email || 'cliente@ejemplo.com',
                            telefono: usuario.telefono || orden.datosContacto?.telefono || '0000000000'
                        };

                        // Guardar sin validación para evitar problemas con datos antiguos
                        await orden.save({ validateBeforeSave: false });
                        actualizadas++;
                        console.log(`✅ Orden ${orden.numeroOrden} actualizada con datos de ${usuario.nombre}`);
                    }
                }
            } catch (error) {
                errores++;
                console.log(`⚠️  Error en orden ${orden.numeroOrden}: ${error.message}`);
            }
        }

        console.log(`\n🎉 Proceso completado:`);
        console.log(`   ✅ ${actualizadas} órdenes actualizadas`);
        console.log(`   ⚠️  ${errores} órdenes con errores`);
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

actualizarOrdenesConDatosReales();
