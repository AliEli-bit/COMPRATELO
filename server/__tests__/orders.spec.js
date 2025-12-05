import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import Orden from '../models/Orden.model.js';
import Usuario from '../models/Usuario.model.js';
import Producto from '../models/Producto.model.js';

describe('UT-004: Órdenes', () => {
    let authToken;
    let userId;
    let productoId;
    let ordenId;

    beforeAll(async () => {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/compratelo_test');
        }

        // Crear usuario de prueba
        const user = await Usuario.create({
            nombre: 'Cliente',
            apellido: 'Test',
            email: 'cliente@test.com',
            password: '$2b$10$YourHashedPasswordHere',
            rol: 'cliente',
            activo: true
        });
        userId = user._id;

        // Crear producto de prueba
        const producto = await Producto.create({
            nombre: 'Producto Orden Test',
            precio: 50.00,
            stock: 100,
            activo: true
        });
        productoId = producto._id;

        // Login
        const loginResponse = await request(app)
            .post('/api/usuarios/login')
            .send({
                email: 'cliente@test.com',
                password: 'password123'
            });

        authToken = loginResponse.body.token;
    });

    afterAll(async () => {
        await Orden.deleteMany({ usuario: userId });
        await Usuario.deleteMany({ email: 'cliente@test.com' });
        await Producto.deleteMany({ nombre: /Orden Test/ });
        await mongoose.connection.close();
    });

    test('Debe crear una nueva orden', async () => {
        const response = await request(app)
            .post('/api/ordenes')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                productos: [
                    {
                        producto: productoId,
                        cantidad: 2,
                        precio: 50.00
                    }
                ],
                total: 100.00,
                direccionEntrega: {
                    calle: 'Calle Test 123',
                    ciudad: 'Ciudad Test',
                    codigoPostal: '12345'
                }
            });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('_id');
        expect(response.body.total).toBe(100.00);
        expect(response.body.estado).toBe('pendiente');

        ordenId = response.body._id;
    });

    test('Debe obtener órdenes del usuario', async () => {
        const response = await request(app)
            .get('/api/ordenes/mis-ordenes')
            .set('Authorization', `Bearer ${authToken}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBeGreaterThan(0);
    });

    test('Debe obtener orden por ID', async () => {
        const response = await request(app)
            .get(`/api/ordenes/${ordenId}`)
            .set('Authorization', `Bearer ${authToken}`);

        expect(response.status).toBe(200);
        expect(response.body._id).toBe(ordenId);
    });

    test('Debe actualizar estado de orden', async () => {
        const response = await request(app)
            .put(`/api/ordenes/${ordenId}/estado`)
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                estado: 'procesando'
            });

        expect(response.status).toBe(200);
        expect(response.body.estado).toBe('procesando');
    });

    test('Debe calcular total correctamente', async () => {
        const orden = await Orden.findById(ordenId);

        let totalCalculado = 0;
        orden.productos.forEach(item => {
            totalCalculado += item.cantidad * item.precio;
        });

        expect(orden.total).toBe(totalCalculado);
    });

    test('Debe validar stock disponible', async () => {
        const producto = await Producto.findById(productoId);

        const response = await request(app)
            .post('/api/ordenes')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                productos: [
                    {
                        producto: productoId,
                        cantidad: producto.stock + 100, // Más que el stock disponible
                        precio: 50.00
                    }
                ],
                total: 5000.00
            });

        // Debería fallar por falta de stock
        expect(response.status).toBe(400);
    });
});
