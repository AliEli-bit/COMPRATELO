import {
  ArrowRight,
  Building,
  CheckCircle,
  Globe,
  HandCoins,
  LineChart,
  PiggyBank,
  ShieldCheck,
  Smartphone,
  Target,
  Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Foundations() {
  const highlights = [
    { label: "Pago inicial flexible", value: "30% - 50%" },
    { label: "Aprobaciones rápidas", value: "< 24h" },
    { label: "Tiendas afiliadas", value: "150+" },
    { label: "Clientes potenciales", value: "12k+" }
  ];

  const objectives = [
    "Implementar el registro de tiendas afiliadas y su catálogo de productos.",
    "Automatizar el cálculo del anticipo y de las cuotas en cada solicitud.",
    "Crear un panel de clientes con pagos parciales y seguimiento del crédito.",
    "Habilitar un panel administrativo para aprobar y monitorear microcréditos.",
    "Promover la inclusión financiera con reglas claras y educación digital."
  ];

  const features = [
    {
      title: "Marketplace de comercios",
      description:
        "Tiendas afiliadas cargan sus productos y gestionan inventario con reglas de financiamiento personalizadas.",
      icon: Building
    },
    {
      title: "Simulador de microcréditos",
      description:
        "El cliente elige un producto, define el anticipo entre el 30% y 50% y recibe un plan de cuotas inmediato.",
      icon: PiggyBank
    },
    {
      title: "Panel del cliente",
      description:
        "Historial completo, pagos parciales, recordatorios y educación financiera integrada en una experiencia móvil-first.",
      icon: Smartphone
    },
    {
      title: "Backoffice para tiendas",
      description:
        "Dashboard con solicitudes, aprobación en pocos pasos, indicadores de riesgo y seguimiento de ventas financiadas.",
      icon: ShieldCheck
    }
  ];

  const processSteps = [
    {
      step: "1",
      title: "Registro y validación",
      detail: "Tiendas y clientes completan KYC simplificado respaldado por aliados fintech."
    },
    {
      step: "2",
      title: "Selección del producto",
      detail: "El usuario elige un producto del catálogo y define su anticipo dentro del rango permitido."
    },
    {
      step: "3",
      title: "Evaluación automática",
      detail: "El motor de riesgo analiza historial digital, pagos previos y variables socioeconómicas."
    },
    {
      step: "4",
      title: "Desembolso y seguimiento",
      detail: "La tienda recibe el pago inicial, CrediLink liquida el saldo y el cliente paga cuotas en la app."
    }
  ];

  const beneficiaries = [
    {
      title: "Consumidores sin tarjeta",
      detail: "Acceden a financiamiento responsable para compras esenciales y desarrollan historial crediticio.",
      icon: Users
    },
    {
      title: "Comercios locales",
      detail: "Incrementan hasta un 35% sus ventas al ofrecer pagos flexibles y reducir la morosidad.",
      icon: LineChart
    },
    {
      title: "Ecosistema educativo",
      detail: "Universidades y comunidades emprendedoras fortalecen capacidades en fintech e inclusión financiera.",
      icon: Globe
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-100">
      <header className="w-full py-16 md:py-24 lg:py-28 bg-gradient-to-r from-gray-900 to-gray-800 text-white">
        <div className="container mx-auto px-4 md:px-6">
          <div className="max-w-4xl space-y-6">
            <span className="inline-flex items-center rounded-full bg-white/10 px-4 py-1 text-sm font-medium">
              Nueva propuesta 2024 · Fintech inclusiva
            </span>
            <h1 className="text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
              CrediLink: microcréditos inteligentes para tiendas afiliadas
            </h1>
            <p className="text-lg md:text-xl text-white/90">
              Plataforma web y móvil que conecta comercios con compradores para habilitar microcréditos
              de consumo con anticipos del 30% al 50% y cuotas claras, impulsando la inclusión financiera
              en Bolivia y Latinoamérica.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" className="bg-white text-gray-900 hover:bg-gray-50">
                Ver prototipo
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10">
                Agenda una demo
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="py-16 md:py-20">
        <div className="container mx-auto px-4 md:px-6 space-y-16">
          <section className="grid gap-4 rounded-3xl border bg-white p-6 shadow-sm md:grid-cols-4">
            {highlights.map((item) => (
              <div key={item.label} className="space-y-2">
                <p className="text-sm font-medium text-slate-500">{item.label}</p>
                <p className="text-2xl font-semibold text-slate-900">{item.value}</p>
              </div>
            ))}
          </section>

          <section className="grid gap-8 lg:grid-cols-[2fr_1fr]">
            <div className="space-y-6 rounded-3xl border bg-white p-8 shadow-sm">
              <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-900">
                Descripción del proyecto
              </span>
              <h2 className="text-3xl font-bold text-slate-900">
                Una alternativa tecnológica para democratizar el crédito de consumo
              </h2>
              <p className="text-base leading-relaxed text-slate-600">
                CrediLink nace al identificar la brecha de acceso a créditos tradicionales que enfrentan jóvenes y
                trabajadores independientes. Conectamos tiendas afiliadas con compradores a través de un flujo digital
                completo: selección del producto, pago inicial flexible, evaluación express y seguimiento de cuotas.
                La solución aprovecha aprendizajes de fintech latinoamericanas para convertir ventas perdidas en nuevas
                oportunidades de financiamiento responsable.
              </p>
              <div className="rounded-2xl bg-slate-50 p-6">
                <p className="text-sm font-semibold text-gray-900">Formulación del problema</p>
                <p className="mt-2 text-lg text-slate-700">
                  ¿Cómo conectar tiendas y consumidores en una misma plataforma para ofrecer microcréditos accesibles,
                  reducir barreras de entrada y fomentar la inclusión financiera?
                </p>
              </div>
            </div>
            <div className="space-y-4 rounded-3xl border bg-white p-8 shadow-sm">
              <div className="space-y-2">
                <p className="text-sm font-semibold text-slate-500">ODS principal</p>
                <h3 className="text-2xl font-bold text-slate-900">ODS 9</h3>
                <p className="text-sm text-slate-600">
                  Industria, Innovación e Infraestructura. Impulsamos infraestructura financiera digital para comercios y
                  consumidores.
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-5">
                <p className="text-sm font-semibold text-slate-500">ODS complementario</p>
                <p className="text-lg font-medium text-slate-800">ODS 8 · Trabajo decente y crecimiento económico.</p>
              </div>
            </div>
          </section>

          <section className="space-y-8">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="text-3xl font-bold text-slate-900">Objetivos específicos</h2>
                <p className="text-slate-600">
                  Un roadmap claro para construir la plataforma desde el MVP hasta la escalabilidad regional.
                </p>
              </div>
              <Button variant="outline" className="border-slate-200 text-slate-800">
                Descargar ficha técnica
              </Button>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {objectives.map((objective, index) => (
                <Card key={objective} className="border-slate-200 shadow-sm">
                  <CardContent className="flex items-start gap-4 p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-900 font-semibold">
                      {index + 1}
                    </div>
                    <p className="text-slate-700">{objective}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            {features.map((feature) => (
              <Card key={feature.title} className="h-full border-slate-200 shadow-sm">
                <CardContent className="space-y-4 p-6">
                  <feature.icon className="h-10 w-10 text-gray-900" />
                  <h3 className="text-2xl font-semibold text-slate-900">{feature.title}</h3>
                  <p className="text-slate-600">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </section>

          <section className="space-y-8">
            <div className="flex flex-col gap-3 text-center">
              <h2 className="text-4xl font-bold text-slate-900">Cómo funciona CrediLink</h2>
              <p className="text-lg text-slate-600 max-w-3xl mx-auto">
                Descubre el proceso completo desde tu registro hasta el pago de tu última cuota. Simple, rápido y transparente.
              </p>
            </div>

            {/* Diagrama de flujo visual */}
            <div className="flex justify-center my-12">
              <div className="max-w-4xl w-full rounded-3xl overflow-hidden shadow-2xl border-2 border-gray-200 bg-white p-8">
                <img
                  src="/user-flow-diagram.png"
                  alt="Diagrama de flujo del proceso CrediLink"
                  className="w-full h-auto"
                />
              </div>
            </div>

            {/* Diagrama de secuencia visual */}
            <div className="relative">
              {/* Línea conectora vertical en móvil, horizontal en desktop */}
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-gray-200 via-gray-600 to-gray-900 md:hidden" />
              <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-gray-200 via-gray-600 to-gray-900" />

              <div className="grid gap-8 md:grid-cols-6 relative">
                {/* Paso 1: Registro */}
                <div className="relative group">
                  <div className="relative z-10 bg-white rounded-2xl border-2 border-gray-200 p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                    <div className="absolute -top-4 -left-4 w-12 h-12 bg-gradient-to-br from-gray-900 to-gray-800 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      1
                    </div>
                    <div className="flex flex-col items-center text-center space-y-3 mt-2">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                        <Users className="w-8 h-8 text-gray-900" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">Regístrate</h3>
                      <p className="text-sm text-slate-600">
                        Crea tu cuenta con tu email y completa tu perfil básico
                      </p>
                    </div>
                  </div>
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-8 transform -translate-y-1/2 z-20">
                    <ArrowRight className="w-8 h-8 text-gray-600" />
                  </div>
                </div>

                {/* Paso 2: Explorar productos */}
                <div className="relative group">
                  <div className="relative z-10 bg-white rounded-2xl border-2 border-gray-200 p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                    <div className="absolute -top-4 -left-4 w-12 h-12 bg-gradient-to-br from-gray-900 to-gray-800 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      2
                    </div>
                    <div className="flex flex-col items-center text-center space-y-3 mt-2">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                        <Building className="w-8 h-8 text-green-600" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">Explora Tiendas</h3>
                      <p className="text-sm text-slate-600">
                        Navega por 150+ tiendas afiliadas y encuentra lo que necesitas
                      </p>
                    </div>
                  </div>
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-8 transform -translate-y-1/2 z-20">
                    <ArrowRight className="w-8 h-8 text-gray-600" />
                  </div>
                </div>

                {/* Paso 3: Agregar al carrito */}
                <div className="relative group">
                  <div className="relative z-10 bg-white rounded-2xl border-2 border-[#EEF2FF] p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                    <div className="absolute -top-4 -left-4 w-12 h-12 bg-gradient-to-br from-[#4F46E5] to-[#4338CA] rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      3
                    </div>
                    <div className="flex flex-col items-center text-center space-y-3 mt-2">
                      <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                        <ShieldCheck className="w-8 h-8 text-purple-600" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">Agrega Productos</h3>
                      <p className="text-sm text-slate-600">
                        Selecciona tus productos favoritos y agrégalos al carrito
                      </p>
                    </div>
                  </div>
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-8 transform -translate-y-1/2 z-20">
                    <ArrowRight className="w-8 h-8 text-blue-500" />
                  </div>
                </div>

                {/* Paso 4: Pago inicial */}
                <div className="relative group">
                  <div className="relative z-10 bg-white rounded-2xl border-2 border-[#EEF2FF] p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                    <div className="absolute -top-4 -left-4 w-12 h-12 bg-gradient-to-br from-[#4F46E5] to-[#4338CA] rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      4
                    </div>
                    <div className="flex flex-col items-center text-center space-y-3 mt-2">
                      <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center">
                        <PiggyBank className="w-8 h-8 text-yellow-600" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">Paga el 30%</h3>
                      <p className="text-sm text-slate-600">
                        Solo paga el 30% inicial con tu tarjeta, nosotros financiamos el resto
                      </p>
                    </div>
                  </div>
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-8 transform -translate-y-1/2 z-20">
                    <ArrowRight className="w-8 h-8 text-blue-500" />
                  </div>
                </div>

                {/* Paso 5: Recibe tu pedido */}
                <div className="relative group">
                  <div className="relative z-10 bg-white rounded-2xl border-2 border-[#EEF2FF] p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                    <div className="absolute -top-4 -left-4 w-12 h-12 bg-gradient-to-br from-[#4F46E5] to-[#4338CA] rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      5
                    </div>
                    <div className="flex flex-col items-center text-center space-y-3 mt-2">
                      <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center">
                        <Target className="w-8 h-8 text-orange-600" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">Recibe tu Pedido</h3>
                      <p className="text-sm text-slate-600">
                        Rastrea tu pedido en tiempo real y recíbelo en tu ubicación
                      </p>
                    </div>
                  </div>
                  <div className="hidden md:block absolute top-1/2 -right-4 w-8 h-8 transform -translate-y-1/2 z-20">
                    <ArrowRight className="w-8 h-8 text-blue-500" />
                  </div>
                </div>

                {/* Paso 6: Paga cuotas */}
                <div className="relative group">
                  <div className="relative z-10 bg-white rounded-2xl border-2 border-[#EEF2FF] p-6 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                    <div className="absolute -top-4 -left-4 w-12 h-12 bg-gradient-to-br from-[#4F46E5] to-[#4338CA] rounded-full flex items-center justify-center text-white font-bold text-lg shadow-lg">
                      6
                    </div>
                    <div className="flex flex-col items-center text-center space-y-3 mt-2">
                      <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="w-8 h-8 text-emerald-600" />
                      </div>
                      <h3 className="text-lg font-bold text-slate-900">Paga Cuotas</h3>
                      <p className="text-sm text-slate-600">
                        Paga el 70% restante en cuotas cómodas desde tu wallet
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Detalles adicionales con tarjetas informativas */}
            <div className="grid gap-6 md:grid-cols-3 mt-12">
              <Card className="border-2 border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-gray-900 to-gray-800 rounded-lg flex items-center justify-center">
                    <Smartphone className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">100% Digital</h3>
                  <p className="text-slate-600">
                    Todo el proceso se realiza desde tu celular o computadora. Sin papeleos ni visitas a oficinas.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-2 border-green-100 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-600 to-emerald-600 rounded-lg flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">Aprobación Rápida</h3>
                  <p className="text-slate-600">
                    Recibe respuesta en menos de 24 horas. Nuestro sistema evalúa tu perfil automáticamente.
                  </p>
                </CardContent>
              </Card>

              <Card className="border-2 border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardContent className="p-6 space-y-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                    <HandCoins className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">Sin Historial Crediticio</h3>
                  <p className="text-slate-600">
                    No necesitas historial crediticio previo. Construye tu reputación financiera con nosotros.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="grid gap-6 lg:grid-cols-3">
            {beneficiaries.map((beneficiary) => (
              <Card key={beneficiary.title} className="border-slate-200 shadow-sm">
                <CardContent className="space-y-4 p-6">
                  <beneficiary.icon className="h-10 w-10 text-gray-900" />
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold text-slate-900">{beneficiary.title}</h3>
                    <p className="text-sm text-slate-600">{beneficiary.detail}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </section>

          <section className="grid gap-6 lg:grid-cols-2">
            <Card className="border-slate-200 shadow-sm">
              <CardContent className="space-y-4 p-6">
                <div className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                  Beneficios sociales y económicos
                </div>
                <h3 className="text-2xl font-semibold text-slate-900">
                  Inclusión financiera en contextos de baja bancarización
                </h3>
                <p className="text-slate-600">
                  En Bolivia y gran parte de Latinoamérica, la población económicamente activa enfrenta barreras para
                  acceder a créditos formales. CrediLink reduce la fricción con procesos 100% digitales, alianzas con
                  fintech y comercios locales, y criterios de riesgo adaptados a la realidad de los trabajadores
                  independientes.
                </p>
                <ul className="space-y-2 text-sm text-slate-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="mt-0.5 h-4 w-4 text-green-600" />
                    Anticipos accesibles que desbloquean el resto del financiamiento.
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="mt-0.5 h-4 w-4 text-green-600" />
                    Educación financiera integrada para fomentar pagos puntuales.
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="mt-0.5 h-4 w-4 text-green-600" />
                    Comercios reducen ventas perdidas y generan fidelización.
                  </li>
                </ul>
              </CardContent>
            </Card>

            <Card className="border-slate-200 shadow-sm">
              <CardContent className="space-y-4 p-6">
                <div className="inline-flex items-center rounded-full bg-yellow-100 px-3 py-1 text-xs font-semibold text-yellow-700">
                  Impacto esperado
                </div>
                <h3 className="text-2xl font-semibold text-slate-900">Métricas clave del MVP</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">Solicitudes pre-aprobadas</p>
                    <span className="text-xl font-semibold text-slate-900">80%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">Clientes nuevos bancarizados</p>
                    <span className="text-xl font-semibold text-slate-900">+2,5k</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">Incremento promedio en ventas</p>
                    <span className="text-xl font-semibold text-slate-900">+35%</span>
                  </div>
                </div>
                <Button className="w-full bg-gray-900 text-white hover:bg-gray-800">
                  Solicitar alianza
                  <HandCoins className="ml-2 h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          </section>

          <section className="rounded-3xl bg-gradient-to-r from-gray-900 to-gray-800 p-8 text-white">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-3">
                <p className="text-sm font-semibold text-gray-300">Siguiente paso</p>
                <h2 className="text-3xl font-bold">
                  ¿Listo para llevar CrediLink a tu tienda o ecosistema educativo?
                </h2>
                <p className="text-white/80">
                  Reutilizaremos este proyecto para el MVP 2024: arquitectura modular, componentes reutilizables y
                  narrativa centrada en inclusión financiera.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button className="bg-white text-slate-900 hover:bg-white/90">
                  Unirme como tienda
                  <Target className="ml-2 h-4 w-4" />
                </Button>
                <Button variant="outline" className="border-white text-white hover:bg-white/10">
                  Sumarte como institución
                  <Building className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}