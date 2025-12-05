import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const Step2Laboral = ({ formData, handleChange, nextStep, prevStep }) => {
    const handleSubmit = (e) => {
        e.preventDefault();
        const { tipo, ingresoMensual, antiguedad } = formData.situacionLaboral;

        if (!tipo || !ingresoMensual || !antiguedad) {
            alert('Por favor completa todos los campos requeridos');
            return;
        }

        // Validar campos condicionales
        if (tipo === 'Asalariado' && !formData.situacionLaboral.empresa) {
            alert('Por favor ingresa el nombre de la empresa');
            return;
        }

        if (tipo === 'Independiente' && !formData.situacionLaboral.descripcionActividad) {
            alert('Por favor describe tu actividad');
            return;
        }

        nextStep();
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">Situación Laboral</h2>

            {/* Tipo de Empleo */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                    Tipo de Empleo <span className="text-red-500">*</span>
                </label>
                <select
                    value={formData.situacionLaboral.tipo || ''}
                    onChange={(e) => handleChange('situacionLaboral', 'tipo', e.target.value)}
                    className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                >
                    <option value="">Selecciona tu situación</option>
                    <option value="Asalariado">Asalariado</option>
                    <option value="Independiente">Independiente</option>
                    <option value="Otro">Otro</option>
                </select>
            </div>

            {/* Campo condicional: Nombre de la Empresa */}
            {formData.situacionLaboral.tipo === 'Asalariado' && (
                <div className="space-y-2 animate-in fade-in duration-200">
                    <label className="text-sm font-medium text-gray-700">
                        Nombre de la Empresa <span className="text-red-500">*</span>
                    </label>
                    <Input
                        value={formData.situacionLaboral.empresa || ''}
                        onChange={(e) => handleChange('situacionLaboral', 'empresa', e.target.value)}
                        placeholder="Ej: Empresa S.A."
                        required
                    />
                </div>
            )}

            {/* Campo condicional: Descripción de Actividad */}
            {formData.situacionLaboral.tipo === 'Independiente' && (
                <div className="space-y-2 animate-in fade-in duration-200">
                    <label className="text-sm font-medium text-gray-700">
                        Descripción de Actividad <span className="text-red-500">*</span>
                    </label>
                    <Input
                        value={formData.situacionLaboral.descripcionActividad || ''}
                        onChange={(e) => handleChange('situacionLaboral', 'descripcionActividad', e.target.value)}
                        placeholder="Ej: Diseñador gráfico freelance"
                        required
                    />
                </div>
            )}

            {/* Ingreso Mensual */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                    Ingreso Mensual <span className="text-red-500">*</span>
                </label>
                <select
                    value={formData.situacionLaboral.ingresoMensual || ''}
                    onChange={(e) => handleChange('situacionLaboral', 'ingresoMensual', e.target.value)}
                    className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                >
                    <option value="">Selecciona rango de ingresos</option>
                    <option value="0-500">$0 - $500 USD</option>
                    <option value="501-1000">$501 - $1,000 USD</option>
                    <option value="1001-2000">$1,001 - $2,000 USD</option>
                    <option value="2001-3000">$2,001 - $3,000 USD</option>
                    <option value="3000+">Más de $3,000 USD</option>
                </select>
            </div>

            {/* Antigüedad Laboral */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                    Antigüedad Laboral <span className="text-red-500">*</span>
                </label>
                <select
                    value={formData.situacionLaboral.antiguedad || ''}
                    onChange={(e) => handleChange('situacionLaboral', 'antiguedad', e.target.value)}
                    className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                >
                    <option value="">Selecciona tiempo trabajando</option>
                    <option value="Menos de 1 año">Menos de 1 año</option>
                    <option value="1-3 años">1 - 3 años</option>
                    <option value="3-5 años">3 - 5 años</option>
                    <option value="Más de 5 años">Más de 5 años</option>
                </select>
            </div>

            {/* Botones de navegación */}
            <div className="flex justify-between pt-4 gap-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    className="flex-1"
                >
                    Atrás
                </Button>
                <Button
                    type="button"
                    onClick={handleSubmit}
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                    Siguiente
                </Button>
            </div>
        </div>
    );
};

export default Step2Laboral;
