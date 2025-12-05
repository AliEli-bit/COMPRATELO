// Script para corregir proveedores inválidos en órdenes
// Ejecutar con: node fixProveedores.js

import mongoose from 'mongoose';
import Orden from './models/Orden.model.js';
import Usuario from './models/Usuario.model.js';
import dotenv from 'dotenv';

dotenv.config();

const fixProveedores = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Conectado a MongoDB');

        // Obtener todos los proveedores válidos
        const proveedoresValidos = await Usuario.find({ rol: 'proveedor' });
        console.log('\n📋 Proveedores válidos:');
        proveedoresValidos.forEach(p => {
            console.log(`  - ${p.nombre} (${p._id})`);
        });

        // Si solo hay un proveedor, usarlo como predeterminado
        const proveedorPredeterminado = proveedoresValidos[0];

        // Obtener todas las órdenes
        const ordenes = await Orden.find();
        console.log(`\n🔍 Revisando ${ordenes.length} órdenes...`);

        let ordenesActualizadas = 0;

        for (const orden of ordenes) {
            let necesitaActualizacion = false;

            for (let i = 0; i < orden.items.length; i++) {
                const item = orden.items[i];
                const proveedorId = item.proveedor?.toString();

                // Verificar si el proveedor existe
                const proveedorExiste = proveedoresValidos.some(p => p._id.toString() === proveedorId);

                if (!proveedorExiste) {
                    console.log(`\n⚠️  Orden ${orden.numeroOrden} - Item ${i + 1}:`);
                    console.log(`   Proveedor inválido: ${proveedorId}`);
                    console.log(`   Actualizando a: ${proveedorPredeterminado.nombre} (${proveedorPredeterminado._id})`);

                    orden.items[i].proveedor = proveedorPredeterminado._id;
                    necesitaActualizacion = true;
                }
            }

            if (necesitaActualizacion) {
                await orden.save();
                ordenesActualizadas++;
            }
        }

        console.log(`\n✅ Proceso completado:`);
        console.log(`   - Órdenes revisadas: ${ordenes.length}`);
        console.log(`   - Órdenes actualizadas: ${ordenesActualizadas}`);

        await mongoose.disconnect();
        console.log('\n👋 Desconectado de MongoDB');
        process.exit(0);

    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
};

fixProveedores();
