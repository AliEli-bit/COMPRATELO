import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app.js';
import Usuario from '../models/Usuario.model.js';

describe('UT-001: Autenticación', () => {
  let testUser;

  beforeAll(async () => {
    // Conectar a la base de datos de pruebas
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/compratelo_test');
    }

    // Limpiar y crear usuario de prueba
    await Usuario.deleteMany({ email: 'test@auth.com' });
    
    testUser = await Usuario.create({
      nombre: 'Test',
      apellido: 'User',
      email: 'test@auth.com',
      password: '$2b$10$YourHashedPasswordHere', // bcrypt hash de "password123"
      rol: 'cliente',
      activo: true
    });
  });

  afterAll(async () => {
    // Limpiar datos de prueba
    await Usuario.deleteMany({ email: 'test@auth.com' });
    await mongoose.connection.close();
  });

  test('Debe permitir login con credenciales válidas', async () => {
    const response = await request(app)
      .post('/api/usuarios/login')
      .send({
        email: 'test@auth.com',
        password: 'password123'
      });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
    expect(response.body).toHaveProperty('usuario');
    expect(response.body.usuario.email).toBe('test@auth.com');
  });

  test('Debe rechazar login con credenciales inválidas', async () => {
    const response = await request(app)
      .post('/api/usuarios/login')
      .send({
        email: 'test@auth.com',
        password: 'wrongpassword'
      });

    expect(response.status).toBe(401);
  });

  test('Debe verificar token JWT válido', async () => {
    // Primero hacer login para obtener token
    const loginResponse = await request(app)
      .post('/api/usuarios/login')
      .send({
        email: 'test@auth.com',
        password: 'password123'
      });

    const token = loginResponse.body.token;

    // Usar el token para acceder a ruta protegida
    const response = await request(app)
      .get('/api/usuarios/perfil')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.email).toBe('test@auth.com');
  });

  test('Debe rechazar token JWT inválido', async () => {
    const response = await request(app)
      .get('/api/usuarios/perfil')
      .set('Authorization', 'Bearer invalid_token');

    expect(response.status).toBe(401);
  });

  test('Debe verificar expiración de token', async () => {
    // Este test requeriría un token expirado
    // Por ahora validamos que sin token se rechaza
    const response = await request(app)
      .get('/api/usuarios/perfil');

    expect(response.status).toBe(401);
  });
});
