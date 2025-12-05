import { Link } from "react-router-dom";
import { CreditCard, Menu, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="border-b border-gray-100 bg-white sticky top-0 z-50">
      <div className="container flex h-16 items-center justify-between px-6 md:px-8 mx-auto max-w-7xl">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="bg-black p-1.5 rounded-lg">
            <CreditCard className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900">
            CrediLink
          </span>
        </Link>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors">
            Inicio
          </Link>
          <button
            onClick={() => {
              const element = document.getElementById('como-funciona');
              if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            Cómo funciona
          </button>
          <button
            onClick={() => {
              const element = document.getElementById('beneficios');
              if (element) {
                element.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors"
          >
            Beneficios
          </button>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Link to="/donde-comprar">
            <Button variant="ghost" size="icon" className="text-gray-600 hover:text-gray-900 hover:bg-gray-50">
              <ShoppingCart className="h-5 w-5" />
              <span className="sr-only">Donde comprar</span>
            </Button>
          </Link>

          <div className="hidden md:flex items-center gap-2">
            <Link to="/login">
              <Button variant="ghost" className="text-gray-600 hover:text-gray-900 hover:bg-gray-50 text-sm">
                Iniciar sesión
              </Button>
            </Link>
            <Link to="/register">
              <Button className="bg-black hover:bg-gray-800 text-white text-sm px-4">
                Registrarse
              </Button>
            </Link>
          </div>

          <Button variant="ghost" size="icon" className="md:hidden text-gray-600">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Abrir menú</span>
          </Button>
        </div>
      </div>
    </header>
  );
}