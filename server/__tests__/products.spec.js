import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import Producto from '../models/Producto.model.js';
import Categoria from '../models/Categoria.model.js';
import Proveedor from '../models/Proveedor.model.js';

describe('UT-003: Productos', () => {
    let authToken;
    let categoriaId;
    let proveedorId;
    let productoId;

    beforeAll(async () => {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/compratelo_test');
        }

        // Crear categoría de prueba
        const categoria = await Categoria.create({
            nombre: 'Electrónica Test',
            descripcion: 'Categoría de prueba'
        });
        categoriaId = categoria._id;

        // Crear proveedor de prueba
        const proveedor = await Proveedor.create({
            nombre: 'Proveedor Test',
            descripcion: 'Proveedor de prueba',
            activo: true
        });
        proveedorId = proveedor._id;

        // Login para obtener token
        const loginResponse = await request(app)
            .post('/api/usuarios/login')
            .send({
                email: 'admin@test.com',
                password: 'password123'
            });

        authToken = loginResponse.body.token;
    });

    afterAll(async () => {
        await Producto.deleteMany({ nombre: /Test/ });
        await Categoria.deleteMany({ nombre: /Test/ });
        await Proveedor.deleteMany({ nombre: /Test/ });
        await mongoose.connection.close();
    });

    test('Debe crear un nuevo producto', async () => {
        const response = await request(app)
            .post('/api/productos')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                nombre: 'Producto Test',
                descripcion: 'Descripción de prueba',
                precio: 99.99,
                stock: 10,
                categoria: categoriaId,
                proveedor: proveedorId,
                activo: true
            });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('_id');
        expect(response.body.nombre).toBe('Producto Test');
        expect(response.body.precio).toBe(99.99);

        productoId = response.body._id;
    });

    test('Debe obtener lista de productos', async () => {
        const response = await request(app)
            .get('/api/productos');

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
    });

    test('Debe obtener producto por ID', async () => {
        const response = await request(app)
            .get(`/api/productos/${productoId}`);

        expect(response.status).toBe(200);
        expect(response.body.nombre).toBe('Producto Test');
    });

    test('Debe filtrar productos por categoría', async () => {
        const response = await request(app)
            .get(`/api/productos?categoria=${categoriaId}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);

        if (response.body.length > 0) {
            expect(response.body[0].categoria.toString()).toBe(categoriaId.toString());
        }
    });

    test('Debe actualizar stock de producto', async () => {
        const response = await request(app)
            .put(`/api/productos/${productoId}`)
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                stock: 20
            });

        expect(response.status).toBe(200);
        expect(response.body.stock).toBe(20);
    });

    test('Debe validar precio positivo', async () => {
        const response = await request(app)
            .post('/api/productos')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                nombre: 'Producto Inválido',
                descripcion: 'Precio negativo',
                precio: -10,
                stock: 5,
                categoria: categoriaId,
                proveedor: proveedorId
            });

        expect(response.status).toBe(400);
    });
});
