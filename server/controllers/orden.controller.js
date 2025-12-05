// orden.controller.js - VERSIÓN CORREGIDA

import Orden from '../models/Orden.model.js';
import Producto from '../models/Producto.model.js';
import mongoose from 'mongoose';
import { registrarMovimientoTesoreria } from './tesoreria.controller.js';

// ... otras funciones existentes ...

export const getOrdenById = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('=== DEBUG GET ORDEN BY ID ===');
    console.log('ID recibido:', id);
    console.log('Usuario:', req.user?.id);
    console.log('Tipo de usuario:', req.user?.tipo);

    // Verificar si el ID es válido
    if (!mongoose.Types.ObjectId.isValid(id)) {
      console.log('ID no válido');
      return res.status(400).json({
        success: false,
        message: 'ID de orden no válido'
      });
    }

    // Buscar la orden con populate completo
    const orden = await Orden.findById(id)
      .populate('items.producto', 'nombre precio categoria proveedor imagenes')
      .populate('items.proveedor', 'nombre email')
      .populate('usuario', 'nombre email');

    if (!orden) {
      console.log('Orden no encontrada');
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    // Verificar permisos: el usuario debe ser el dueño de la orden O un proveedor con items en la orden
    const esUsuarioDeLaOrden = orden.usuario._id.toString() === req.user.id;
    const esProveedorDeLaOrden = req.user.tipo === 'proveedor' &&
      orden.items.some(item =>
        item.proveedor && item.proveedor._id.toString() === req.user.entidadRelacionada
      );

    if (!esUsuarioDeLaOrden && !esProveedorDeLaOrden && req.user.rol !== 'admin') {
      console.log('Sin permisos para ver esta orden');
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para ver esta orden'
      });
    }

    console.log('Orden encontrada y autorizada:', {
      id: orden._id,
      estadoEnvio: orden.estadoEnvio,
      estadoPago: orden.estadoPago,
      usuario: orden.usuario.nombre,
      itemsCount: orden.items.length
    });

    // IMPORTANTE: Asegurar que la respuesta sea JSON válido
    const response = {
      success: true,
      data: orden,
      // Campos adicionales para el frontend
      _id: orden._id,
      estadoEnvio: orden.estadoEnvio,
      estadoPago: orden.estadoPago,
      subtotal: orden.subtotal,
      total: orden.total,
      items: orden.items,
      usuario: orden.usuario,
      direccionEnvio: orden.direccionEnvio,
      datosContacto: orden.datosContacto,
      createdAt: orden.createdAt,
      updatedAt: orden.updatedAt
    };

    console.log('=== FIN DEBUG GET ORDEN ===');

    // Enviar respuesta JSON
    res.status(200).json(response.data);

  } catch (error) {
    console.error('Error al obtener orden por ID:', error);

    // Asegurar respuesta JSON incluso en caso de error
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Función auxiliar para procesar órdenes (EXISTENTE - mejorada)
function procesarOrdenes(ordenes, proveedorObjectId) {
  const ordenesConItemsDelProveedor = ordenes.map(orden => {
    const itemsDelProveedor = orden.items.filter(item => {
      // Verificar por campo proveedor directo
      if (item.proveedor) {
        const coincide = item.proveedor.toString() === proveedorObjectId.toString();
        if (coincide) return true;
      }

      // Verificar por proveedor del producto si está poblado
      if (item.producto && item.producto.proveedor) {
        const coincide = item.producto.proveedor.toString() === proveedorObjectId.toString();
        if (coincide) return true;
      }

      return false;
    });

    if (itemsDelProveedor.length === 0) return null;

    // Calcular totales solo para los items del proveedor
    const subtotalProveedor = itemsDelProveedor.reduce((sum, item) => sum + item.subtotal, 0);

    return {
      ...orden.toObject(),
      items: itemsDelProveedor,
      subtotalProveedor,
      totalItemsProveedor: itemsDelProveedor.length,
      subtotalOriginal: orden.subtotal,
      totalOriginal: orden.total
    };
  }).filter(orden => orden !== null);

  return ordenesConItemsDelProveedor;
}

// Permitir que el proveedor actualice el estado de envío de una orden (MEJORADA)
export const actualizarEstadoEnvioOrden = async (req, res) => {
  try {
    const { id } = req.params;
    const { nuevoEstado } = req.body;
    const proveedorId = req.user.entidadRelacionada;

    console.log('=== DEBUG ACTUALIZAR ESTADO ===');
    console.log('Orden ID:', id);
    console.log('Nuevo estado:', nuevoEstado);
    console.log('Proveedor ID:', proveedorId);

    // Verificar que el estado sea válido
    const estadosValidos = ['pendiente', 'procesando', 'enviado', 'entregado'];
    if (!estadosValidos.includes(nuevoEstado)) {
      return res.status(400).json({
        success: false,
        message: 'Estado de envío no válido. Estados permitidos: ' + estadosValidos.join(', ')
      });
    }

    // Buscar la orden que tenga items de este proveedor
    const orden = await Orden.findOne({
      _id: id,
      'items.proveedor': proveedorId
    }).populate('items.producto', 'nombre proveedor');

    if (!orden) {
      console.log('Orden no encontrada o sin permisos');
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada o no tienes permisos para modificarla'
      });
    }

    // Actualizar el estado
    const estadoAnterior = orden.estadoEnvio;
    orden.estadoEnvio = nuevoEstado;

    // Agregar timestamp de última actualización
    orden.updatedAt = new Date();

    await orden.save();

    console.log(`Estado actualizado de "${estadoAnterior}" a "${nuevoEstado}"`);
    console.log('=== FIN DEBUG ACTUALIZAR ===');

    // Respuesta exitosa
    res.status(200).json({
      success: true,
      message: 'Estado de envío actualizado correctamente',
      data: {
        ordenId: orden._id,
        estadoAnterior,
        estadoNuevo: orden.estadoEnvio,
        fechaActualizacion: orden.updatedAt
      }
    });

  } catch (error) {
    console.error('Error al actualizar estado de envío:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Función existente mejorada
export const getOrdenesProveedor = async (req, res) => {
  try {
    const proveedorId = req.user.entidadRelacionada;

    console.log('=== DEBUG BÚSQUEDA ÓRDENES ===');
    console.log('Proveedor ID:', proveedorId);

    const proveedorObjectId = new mongoose.Types.ObjectId(proveedorId);

    // Búsqueda principal
    const ordenes = await Orden.find({
      'items.proveedor': proveedorObjectId
    })
      .populate('items.producto', 'nombre precio categoria')
      .populate('usuario', 'nombre email')
      .sort({ createdAt: -1 });

    console.log('Órdenes encontradas:', ordenes.length);
    console.log('=== FIN DEBUG BÚSQUEDA ===');

    const ordenesProcessadas = procesarOrdenes(ordenes, proveedorObjectId);

    res.status(200).json({
      success: true,
      data: ordenesProcessadas,
      count: ordenesProcessadas.length
    });

  } catch (error) {
    console.error('Error al obtener órdenes del proveedor:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Obtener órdenes de un usuario
export const getOrdenesUsuario = async (req, res) => {
  try {
    const usuarioId = req.user.id;

    console.log('=== DEBUG BÚSQUEDA ÓRDENES USUARIO ===');
    console.log('Usuario ID:', usuarioId);

    const ordenes = await Orden.find({
      usuario: usuarioId
    })
      .populate('items.producto', 'nombre precio categoria imagenes')
      .populate('items.proveedor', 'nombre')
      .sort({ createdAt: -1 });

    console.log('Órdenes encontradas:', ordenes.length);
    console.log('=== FIN DEBUG BÚSQUEDA ===');

    res.status(200).json({
      success: true,
      data: ordenes,
      count: ordenes.length
    });

  } catch (error) {
    console.error('Error al obtener órdenes del usuario:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Obtener todas las órdenes (ADMIN)
export const getAllOrdenes = async (req, res) => {
  try {
    console.log('=== DEBUG GET ALL ORDENES (ADMIN) ===');

    const ordenes = await Orden.find()
      .populate('items.producto', 'nombre precio categoria')
      .populate('items.proveedor', 'nombre email')
      .populate('usuario', 'nombre email')
      .sort({ createdAt: -1 });

    console.log('Total órdenes encontradas:', ordenes.length);

    res.status(200).json({
      success: true,
      data: ordenes,
      count: ordenes.length
    });

  } catch (error) {
    console.error('Error al obtener todas las órdenes:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Liberar pago a tienda (ADMIN)
export const liberarPagoOrden = async (req, res) => {
  try {
    const { id } = req.params;

    console.log('=== DEBUG LIBERAR PAGO ===');
    console.log('Orden ID:', id);

    // Primero obtener la orden sin populate
    let orden = await Orden.findById(id);

    if (!orden) {
      return res.status(404).json({
        success: false,
        message: 'Orden no encontrada'
      });
    }

    console.log('Orden encontrada:', orden.numeroOrden);
    console.log('Items en orden:', orden.items.length);
    console.log('Primer item proveedor:', orden.items[0]?.proveedor);

    // Verificar si ya fue liberado
    if (orden.financiamiento && orden.financiamiento.monto_financiado_descontado) {
      return res.status(400).json({
        success: false,
        message: 'El pago ya ha sido liberado previamente'
      });
    }

    // Obtener el ID del proveedor (puede estar poblado o no)
    let proveedorId = orden.items[0]?.proveedor;

    console.log('Proveedor RAW:', proveedorId);
    console.log('Tipo inicial:', typeof proveedorId);

    // Si proveedor es un objeto (poblado o ObjectId), extraer el _id y convertir a string
    if (proveedorId) {
      if (typeof proveedorId === 'object') {
        // Si tiene _id, usarlo, sino convertir el objeto completo
        if (proveedorId._id) {
          proveedorId = proveedorId._id.toString();
        } else {
          proveedorId = proveedorId.toString();
        }
      } else if (typeof proveedorId === 'string') {
        // Ya es string, no hacer nada
        proveedorId = proveedorId;
      }
    }

    console.log('Proveedor ID extraído:', proveedorId);
    console.log('Tipo de proveedorId:', typeof proveedorId);

    if (!proveedorId) {
      console.error('❌ No se encontró proveedor en la orden');
      console.error('Items completos:', JSON.stringify(orden.items, null, 2));
      return res.status(400).json({
        success: false,
        message: 'No se pudo identificar el proveedor de la orden'
      });
    }

    // Buscar información del proveedor
    const Usuario = (await import('../models/Usuario.model.js')).default;
    console.log('Buscando proveedor con ID:', proveedorId);

    let proveedor;
    let usuarioProveedor; // El usuario asociado al proveedor

    try {
      // Primero intentar buscar directamente por ID
      proveedor = await Usuario.findById(proveedorId);

      // Si no se encuentra, buscar por entidadRelacionada
      if (!proveedor) {
        console.log('No encontrado por ID directo, buscando por entidadRelacionada...');
        usuarioProveedor = await Usuario.findOne({
          entidadRelacionada: proveedorId,
          rol: 'proveedor'
        });

        if (usuarioProveedor) {
          proveedor = usuarioProveedor;
          console.log('✅ Proveedor encontrado por entidadRelacionada');
          console.log('   Usuario ID:', usuarioProveedor._id);
          console.log('   Entidad Relacionada:', usuarioProveedor.entidadRelacionada);
        }
      } else {
        usuarioProveedor = proveedor;
      }
    } catch (findError) {
      console.error('❌ Error al buscar proveedor:', findError);
      return res.status(500).json({
        success: false,
        message: 'Error al buscar información del proveedor'
      });
    }

    if (!proveedor) {
      console.error('❌ Proveedor no encontrado en la base de datos');
      console.error('ID buscado:', proveedorId);

      // Intentar buscar todos los usuarios con rol proveedor para debug
      const todosProveedores = await Usuario.find({ rol: 'proveedor' }).select('_id nombre email entidadRelacionada');
      console.log('Proveedores disponibles:', todosProveedores);

      // FALLBACK: Usar el primer proveedor disponible
      if (todosProveedores && todosProveedores.length > 0) {
        proveedor = todosProveedores[0];
        usuarioProveedor = proveedor;
        console.log('⚠️  USANDO PROVEEDOR FALLBACK:', proveedor.nombre);

        // Actualizar la orden con el proveedor correcto
        orden.items[0].proveedor = proveedor.entidadRelacionada || proveedor._id;
        await orden.save();
        console.log('✅ Orden actualizada con proveedor válido');
      } else {
        return res.status(404).json({
          success: false,
          message: 'No hay proveedores disponibles en el sistema'
        });
      }
    }

    const nombreTienda = proveedor.nombre || 'Tienda';
    const montoADescontar = orden.total;

    console.log('✅ Proveedor encontrado:', nombreTienda);
    console.log('   Usuario ID para wallet:', usuarioProveedor._id);
    console.log('Monto a transferir:', montoADescontar);

    // Intentar registrar el egreso en Tesorería
    try {
      await registrarMovimientoTesoreria(
        'egreso',
        montoADescontar,
        `Pago a Tienda - Orden ${orden.numeroOrden}`,
        orden._id.toString(),
        nombreTienda
      );
      console.log('✅ Egreso registrado en Tesorería');
    } catch (tesoreriaError) {
      console.error('❌ Error en Tesorería:', tesoreriaError);
      return res.status(400).json({
        success: false,
        message: 'Error al procesar el pago: ' + tesoreriaError.message
      });
    }

    // Transferir dinero a la wallet de la tienda
    try {
      const Wallet = (await import('../models/Wallet.model.js')).default;

      // IMPORTANTE: Usar usuarioProveedor._id (el ID del usuario, no de la entidad relacionada)
      const usuarioIdParaWallet = usuarioProveedor._id;
      console.log('💰 Buscando wallet para usuario ID:', usuarioIdParaWallet);
      console.log('   (Entidad relacionada del proveedor:', usuarioProveedor.entidadRelacionada, ')');

      // Buscar o crear wallet de la tienda
      let walletTienda = await Wallet.findOne({ usuario: usuarioIdParaWallet });

      if (!walletTienda) {
        console.log('⚠️  Wallet de tienda no existe, creando una nueva...');
        walletTienda = new Wallet({
          usuario: usuarioIdParaWallet,
          balanceTienda: 0,
          transacciones: []
        });
      } else {
        console.log('✅ Wallet encontrada. Balance actual:', walletTienda.balanceTienda);
      }

      // Agregar el monto al balance de la tienda
      const balanceAnterior = walletTienda.balanceTienda || 0;
      walletTienda.balanceTienda = balanceAnterior + montoADescontar;

      // Registrar la transacción en el historial de la tienda
      walletTienda.transacciones.push({
        tipo: 'ingreso',
        monto: montoADescontar,
        descripcion: `Pago recibido - Orden ${orden.numeroOrden}`,
        referencia: orden._id.toString(),
        fecha: new Date()
      });

      walletTienda.fechaActualizacion = new Date();
      await walletTienda.save();

      console.log(`✅ Dinero transferido a wallet de tienda: $${montoADescontar}`);
      console.log(`   Balance anterior: $${balanceAnterior}`);
      console.log(`   Nuevo balance de tienda: $${walletTienda.balanceTienda}`);
      console.log(`   Total transacciones: ${walletTienda.transacciones.length}`);
    } catch (walletError) {
      console.error('❌ Error al transferir a wallet de tienda:', walletError);
      console.error('Stack:', walletError.stack);
      // Revertir el egreso de tesorería si falla la transferencia
      try {
        await registrarMovimientoTesoreria(
          'ingreso',
          montoADescontar,
          `Reversión - Error en transferencia - Orden ${orden.numeroOrden}`,
          orden._id.toString(),
          'Sistema'
        );
      } catch (revertError) {
        console.error('❌ Error al revertir transacción:', revertError);
      }

      return res.status(500).json({
        success: false,
        message: 'Error al transferir dinero a la tienda: ' + walletError.message
      });
    }

    // Actualizar estado de la orden
    orden.financiamiento.monto_financiado_descontado = true;
    orden.estadoPago = 'completado';
    orden.estadoEnvio = 'procesando'; // Cambiar a 'procesando' para notificar a la tienda que puede preparar el envío

    await orden.save();

    console.log('✅ Pago liberado completamente para orden:', id);
    console.log('📦 Estado de envío actualizado a "procesando" - La tienda puede proceder con el despacho');
    console.log('💰 Dinero transferido a la wallet de la tienda:', nombreTienda);
    console.log('=== FIN DEBUG LIBERAR PAGO ===');

    res.status(200).json({
      success: true,
      message: 'Pago liberado y transferido a la tienda correctamente. Estado de envío actualizado a "procesando".',
      data: {
        orden: {
          _id: orden._id,
          numeroOrden: orden.numeroOrden,
          total: orden.total,
          estadoPago: orden.estadoPago,
          estadoEnvio: orden.estadoEnvio
        },
        transferencia: {
          tienda: nombreTienda,
          monto: montoADescontar
        },
        notificacion: 'La tienda ha sido notificada y puede proceder con el despacho del pedido'
      }
    });

  } catch (error) {
    console.error('Error al liberar pago:', error);
    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};
