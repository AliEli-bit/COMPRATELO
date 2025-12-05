import { Link } from "react-router-dom";
import { Anchor, ShoppingBag, ArrowRight, Gift, Users, TrendingUp, Heart, Sparkles, CheckCircle, CreditCard, PiggyBank, ShieldCheck, Zap, Smartphone, Building, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ImageCarousel from "@/components/image-carousel";
import Header from "@/components/layout/Header";
import FoundationsSection from "@/components/FoundationsSection";
import { getFoundations } from "@/controllers/foundationController";
import { useState, useEffect, useRef } from "react";

export default function Home() {
  const [activeStep, setActiveStep] = useState(0);
  const [isScrollLocked, setIsScrollLocked] = useState(false);
  const stepRefs = useRef([]);
  const sectionRef = useRef(null);
  const totalSteps = 8;

  // Scroll-jacking effect
  useEffect(() => {
    let scrollTimeout;

    const handleScroll = (e) => {
      if (!sectionRef.current) return;

      const rect = sectionRef.current.getBoundingClientRect();
      const isInView = rect.top <= 100 && rect.bottom >= window.innerHeight / 2;

      if (isInView && activeStep < totalSteps - 1) {
        // Bloquear scroll normal
        e.preventDefault();
        setIsScrollLocked(true);

        // Detectar dirección del scroll
        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
          if (e.deltaY > 0) {
            // Scroll hacia abajo - siguiente paso
            setActiveStep(prev => Math.min(prev + 1, totalSteps - 1));
          } else if (e.deltaY < 0 && activeStep > 0) {
            // Scroll hacia arriba - paso anterior
            setActiveStep(prev => Math.max(prev - 1, 0));
          }
        }, 50);
      } else if (activeStep >= totalSteps - 1 && e.deltaY > 0) {
        // Liberar scroll cuando se completen todos los pasos
        setIsScrollLocked(false);
      }
    };

    window.addEventListener('wheel', handleScroll, { passive: false });

    return () => {
      window.removeEventListener('wheel', handleScroll);
      clearTimeout(scrollTimeout);
    };
  }, [activeStep]);

  const carouselImages = [
    {
      src: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&h=800&fit=crop",
      alt: "Persona comprando productos en una tienda moderna"
    },
    {
      src: "https://images.unsplash.com/photo-1556742502-ec7c0e9f34b1?w=1200&h=800&fit=crop",
      alt: "Productos diversos en una tienda física"
    },
    {
      src: "https://images.unsplash.com/photo-1556742111-a301076d9d18?w=1200&h=800&fit=crop",
      alt: "Cliente pagando con tarjeta en punto de venta"
    }
  ];

  // Función para renderizar el contenido del teléfono según el paso activo
  const renderPhoneContent = () => {
    const screens = [
      // Paso 0: Registro - Elegante
      <div key="step-0" className="space-y-6">
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-gray-900 rounded-2xl mx-auto flex items-center justify-center mb-4">
            <Users className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Crear cuenta</h2>
          <p className="text-sm text-gray-500">Únete a CrediLink en segundos</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-2">Nombre completo</label>
            <div className="relative">
              <input
                className="w-full bg-gray-50 border-2 border-gray-200 focus:border-gray-900 rounded-xl px-4 py-3.5 text-sm transition-colors"
                placeholder="Juan Pérez"
                defaultValue="Juan Pérez"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-2">Email</label>
            <input
              className="w-full bg-gray-50 border-2 border-gray-200 focus:border-gray-900 rounded-xl px-4 py-3.5 text-sm transition-colors"
              placeholder="juan@email.com"
              defaultValue="juan@email.com"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-2">Teléfono</label>
            <input
              className="w-full bg-gray-50 border-2 border-gray-200 focus:border-gray-900 rounded-xl px-4 py-3.5 text-sm transition-colors"
              placeholder="+591 7XXXXXXX"
              defaultValue="+591 71234567"
            />
          </div>
        </div>

        <div className="pt-2">
          <button className="w-full bg-gray-900 hover:bg-gray-800 text-white rounded-xl py-4 text-sm font-semibold shadow-lg">
            Crear mi cuenta →
          </button>
          <p className="text-xs text-center text-gray-500 mt-3">
            Al registrarte aceptas nuestros términos y condiciones
          </p>
        </div>
      </div>,

      // Paso 1: Navegar productos - Elegante
      <div key="step-1" className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Tiendas</h2>
            <p className="text-sm text-gray-500">Explora nuestros aliados</p>
          </div>
          <Badge className="bg-gray-900 text-white border-0 text-xs font-bold px-3 py-1">150+</Badge>
        </div>

        <div className="relative">
          <input
            className="w-full bg-gray-100 border-0 rounded-xl px-4 py-3 text-sm pl-10"
            placeholder="Buscar tiendas..."
          />
          <div className="absolute left-3 top-1/2 -translate-y-1/2">
            <div className="w-4 h-4 border-2 border-gray-400 rounded-full" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { name: 'Tech Store', category: 'Electrónica' },
            { name: 'MovilShop', category: 'Celulares' },
            { name: 'Hogar Plus', category: 'Muebles' },
            { name: 'Fashion Store', category: 'Ropa' }
          ].map((store, i) => (
            <div key={i} className="bg-white border-2 border-gray-200 hover:border-gray-900 rounded-2xl p-4 text-center space-y-3 transition-all cursor-pointer group">
              <div className={`w-12 h-12 bg-gray-100 group-hover:bg-gray-900 rounded-xl mx-auto flex items-center justify-center transition-colors`}>
                <Building className="w-6 h-6 text-gray-600 group-hover:text-white transition-colors" />
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900">{store.name}</p>
                <p className="text-xs text-gray-500">{store.category}</p>
              </div>
            </div>
          ))}
        </div>
      </div>,

      // Paso 2: Seleccionar producto - Mejorado
      <div key="step-2" className="space-y-5">
        <button className="flex items-center gap-2 text-gray-600 text-sm">
          <span>←</span> Volver
        </button>

        <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl p-8 flex items-center justify-center aspect-square">
          <ShoppingBag className="w-20 h-20 text-gray-400" />
        </div>

        <div className="space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900 mb-1">Laptop HP Pavilion</h2>
              <p className="text-sm text-gray-500">Intel Core i5, 8GB RAM, 256GB SSD</p>
            </div>
            <button className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
              <Heart className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex">
              {[1, 2, 3, 4, 5].map(i => (
                <span key={i} className="text-yellow-400 text-sm">★</span>
              ))}
            </div>
            <span className="text-xs text-gray-500">(128 reseñas)</span>
          </div>

          <div className="bg-gray-900 border-2 border-gray-900 rounded-2xl p-4">
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-3xl font-bold text-white">Bs. 5,000</span>
            </div>
            <p className="text-xs text-gray-300 font-medium">Disponible para financiamiento</p>
          </div>
        </div>

        <button className="w-full bg-black text-white rounded-xl py-4 text-sm font-semibold flex items-center justify-center gap-2">
          Agregar al carrito
          <span>→</span>
        </button>
      </div>,

      // Paso 3: Elegir financiamiento - Mejorado
      <div key="step-3" className="space-y-5">
        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold text-gray-900">Elige tu plan</h2>
          <p className="text-sm text-gray-500">Selecciona el pago inicial que prefieras</p>
        </div>

        <div className="space-y-3">
          <div className="bg-gray-900 border-4 border-gray-900 rounded-2xl p-5 text-white relative overflow-hidden">
            <div className="absolute top-2 right-2">
              <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-gray-900" />
              </div>
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm opacity-90 font-medium">Pago inicial 30%</p>
                <p className="text-4xl font-bold mt-1">Bs. 1,500</p>
              </div>
              <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm">
                <div className="flex justify-between text-sm mb-1">
                  <span className="opacity-90">Cuotas mensuales</span>
                  <span className="font-bold">Bs. 583</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="opacity-90">Plazo</span>
                  <span className="font-bold">6 meses</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 border-2 border-gray-200 rounded-2xl p-5 relative">
            <div className="space-y-3 opacity-60">
              <div>
                <p className="text-sm text-gray-600 font-medium">Pago inicial 50%</p>
                <p className="text-4xl font-bold text-gray-900 mt-1">Bs. 2,500</p>
              </div>
              <div className="bg-gray-100 rounded-xl p-3">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Cuotas mensuales</span>
                  <span className="font-bold text-gray-900">Bs. 417</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Plazo</span>
                  <span className="font-bold text-gray-900">6 meses</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button className="w-full bg-black text-white rounded-xl py-4 text-sm font-semibold">
          Continuar con este plan
        </button>
      </div>,

      // Paso 4: Pagar inicial - Mejorado
      <div key="step-4" className="space-y-5">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 mb-2">Pago inicial</h2>
          <p className="text-sm text-gray-500">Ingresa los datos de tu tarjeta</p>
        </div>

        <div className="bg-gray-900 rounded-2xl p-6 text-white shadow-2xl">
          <div className="flex justify-between items-start mb-8">
            <div className="w-12 h-8 bg-gray-700 rounded"></div>
            <span className="text-xs opacity-75">VISA</span>
          </div>
          <div className="space-y-4">
            <p className="text-sm opacity-75">Total a pagar</p>
            <p className="text-4xl font-bold">Bs. 1,500</p>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-2">Número de tarjeta</label>
            <input
              className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3.5 text-sm font-mono"
              placeholder="1234 5678 9012 3456"
              defaultValue="4242 4242 4242 4242"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-2">Vencimiento</label>
              <input
                className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3.5 text-sm"
                placeholder="MM/AA"
                defaultValue="12/25"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-700 block mb-2">CVV</label>
              <input
                className="w-full bg-gray-50 border-2 border-gray-200 rounded-xl px-4 py-3.5 text-sm font-mono"
                placeholder="123"
                defaultValue="123"
              />
            </div>
          </div>
        </div>

        <button className="w-full bg-gray-900 hover:bg-gray-800 text-white rounded-xl py-4 text-sm font-semibold shadow-lg">
          <div className="flex items-center justify-center gap-2">
            <ShieldCheck className="w-5 h-5" />
            Pagar Bs. 1,500
          </div>
        </button>
      </div>,

      // Paso 5: Aprobación - Mejorado
      <div key="step-5" className="space-y-6 text-center flex flex-col items-center justify-center min-h-[400px]">
        <div className="relative">
          <div className="w-24 h-24 bg-gray-100 rounded-full mx-auto flex items-center justify-center animate-pulse">
            <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
          </div>
          <div className="absolute -top-2 -right-2">
            <Sparkles className="w-8 h-8 text-gray-400" />
          </div>
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-bold text-gray-900">¡Aprobado!</h2>
          <p className="text-sm text-gray-600 max-w-xs mx-auto">Tu financiamiento ha sido aprobado exitosamente</p>
        </div>

        <div className="w-full bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 space-y-3">
          <div className="flex justify-between items-center py-2 border-b border-gray-200">
            <span className="text-sm text-gray-600">Monto financiado</span>
            <span className="text-lg font-bold text-gray-900">Bs. 3,500</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-gray-200">
            <span className="text-sm text-gray-600">Cuotas mensuales</span>
            <span className="text-lg font-bold text-gray-900">6 x Bs. 583</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-sm text-gray-600">Primera cuota</span>
            <span className="text-lg font-bold text-gray-900">15 Mar 2025</span>
          </div>
        </div>

        <button className="w-full bg-black text-white rounded-xl py-4 text-sm font-semibold">
          Ver detalles completos
        </button>
      </div>,

      // Paso 6: Recibir producto - Mejorado  
      <div key="step-6" className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Tu pedido</h2>
          <p className="text-sm text-gray-500">Rastrea tu envío en tiempo real</p>
        </div>

        <div className="bg-gray-900 rounded-2xl p-5 text-white">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center">
              <Target className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm opacity-90 mb-1">Estado actual</p>
              <p className="text-xl font-bold">En camino</p>
              <p className="text-xs opacity-75 mt-1">Llega mañana 14:00 - 18:00</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { status: 'Pedido confirmado', time: 'Hoy 10:00', done: true },
            { status: 'En preparación', time: 'Hoy 14:00', done: true },
            { status: 'En camino', time: 'Hoy 16:30', done: true, active: true },
            { status: 'Entregado', time: 'Mañana', done: false }
          ].map((item, i) => (
            <div key={i} className="flex items-start gap-4">
              <div className="relative">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${item.done ? 'bg-gray-900' : 'bg-gray-200'
                  }`}>
                  {item.done ? (
                    <CheckCircle className="w-5 h-5 text-white" />
                  ) : (
                    <div className="w-3 h-3 bg-gray-400 rounded-full" />
                  )}
                </div>
                {i < 3 && (
                  <div className={`absolute top-10 left-1/2 -translate-x-1/2 w-0.5 h-8 ${item.done ? 'bg-gray-900' : 'bg-gray-200'
                    }`} />
                )}
              </div>
              <div className="flex-1 pt-2">
                <p className={`text-sm font-medium ${item.done ? 'text-gray-900' : 'text-gray-400'}`}>
                  {item.status}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">{item.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>,

      // Paso 7: Pagar cuotas (Wallet) - Mejorado
      <div key="step-7" className="space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-900 rounded-xl flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-gray-900 text-sm">Mi Wallet</p>
              <p className="text-xs text-gray-500">CrediLink</p>
            </div>
          </div>
          <Badge className="bg-gray-100 text-gray-700 border-0 text-xs font-semibold">Activo</Badge>
        </div>

        <div className="bg-gray-900 rounded-2xl p-6 text-white shadow-xl">
          <p className="text-xs opacity-75 mb-2">Saldo disponible</p>
          <p className="text-4xl font-bold mb-4">Bs. 3,500</p>
          <div className="flex items-center gap-2">
            <div className="bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full">
              <span className="text-xs font-medium">Límite: Bs. 5,000</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
            <p className="text-xs text-gray-500 mb-1">Utilizado</p>
            <p className="text-2xl font-bold text-gray-900">Bs. 1,500</p>
            <div className="mt-2 bg-gray-200 rounded-full h-1.5">
              <div className="bg-gray-900 h-1.5 rounded-full" style={{ width: '30%' }}></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">30% del límite</p>
          </div>
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
            <p className="text-xs text-gray-500 mb-1">Cuotas</p>
            <p className="text-2xl font-bold text-gray-900">3/6</p>
            <div className="mt-2 bg-gray-200 rounded-full h-1.5">
              <div className="bg-gray-700 h-1.5 rounded-full" style={{ width: '50%' }}></div>
            </div>
            <p className="text-xs text-green-600 mt-1 font-medium">Al día ✓</p>
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-lg">⏰</span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-gray-900">Próximo pago</p>
              <p className="text-xs text-gray-600 mt-1">Cuota 4 - Bs. 250</p>
              <p className="text-xs text-orange-600 font-medium mt-1">Vence: 15 de Marzo</p>
            </div>
            <button className="bg-black text-white px-4 py-2 rounded-lg text-xs font-semibold">
              Pagar
            </button>
          </div>
        </div>
      </div>
    ];

    return screens[activeStep] || screens[0];
  };

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <Header />
      <main className="flex-1">
        {/* Hero Section - Clean & Elegant */}
        <section className="w-full py-20 md:py-28 lg:py-32 relative overflow-hidden bg-white">
          <div className="container px-6 md:px-8 mx-auto relative z-10">
            <div className="grid gap-16 lg:grid-cols-2 lg:gap-20 items-center max-w-7xl mx-auto">
              {/* Left content */}
              <div className="space-y-10">
                <div className="space-y-6">
                  <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1]">
                    Compra lo que{' '}
                    <span className="text-gray-400">necesitas</span>
                    {' '}sin tarjeta de crédito
                  </h1>
                  <p className="text-lg md:text-xl text-gray-600 leading-relaxed max-w-lg">
                    Paga solo el 30% al 50% ahora y financia el resto en cuotas accesibles. Sin historial crediticio.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button
                    size="lg"
                    className="bg-black hover:bg-gray-800 text-white rounded-xl px-8 py-6 text-base font-medium"
                  >
                    Comenzar ahora
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-2 border-gray-200 text-gray-900 hover:bg-gray-50 hover:border-gray-900 rounded-xl px-8 py-6 text-base font-medium"
                    onClick={() => {
                      const element = document.getElementById('como-funciona');
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    }}
                  >
                    Cómo funciona
                  </Button>
                </div>

                <div className="flex items-center gap-12 pt-4">
                  <div className="space-y-1">
                    <p className="text-4xl font-bold text-gray-900">150+</p>
                    <p className="text-sm text-gray-500">Tiendas afiliadas</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-4xl font-bold text-gray-900">&lt; 24h</p>
                    <p className="text-sm text-gray-500">Aprobación</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-4xl font-bold text-gray-900">30-50%</p>
                    <p className="text-sm text-gray-500">Pago inicial</p>
                  </div>
                </div>
              </div>

              {/* Right content - Wallet Card */}
              <div className="relative hidden lg:block">
                <div className="relative mx-auto w-full max-w-md">
                  {/* Wallet Card */}
                  <div className="relative bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
                    <div className="space-y-6">
                      {/* Header */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center">
                            <CreditCard className="w-6 h-6 text-slate-600" />
                          </div>
                          <div>
                            <p className="text-xs text-gray-500">Saldo disponible</p>
                            <p className="text-sm font-semibold text-gray-900">Bs. 3,500</p>
                          </div>
                        </div>
                        <Badge className="bg-green-50 text-green-700 border-0 text-xs">Activo</Badge>
                      </div>

                      {/* Balance Display */}
                      <div className="bg-gray-50 rounded-2xl p-6">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Utilizado</p>
                            <p className="text-2xl font-bold text-gray-900">Bs. 1,500</p>
                            <div className="mt-2 bg-gray-200 rounded-full h-1.5">
                              <div className="bg-gray-900 h-1.5 rounded-full" style={{ width: '30%' }}></div>
                            </div>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Cuotas</p>
                            <p className="text-2xl font-bold text-gray-900">3/6</p>
                            <p className="text-xs text-green-600 mt-2">Al día ✓</p>
                          </div>
                        </div>
                      </div>

                      {/* CTA Button */}
                      <Button className="w-full bg-black hover:bg-gray-800 text-white rounded-xl py-6 text-sm font-medium">
                        Ver mi wallet
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How it Works Section - Right Aligned Title */}
        <section ref={sectionRef} id="como-funciona" className="w-full min-h-screen bg-white relative flex items-center">
          <div className="container px-6 md:px-8 mx-auto w-full">
            {/* Title on the right - only visible on desktop */}
            <div className="hidden lg:block text-right space-y-6 mb-20 max-w-xl lg:ml-[50%] pr-4">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold">
                Cómo funciona{' '}
                <span className="text-gray-400">CrediLink</span>
              </h2>
              <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
                Descubre el proceso completo en 8 pasos simples. Desde tu registro hasta el pago de tu última cuota.
              </p>
            </div>

            {/* Title centered - only visible on mobile */}
            <div className="lg:hidden text-center space-y-6 mb-20 max-w-3xl mx-auto">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold">
                Cómo funciona{' '}
                <span className="text-gray-400">CrediLink</span>
              </h2>
              <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
                Descubre el proceso completo en 8 pasos simples. Desde tu registro hasta el pago de tu última cuota.
              </p>
            </div>


            {/* Diagrama de flujo estilo Meru - Layout horizontal */}
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center max-w-7xl mx-auto">
              {/* Left side - Phone mockup con Dynamic Island */}
              <div className="relative lg:pr-8">
                <div className="sticky top-8">
                  <div className="relative w-full max-w-sm lg:ml-0">
                    {/* Decorative background blobs */}
                    <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-200 rounded-full blur-3xl opacity-30" />
                    <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-blue-200 rounded-full blur-3xl opacity-30" />

                    {/* iPhone Frame - Silver/White */}
                    <div className="relative bg-gradient-to-br from-gray-200 to-gray-300 rounded-[3.5rem] p-2 shadow-2xl">
                      {/* Screen */}
                      <div className="relative bg-white rounded-[3rem] overflow-hidden shadow-inner" style={{ aspectRatio: '9/19.5' }}>
                        {/* Dynamic Island */}
                        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-32 h-9 bg-black rounded-full z-20 flex items-center justify-center">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-gray-800 rounded-full"></div>
                            <div className="w-3 h-3 bg-gray-800 rounded-full"></div>
                          </div>
                        </div>

                        {/* Status bar */}
                        <div className="absolute top-0 left-0 right-0 h-14 flex items-center justify-between px-8 pt-3 z-10">
                          <span className="text-xs font-semibold text-gray-900">9:41</span>
                          <div className="flex items-center gap-1">
                            <svg className="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
                            </svg>
                            <svg className="w-4 h-4 text-gray-900" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M17.778 8.222c-4.296-4.296-11.26-4.296-15.556 0A1 1 0 01.808 6.808c5.076-5.077 13.308-5.077 18.384 0a1 1 0 01-1.414 1.414zM14.95 11.05a7 7 0 00-9.9 0 1 1 0 01-1.414-1.414 9 9 0 0112.728 0 1 1 0 01-1.414 1.414zM12.12 13.88a3 3 0 00-4.242 0 1 1 0 01-1.415-1.415 5 5 0 017.072 0 1 1 0 01-1.415 1.415zM9 16a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
                            </svg>
                            <div className="flex items-center">
                              <div className="w-6 h-3 border-2 border-gray-900 rounded-sm flex items-center justify-end pr-0.5">
                                <div className="w-4 h-2 bg-gray-900 rounded-sm"></div>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* App content - Dinámico según el paso */}
                        <div className="h-full overflow-y-auto pt-14 pb-8 px-5">
                          <div
                            key={activeStep}
                            className="animate-slideUp"
                          >
                            {renderPhoneContent()}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right side - Single active step */}
              <div className="relative min-h-[400px]">
                {[
                  {
                    icon: Users,
                    title: "Registro de Usuario",
                    description: "Crea tu cuenta de manera rápida y segura. Completa tu perfil básico con tu email y datos personales.",
                    number: "01"
                  },
                  {
                    icon: Building,
                    title: "Navega por Productos",
                    description: "Explora nuestra amplia selección de productos en 150+ tiendas afiliadas.",
                    number: "02"
                  },
                  {
                    icon: ShoppingBag,
                    title: "Selecciona Producto",
                    description: "Elige el artículo que deseas comprar y agrégalo a tu carrito.",
                    number: "03"
                  },
                  {
                    icon: PiggyBank,
                    title: "Elige Financiamiento",
                    description: "Selecciona si pagas el 30% o 50% inicial según tu presupuesto.",
                    number: "04"
                  },
                  {
                    icon: CreditCard,
                    title: "Paga Inicial",
                    description: "Realiza el pago inicial de forma segura con tu tarjeta.",
                    number: "05"
                  },
                  {
                    icon: Zap,
                    title: "Aprobación Instantánea",
                    description: "Tu financiamiento se aprueba en menos de 24 horas.",
                    number: "06"
                  },
                  {
                    icon: Target,
                    title: "Recibe tu Producto",
                    description: "El producto es enviado a tu dirección. Rastrea en tiempo real.",
                    number: "07"
                  },
                  {
                    icon: CheckCircle,
                    title: "Paga en Cuotas",
                    description: "Gestiona tus pagos fácilmente desde tu wallet personal.",
                    number: "08"
                  }
                ].map((step, index) => (
                  <div
                    key={index}
                    className={`absolute inset-0 transition-all duration-500 ${index === activeStep
                      ? 'opacity-100 translate-y-0'
                      : index < activeStep
                        ? 'opacity-0 -translate-y-full'
                        : 'opacity-0 translate-y-full'
                      }`}
                  >
                    <div className="flex items-start gap-5 py-4">
                      {/* Icon */}
                      <div className="flex-shrink-0">
                        <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center">
                          <step.icon className="w-7 h-7 text-slate-600" />
                        </div>
                      </div>

                      {/* Content */}
                      <div className="flex-1 pt-2">
                        <div className="flex items-center gap-3 mb-3">
                          <h3 className="text-2xl md:text-3xl font-bold text-gray-900 leading-tight">{step.title}</h3>
                          <span className="text-sm font-bold text-gray-300">{step.number}</span>
                        </div>
                        <p className="text-base text-gray-600 leading-relaxed">{step.description}</p>
                      </div>
                    </div>
                  </div>
                ))}

                {/* Progress indicator */}
                <div className="absolute bottom-0 left-0 right-0 flex items-center justify-center gap-2 py-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 rounded-full transition-all duration-300 ${i === activeStep
                        ? 'w-8 bg-gray-900'
                        : 'w-1.5 bg-gray-300'
                        }`}
                    />
                  ))}
                </div>
              </div>
            </div>


          </div>
        </section>


        <section id="beneficios" className="w-full py-20 md:py-32 bg-white">
          <div className="container px-6 md:px-8 mx-auto">
            <div className="text-center space-y-4 mb-16 max-w-3xl mx-auto">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold">
                ¿Por qué elegir{' '}
                <span className="text-gray-400">CrediLink?</span>
              </h2>
              <p className="text-lg md:text-xl text-gray-600 leading-relaxed">
                Accede a productos que necesitas sin las barreras tradicionales del crédito.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto mb-12">
              {[
                {
                  icon: ShieldCheck,
                  title: "Sin tarjeta de crédito",
                  description: "No necesitas tarjeta de crédito ni historial crediticio extenso. Accede a productos con solo tu identificación y un pago inicial.",
                  highlight: "Acceso fácil"
                },
                {
                  icon: PiggyBank,
                  title: "Pago inicial flexible",
                  description: "Paga solo el 30% al 50% del producto ahora. Tú decides cuánto pagar de entrada según tu presupuesto disponible.",
                  highlight: "30% - 50%"
                },
                {
                  icon: Zap,
                  title: "Aprobación rápida",
                  description: "Recibe respuesta en menos de 24 horas. Nuestro proceso es simple y transparente, sin esperas largas ni trámites complicados.",
                  highlight: "< 24 horas"
                },
                {
                  icon: CreditCard,
                  title: "Cuotas accesibles",
                  description: "Financia el resto en cuotas que se adaptan a tu capacidad de pago. Haz seguimiento de tus pagos desde tu celular.",
                  highlight: "Flexible"
                },
                {
                  icon: Smartphone,
                  title: "Panel personal",
                  description: "Gestiona tus créditos desde tu celular. Revisa tu historial, realiza pagos parciales y recibe recordatorios automáticos.",
                  highlight: "Móvil-first"
                },
                {
                  icon: ShoppingBag,
                  title: "150+ tiendas afiliadas",
                  description: "Accede a productos de múltiples comercios. Desde electrónicos hasta muebles, encuentra lo que necesitas en un solo lugar.",
                  highlight: "Variedad"
                }
              ].map((benefit, index) => (
                <Card key={index} className="group relative overflow-hidden border-2 border-gray-100 transition-all duration-300 bg-white">
                  <CardContent className="p-8">
                    <div className="space-y-6">
                      {/* Icon and badge */}
                      <div className="flex items-start justify-between">
                        <div className="bg-slate-100 group-hover:bg-slate-600 p-4 rounded-xl transition-colors duration-300">
                          <benefit.icon className="h-7 w-7 text-slate-600 group-hover:text-white transition-colors duration-300" />
                        </div>
                        <Badge className="bg-gray-100 text-gray-700 border-0 font-medium px-3 py-1 text-xs">
                          {benefit.highlight}
                        </Badge>
                      </div>

                      {/* Content */}
                      <div className="space-y-3">
                        <h3 className="text-xl font-bold text-gray-900">
                          {benefit.title}
                        </h3>
                        <p className="text-sm text-gray-600 leading-relaxed">
                          {benefit.description}
                        </p>
                      </div>

                      {/* Decorative line */}
                      <div className="h-0.5 w-12 bg-gray-900 group-hover:w-full transition-all duration-300" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="text-center space-y-4">
              <Button size="lg" className="bg-black hover:bg-gray-800 text-white px-8 py-6 text-base rounded-xl">
                Comenzar ahora
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <p className="text-sm text-gray-500 max-w-2xl mx-auto">
                Únete a miles de usuarios que ya están comprando con CrediLink.
                Acceso fácil, rápido y transparente a los productos que necesitas.
              </p>
            </div>
          </div>
        </section>
        <section className="w-full py-20 md:py-32 bg-white">
          <div className="container px-6 md:px-8 mx-auto">
            <div className="max-w-4xl mx-auto text-center space-y-8">
              <div className="space-y-6">
                <Badge className="bg-blue-50 text-blue-600 border border-blue-100 px-4 py-1.5 text-sm font-medium">
                  Mantente Conectado
                </Badge>
                <h2 className="text-4xl md:text-5xl font-bold text-gray-900">
                  Únete a CrediLink
                </h2>
                <p className="text-lg text-gray-600 leading-relaxed max-w-2xl mx-auto">
                  Suscríbete para recibir actualizaciones sobre nuevas tiendas afiliadas, productos disponibles y ofertas especiales de financiamiento
                </p>
              </div>

              <div className="max-w-md mx-auto">
                <form className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="email"
                      placeholder="Ingresa tu correo electrónico"
                      className="flex-1 h-12 rounded-xl border-2 border-gray-200 bg-white px-4 py-3 text-sm placeholder:text-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all duration-300"
                    />
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 h-12 rounded-xl font-semibold transition-all duration-300 shadow-sm hover:shadow-md">
                      Suscribirse
                    </Button>
                  </div>
                  <p className="text-sm text-gray-500">
                    Al suscribirte, aceptas nuestra{" "}
                    <Link to="#" className="text-blue-600 hover:text-blue-700 underline underline-offset-2 transition-colors duration-300">
                      Política de Privacidad
                    </Link>
                  </p>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer - Elegant Black Design */}
      <footer className="bg-black text-white">
        <div className="container px-6 md:px-8 mx-auto py-16">
          <div className="grid gap-12 sm:grid-cols-2 md:grid-cols-4 mb-12">
            {/* Logo and Description */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="bg-white p-2 rounded-lg">
                  <CreditCard className="h-6 w-6 text-black" />
                </div>
                <span className="text-2xl font-bold">CrediLink</span>
              </div>
              <p className="text-gray-400 leading-relaxed text-sm">
                Microcréditos inteligentes que conectan tiendas con compradores. Acceso fácil al consumo responsable.
              </p>
            </div>

            {/* Links Sections */}
            {[
              {
                title: "Productos",
                links: ["Ver productos", "Tiendas afiliadas", "Categorías", "Ofertas especiales"]
              },
              {
                title: "Créditos",
                links: ["Cómo funciona", "Solicitar crédito", "Mi panel", "Preguntas frecuentes"]
              },
              {
                title: "Contacto",
                links: ["Sobre nosotros", "Ayuda", "Contacto", "Política de privacidad"]
              }
            ].map((section, index) => (
              <div key={index} className="space-y-4">
                <h3 className="text-sm font-semibold text-white uppercase tracking-wider">{section.title}</h3>
                <ul className="space-y-3">
                  {section.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <Link to="#" className="text-sm text-gray-400 hover:text-white transition-colors duration-200">
                        {link}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom Section */}
          <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-gray-800 gap-6">
            <p className="text-sm text-gray-500">
              &copy; {new Date().getFullYear()} CrediLink. Todos los derechos reservados.
            </p>
            <div className="flex gap-4">
              {[
                {
                  name: "Facebook",
                  path: "M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"
                },
                {
                  name: "Instagram",
                  path: "M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.315zm-.081 1.802h-.078c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.078c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
                }
              ].map((social, index) => (
                <Link
                  key={index}
                  to="#"
                  className="w-10 h-10 rounded-full bg-gray-900 hover:bg-white flex items-center justify-center transition-colors duration-200 group"
                  aria-label={social.name}
                >
                  <svg className="h-5 w-5 text-gray-400 group-hover:text-black transition-colors" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path fillRule="evenodd" d={social.path} clipRule="evenodd" />
                  </svg>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}