import express from 'express';
import { chatWithAI } from '../controllers/chat.controller.js';
import auth from '../middlewares/auth.js';

const router = express.Router();

// Ruta POST /api/chat
// Requiere autenticación para personalizar la respuesta
router.post('/', auth, chatWithAI);

export default router;
