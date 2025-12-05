import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import Wallet from '../models/Wallet.model.js';
import Usuario from '../models/Usuario.model.js';

describe('UT-005: Wallet', () => {
    let authToken;
    let userId;
    let walletId;

    beforeAll(async () => {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/compratelo_test');
        }

        // Crear usuario de prueba
        const user = await Usuario.create({
            nombre: 'Usuario',
            apellido: 'Wallet',
            email: 'wallet@test.com',
            password: '$2b$10$YourHashedPasswordHere',
            rol: 'cliente',
            activo: true
        });
        userId = user._id;

        // Login
        const loginResponse = await request(app)
            .post('/api/usuarios/login')
            .send({
                email: 'wallet@test.com',
                password: 'password123'
            });

        authToken = loginResponse.body.token;
    });

    afterAll(async () => {
        await Wallet.deleteMany({ usuario: userId });
        await Usuario.deleteMany({ email: 'wallet@test.com' });
        await mongoose.connection.close();
    });

    test('Debe crear wallet para usuario', async () => {
        const response = await request(app)
            .post('/api/wallet')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                limiteCredito: 5000.00
            });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('_id');
        expect(response.body.limiteCredito).toBe(5000.00);
        expect(response.body.saldoDisponible).toBe(5000.00);
        expect(response.body.saldoUtilizado).toBe(0);

        walletId = response.body._id;
    });

    test('Debe obtener wallet del usuario', async () => {
        const response = await request(app)
            .get('/api/wallet/mi-wallet')
            .set('Authorization', `Bearer ${authToken}`);

        expect(response.status).toBe(200);
        expect(response.body.usuario.toString()).toBe(userId.toString());
    });

    test('Debe actualizar saldo utilizado', async () => {
        const response = await request(app)
            .put(`/api/wallet/${walletId}/utilizar`)
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                monto: 1000.00
            });

        expect(response.status).toBe(200);
        expect(response.body.saldoUtilizado).toBe(1000.00);
        expect(response.body.saldoDisponible).toBe(4000.00);
    });

    test('Debe validar límite de crédito', async () => {
        const response = await request(app)
            .put(`/api/wallet/${walletId}/utilizar`)
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                monto: 10000.00 // Más que el límite disponible
            });

        expect(response.status).toBe(400);
    });

    test('Debe calcular saldo disponible correctamente', async () => {
        const wallet = await Wallet.findById(walletId);

        const saldoCalculado = wallet.limiteCredito - wallet.saldoUtilizado;
        expect(wallet.saldoDisponible).toBe(saldoCalculado);
    });
});
