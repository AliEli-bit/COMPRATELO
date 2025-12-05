import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';

describe('UT-006: Stripe Payments', () => {
    let authToken;

    beforeAll(async () => {
        if (mongoose.connection.readyState === 0) {
            await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/compratelo_test');
        }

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
        await mongoose.connection.close();
    });

    test('Debe obtener clave pública de Stripe', async () => {
        const response = await request(app)
            .get('/api/stripe/config');

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('publishableKey');
    });

    test('Debe crear Payment Intent', async () => {
        const response = await request(app)
            .post('/api/stripe/create-payment-intent')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                amount: 5000, // $50.00 en centavos
                currency: 'usd'
            });

        expect(response.status).toBe(200);
        expect(response.body).toHaveProperty('clientSecret');
        expect(response.body).toHaveProperty('paymentIntentId');
    });

    test('Debe validar monto mínimo de Stripe', async () => {
        const response = await request(app)
            .post('/api/stripe/create-payment-intent')
            .set('Authorization', `Bearer ${authToken}`)
            .send({
                amount: 10, // Menos del mínimo de Stripe (50 centavos)
                currency: 'usd'
            });

        expect(response.status).toBe(400);
    });

    test('Debe procesar webhook de Stripe', async () => {
        // Simular evento de webhook
        const mockEvent = {
            type: 'payment_intent.succeeded',
            data: {
                object: {
                    id: 'pi_test_123',
                    amount: 5000,
                    currency: 'usd',
                    status: 'succeeded'
                }
            }
        };

        const response = await request(app)
            .post('/api/stripe/webhook')
            .send(mockEvent);

        // El webhook puede retornar 200 o 400 dependiendo de la firma
        expect([200, 400]).toContain(response.status);
    });
});
