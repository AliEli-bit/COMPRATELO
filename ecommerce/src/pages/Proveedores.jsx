import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { useProveedores } from "../hooks/useProveedores";
import { useState } from "react";
import { Store } from "lucide-react";
import ProveedorHeader from "../components/layout/ProveedorHeader";

const Proveedores = () => {
  const { proveedores, loading, error } = useProveedores();
  const navigate = useNavigate();
  const [imageErrors, setImageErrors] = useState({});

  const handleNavigateToProducts = (proveedor) => {
    console.log('Navegando a productos del proveedor:', proveedor);
    navigate(`/products?proveedorId=${proveedor._id}`);
  };

  const handleImageError = (proveedorId) => {
    setImageErrors(prev => ({
      ...prev,
      [proveedorId]: true
    }));
  };

  const handleImageLoad = (proveedorId) => {
    setImageErrors(prev => ({
      ...prev,
      [proveedorId]: false
    }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50/50">
      {/* Header mejorado */}
      <ProveedorHeader title="Tiendas Afiliadas" />

      {/* Main Content */}
      <div className="px-4 py-6 mt-16">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
            </div>
          ) : error ? (
            <div className="text-center text-red-500 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm p-8">
              <p className="text-xl mb-4">{error}</p>
              <Button
                onClick={() => window.location.reload()}
                className="bg-gradient-to-r from-gray-900 to-gray-800 hover:from-gray-800 hover:to-gray-700 text-white"
              >
                Reintentar
              </Button>
            </div>
          ) : proveedores.length === 0 ? (
            <div className="text-center py-12 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm">
              <Store className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-xl text-gray-600 mb-2">No hay tiendas afiliadas disponibles</p>
              <p className="text-sm text-gray-500">Pronto agregaremos más tiendas a nuestra plataforma</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {proveedores.map((prov) => (
                <div
                  key={prov._id}
                  className="bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-100 transition-all duration-300 overflow-hidden group cursor-pointer transform hover:-translate-y-1 focus:outline-none active:outline-none"
                  onClick={() => handleNavigateToProducts(prov)}
                >
                  {/* Contenedor de imagen mejorado - MÁS COMPACTO */}
                  <div className="relative w-full h-40 overflow-hidden">
                    {prov.imagenes && prov.imagenes.length > 0 && !imageErrors[prov._id] ? (
                      <>
                        <img
                          src={prov.imagenes[0].url}
                          alt={prov.nombre}
                          className="w-full h-full object-contain bg-white transition-all duration-500 group-hover:scale-105"
                          onError={() => handleImageError(prov._id)}
                          onLoad={() => handleImageLoad(prov._id)}
                          loading="lazy"
                        />
                        {/* Overlay sutil en hover */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      </>
                    ) : (
                      /* Placeholder mejorado */
                      <div className="w-full h-full bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 flex flex-col items-center justify-center text-gray-500 relative">
                        {/* Patrón de fondo decorativo */}
                        <div className="absolute inset-0 opacity-5">
                          <div className="absolute top-4 left-4 w-8 h-8 border-2 border-gray-300 rounded-full"></div>
                          <div className="absolute top-8 right-6 w-4 h-4 bg-gray-200 rounded-full"></div>
                          <div className="absolute bottom-6 left-8 w-6 h-6 border-2 border-gray-300 rounded-full"></div>
                          <div className="absolute bottom-4 right-4 w-3 h-3 bg-gray-200 rounded-full"></div>
                        </div>

                        {/* Icono principal */}
                        <div className="relative z-10 flex flex-col items-center">
                          <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-3 shadow-sm">
                            <Store className="w-8 h-8 text-gray-400" />
                          </div>
                          <span className="text-sm font-medium text-gray-600">
                            {prov.nombre}
                          </span>
                          <span className="text-xs text-gray-400 mt-1">
                            Logo no disponible
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Contenido de la tarjeta - MÁS COMPACTO */}
                  <div className="p-4">
                    {/* Nombre del proveedor */}
                    <h2 className="text-base font-bold text-gray-900 text-center mb-2 line-clamp-1">
                      {prov.nombre}
                    </h2>

                    {/* Tipo de servicio con badge */}
                    <div className="flex justify-center mb-2">
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r from-gray-100 to-gray-200 text-gray-900 border border-gray-300">
                        {prov.tipoServicio || 'Tienda afiliada'}
                      </span>
                    </div>

                    {/* Información adicional */}
                    <div className="text-xs text-gray-500 text-center mb-3 space-y-1">
                      {prov.representante?.nombre && (
                        <div className="flex items-center justify-center gap-1">
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                          </svg>
                          <span>{prov.representante.nombre}</span>
                        </div>
                      )}
                      {prov.telefono && (
                        <div className="flex items-center justify-center gap-1">
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                          </svg>
                          <span>{prov.telefono}</span>
                        </div>
                      )}
                    </div>

                    {/* Descripción */}
                    <p className="text-xs text-gray-600 text-center mb-3 line-clamp-2 min-h-[2rem]">
                      {prov.descripcion || 'Tienda afiliada de CrediLink. Productos disponibles con financiamiento flexible.'}
                    </p>

                    {/* Botón de acción mejorado */}
                    <button
                      className={`w-full py-2 px-4 rounded-lg text-sm font-semibold transition-all duration-200 transform hover:scale-105 focus:outline-none ${prov.estado === 'rechazado'
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'bg-gradient-to-r from-gray-900 to-gray-800 hover:from-gray-800 hover:to-gray-700 text-white'
                        }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (prov.estado !== 'rechazado') {
                          handleNavigateToProducts(prov);
                        }
                      }}
                      disabled={prov.estado === 'rechazado'}
                    >
                      {prov.estado === 'rechazado' ? (
                        <span className="flex items-center justify-center gap-1">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.368zm1.414-1.414L6.524 5.11a6 6 0 018.367 8.367zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" />
                          </svg>
                          No disponible
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-1">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                          </svg>
                          Ver productos
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Proveedores;