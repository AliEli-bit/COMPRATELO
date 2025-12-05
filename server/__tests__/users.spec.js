import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import Usuario from '../models/Usuario.model.js';

describe('UT-002: Usuarios', () => {
    let authToken;
    let adminToken;
    let createdUserId;

    beforeAll(async () => {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/compratelo_test');
        }

        // Crear usuario admin para pruebas
        await Usuario.deleteMany({ email: { $in: ['admin@test.com', 'newuser@test.com'] } });

        const adminUser = await Usuario.create({
            nombre: 'Admin',
            apellido: 'Test',
            email: 'admin@test.com',
            password: '$2b$10$YourHashedPasswordHere',
            rol: 'admin',
            activo: true
        });

        // Obtener token de admin
        const loginResponse = await request(app)
            .post('/api/usuarios/login')
            .send({
                email: 'admin@test.com',
                password: 'password123'
            });

        adminToken = loginResponse.body.token;
    });

    afterAll(async () => {
        await Usuario.deleteMany({ email: { $in: ['admin@test.com', 'newuser@test.com'] } });
        await mongoose.connection.close();
    });

    test('Debe crear un nuevo usuario', async () => {
        const response = await request(app)
            .post('/api/usuarios/registro')
            .send({
                nombre: 'Nuevo',
                apellido: 'Usuario',
                email: 'newuser@test.com',
                password: 'password123',
                rol: 'cliente'
            });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('usuario');
        expect(response.body.usuario.email).toBe('newuser@test.com');

        createdUserId = response.body.usuario._id;
    });

    test('Debe obtener lista de usuarios (admin)', async () => {
        const response = await request(app)
            .get('/api/usuarios')
            .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBeGreaterThan(0);
    });

    test('Debe obtener usuario por ID', async () => {
        const response = await request(app)
            .get(`/api/usuarios/${createdUserId}`)
            .set('Authorization', `Bearer ${adminToken}`);

        expect(response.status).toBe(200);
        expect(response.body.email).toBe('newuser@test.com');
    });

    test('Debe validar roles correctamente', async () => {
        const usuarios = await Usuario.find({});

        const adminUsers = usuarios.filter(u => u.rol === 'admin');
        const clienteUsers = usuarios.filter(u => u.rol === 'cliente');

        expect(adminUsers.length).toBeGreaterThan(0);
        expect(clienteUsers.length).toBeGreaterThan(0);
    });

    test('Debe actualizar perfil de usuario', async () => {
        const response = await request(app)
            .put(`/api/usuarios/${createdUserId}`)
            .set('Authorization', `Bearer ${adminToken}`)
            .send({
                nombre: 'Usuario Actualizado'
            });

        expect(response.status).toBe(200);
        expect(response.body.nombre).toBe('Usuario Actualizado');
    });
});
