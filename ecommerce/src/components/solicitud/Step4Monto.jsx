import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { DollarSign } from 'lucide-react';

const Step4Monto = ({ formData, handleChange, prevStep, submitForm, isSubmitting }) => {
    const handleSubmit = (e) => {
        e.preventDefault();

        const monto = parseFloat(formData.montoSolicitado);

        if (!formData.montoSolicitado || monto <= 0) {
            alert('Por favor ingresa un monto válido mayor a 0');
            return;
        }

        if (monto < 100) {
            alert('El monto mínimo de financiamiento es de $100 USD');
            return;
        }

        if (monto > 50000) {
            alert('El monto máximo de financiamiento es de $50,000 USD');
            return;
        }

        submitForm();
    };

    return (
        <div className="space-y-6">
            <h2 className="text-xl font-semibold mb-4">Monto de Financiamiento</h2>

            {/* Monto Solicitado */}
            <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                    ¿Cuánto deseas financiar? <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <Input
                        type="number"
                        value={formData.montoSolicitado || ''}
                        onChange={(e) => handleChange('root', 'montoSolicitado', e.target.value)}
                        placeholder="Ej: 5000"
                        min="100"
                        max="50000"
                        step="100"
                        required
                        className="pl-10"
                    />
                </div>
                <p className="text-xs text-gray-500">
                    Monto mínimo: $100 USD | Monto máximo: $50,000 USD
                </p>
            </div>

            {/* Información adicional */}
            {formData.montoSolicitado && parseFloat(formData.montoSolicitado) >= 100 && (
                <div className="bg-green-50 border border-green-200 p-4 rounded-md">
                    <p className="text-sm text-green-800 font-medium">
                        💰 Monto solicitado: ${parseFloat(formData.montoSolicitado).toLocaleString('en-US')} USD
                    </p>
                    <p className="text-xs text-green-700 mt-1">
                        Tu solicitud será revisada por nuestro equipo en las próximas 24-48 horas.
                    </p>
                </div>
            )}

            {/* Términos y condiciones */}
            <div className="bg-blue-50 border border-blue-200 p-4 rounded-md">
                <p className="text-sm text-blue-800 font-medium mb-2">
                    📋 Términos y Condiciones
                </p>
                <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
                    <li>Revisaremos tu historial crediticio</li>
                    <li>Procesaremos tus datos personales de forma segura</li>
                    <li>Recibirás una respuesta en 24-48 horas hábiles</li>
                    <li>La aprobación está sujeta a evaluación crediticia</li>
                </ul>
            </div>

            {/* Botones de navegación */}
            <div className="flex justify-between pt-4 gap-4">
                <Button
                    type="button"
                    variant="outline"
                    onClick={prevStep}
                    disabled={isSubmitting}
                    className="flex-1"
                >
                    Atrás
                </Button>
                <Button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold"
                >
                    {isSubmitting ? (
                        <>
                            <span className="animate-spin mr-2">⏳</span>
                            Enviando...
                        </>
                    ) : (
                        <>
                            ✓ Enviar Solicitud
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
};

export default Step4Monto;
