import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const Step3Financiera = ({ formData, handleChange, nextStep, prevStep }) => {
    const handleSubmit = (e) => {
        e.preventDefault();

        const { tieneDeudas, montoDeuda, personasDependientes } = formData.estabilidadFinanciera;

        if (tieneDeudas && !montoDeuda) {
            alert('Por favor indica cuánto pagas mensualmente por tus deudas');
            return;
        }

        if (personasDependientes === null || personasDependientes === undefined) {
            alert('Por favor indica el número de personas dependientes');
            return;
        }

        nextStep();
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">Estabilidad Financiera</h2>

            {/* ¿Tienes deudas? */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                    ¿Tienes deudas actualmente? <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-4">
                    <Button
                        variant={formData.estabilidadFinanciera.tieneDeudas ? "default" : "outline"}
                        onClick={() => handleChange('estabilidadFinanciera', 'tieneDeudas', true)}
                        type="button"
                        className={formData.estabilidadFinanciera.tieneDeudas ? "bg-blue-600 hover:bg-blue-700" : ""}
                    >
                        Sí
                    </Button>
                    <Button
                        variant={!formData.estabilidadFinanciera.tieneDeudas ? "default" : "outline"}
                        onClick={() => handleChange('estabilidadFinanciera', 'tieneDeudas', false)}
                        type="button"
                        className={!formData.estabilidadFinanciera.tieneDeudas ? "bg-blue-600 hover:bg-blue-700" : ""}
                    >
                        No
                    </Button>
                </div>
            </div>

            {/* Monto de deuda mensual (condicional) */}
            {formData.estabilidadFinanciera.tieneDeudas && (
                <div className="space-y-2 animate-in fade-in duration-200">
                    <label className="text-sm font-medium text-gray-700">
                        ¿Cuánto pagas al mes? <span className="text-red-500">*</span>
                    </label>
                    <select
                        value={formData.estabilidadFinanciera.montoDeuda || ''}
                        onChange={(e) => handleChange('estabilidadFinanciera', 'montoDeuda', e.target.value)}
                        className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                    >
                        <option value="">Selecciona monto mensual</option>
                        <option value="0-100">$0 - $100 USD</option>
                        <option value="101-300">$101 - $300 USD</option>
                        <option value="301-500">$301 - $500 USD</option>
                        <option value="501-1000">$501 - $1,000 USD</option>
                        <option value="1000+">Más de $1,000 USD</option>
                    </select>
                </div>
            )}

            {/* Personas Dependientes */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                    Personas Dependientes <span className="text-red-500">*</span>
                </label>
                <select
                    value={formData.estabilidadFinanciera.personasDependientes ?? ''}
                    onChange={(e) => handleChange('estabilidadFinanciera', 'personasDependientes', parseInt(e.target.value))}
                    className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                >
                    <option value="">Selecciona número de personas</option>
                    <option value="0">0 (Ninguna)</option>
                    <option value="1">1 persona</option>
                    <option value="2">2 personas</option>
                    <option value="3">3 personas</option>
                    <option value="4">4 personas</option>
                    <option value="5">5 o más personas</option>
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

export default Step3Financiera;
