import { useNavigate, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { Home, Store, Wallet, CreditCard, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import api from "../../lib/api.js";

const ProveedorHeader = ({ title = "Mi Wallet", showTitle = true }) => {
  const navigate = useNavigate();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');

      setIsAuthenticated(!!token);
      if (userData) {
        try {
          setUser(JSON.parse(userData));
        } catch (e) {
          console.error('Error parsing user data:', e);
        }
      }

      // Obtener información de la wallet si está autenticado
      if (token) {
        try {
          const response = await api.get('/wallet/mi-wallet');
          setWallet(response.data);
        } catch (error) {
          // Si no tiene wallet o no está autenticado, wallet será null
          setWallet(null);
        }
      } else {
        setWallet(null);
      }
    };

    checkAuth();

    // Escuchar cambios en localStorage
    window.addEventListener('storage', checkAuth);
    const interval = setInterval(checkAuth, 5000); // Verificar cada 5 segundos

    return () => {
      window.removeEventListener('storage', checkAuth);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsAuthenticated(false);
    setUser(null);
    navigate('/');
  };

  return (
    <header className="bg-white/80 backdrop-blur-sm shadow-sm fixed top-0 left-0 right-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Left section - Logo and Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => title === "Mi Wallet" ? navigate('/proveedores') : navigate('/')}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
            title={title === "Mi Wallet" ? "Volver a proveedores" : "Volver al inicio"}
          >
            <Home className="w-6 h-6 text-gray-900" />
          </button>

          {showTitle && (
            <div className="flex items-center gap-3">
              {title === "Mi Wallet" ? (
                <Wallet className="w-6 h-6 text-gray-900" />
              ) : (
                <Store className="w-6 h-6 text-gray-900" />
              )}
              <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                {title}
              </h1>
            </div>
          )}

          {!showTitle && (
            <Link to="/" className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-2 rounded-lg">
                <CreditCard className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                CrediLink
              </span>
            </Link>
          )}
        </div>

        {/* Right section - Actions */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <>
              {/* User info */}
              {user && (
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg">
                  <User className="w-4 h-4 text-gray-900" />
                  <span className="text-sm font-medium text-gray-900">
                    {user.nombre || user.email || 'Usuario'}
                  </span>
                </div>
              )}

              {/* Navigation buttons */}
              {title !== "Mi Wallet" && (
                <Button
                  onClick={() => navigate('/mi-wallet')}
                  variant="outline"
                  className="flex items-center gap-2 border-gray-200 text-gray-900 hover:bg-gray-50"
                >
                  <Wallet className="w-5 h-5" />
                  Mi Wallet
                </Button>
              )}

              {title === "Mi Wallet" && (
                <Button
                  onClick={() => navigate('/proveedores')}
                  variant="outline"
                  className="flex items-center gap-2 border-gray-200 text-gray-700 hover:bg-gray-50"
                >
                  <Store className="w-5 h-5" />
                  Tiendas
                </Button>
              )}

              {/* Botón Solicitar Crédito - solo mostrar si NO tiene crédito activo */}
              {title !== "Mi Wallet" && (!wallet || wallet.credit_status !== 'ACTIVE') && (
                <Button
                  onClick={() => navigate('/solicitud-credito')}
                  className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white flex items-center gap-2 shadow-lg"
                >
                  <CreditCard className="w-5 h-5" />
                  Solicitar Crédito
                </Button>
              )}

              {/* Mensaje si tiene crédito activo */}
              {title !== "Mi Wallet" && wallet && wallet.credit_status === 'ACTIVE' && (
                <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-lg border border-green-200">
                  <span className="text-sm text-green-700 font-medium">
                    Línea de crédito activa
                  </span>
                </div>
              )}

              {/* Logout button */}
              <Button
                onClick={handleLogout}
                variant="ghost"
                className="flex items-center gap-2 text-gray-600 hover:text-red-600 hover:bg-red-50"
                title="Cerrar sesión"
              >
                <LogOut className="w-5 h-5" />
                <span className="hidden md:inline">Salir</span>
              </Button>
            </>
          ) : (
            <>
              <Button
                onClick={() => navigate('/login')}
                variant="ghost"
                className="text-gray-600 hover:text-gray-900"
              >
                Iniciar sesión
              </Button>
              <Button
                onClick={() => navigate('/register')}
                className="bg-gradient-to-r from-gray-900 to-gray-800 hover:from-gray-800 hover:to-gray-700 text-white flex items-center gap-2"
              >
                Registrarse
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default ProveedorHeader;

