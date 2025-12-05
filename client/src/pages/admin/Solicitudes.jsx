import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    CircularProgress,
    Pagination
} from '@mui/material';
import {
    Search,
    Eye,
    CheckCircle,
    XCircle,
    AlertCircle,
    Filter,
    CreditCard,
    User,
    Briefcase,
    DollarSign,
    Calendar
} from 'lucide-react';
import axios from 'axios';

const Solicitudes = () => {
    const [solicitudes, setSolicitudes] = useState([]);
    const [filteredSolicitudes, setFilteredSolicitudes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSolicitud, setSelectedSolicitud] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [creditLimit, setCreditLimit] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [page, setPage] = useState(1);
    const rowsPerPage = 10;

    const fetchSolicitudes = async () => {
        try {
            setLoading(true);
            const response = await axios.get('/api/solicitudes');
            setSolicitudes(response.data);
            setFilteredSolicitudes(response.data);
        } catch (error) {
            console.error('Error fetching solicitudes:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSolicitudes();
    }, []);

    useEffect(() => {
        const filtered = solicitudes.filter(solicitud =>
            solicitud.datosPersonales.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            solicitud.datosPersonales.carneIdentidad.includes(searchTerm)
        );
        setFilteredSolicitudes(filtered);
        setPage(1);
    }, [searchTerm, solicitudes]);

    const handleStatusChange = async (id, newStatus) => {
        try {
            const payload = { estado: newStatus };
            if (newStatus === 'APROBADO') {
                if (!creditLimit) {
                    alert('Por favor ingrese un límite de crédito');
                    return;
                }
                payload.limiteCredito = parseFloat(creditLimit);
            }

            await axios.put(`/api/solicitudes/${id}/estado`, payload);
            fetchSolicitudes();
            setOpenDialog(false);
            setCreditLimit('');
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const handleViewDetails = (solicitud) => {
        setSelectedSolicitud(solicitud);
        setCreditLimit(solicitud.montoSolicitado.toString());
        setOpenDialog(true);
    };

    const getStatusBadge = (status) => {
        const styles = {
            APROBADO: 'bg-green-100 text-green-800 border-green-200',
            RECHAZADO: 'bg-red-100 text-red-800 border-red-200',
            PENDIENTE: 'bg-yellow-100 text-yellow-800 border-yellow-200',
            default: 'bg-gray-100 text-gray-800 border-gray-200'
        };

        const style = styles[status] || styles.default;

        return (
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${style} inline-flex items-center gap-1`}>
                {status === 'APROBADO' && <CheckCircle className="w-3 h-3" />}
                {status === 'RECHAZADO' && <XCircle className="w-3 h-3" />}
                {status === 'PENDIENTE' && <AlertCircle className="w-3 h-3" />}
                {status}
            </span>
        );
    };

    // Pagination logic
    const indexOfLastRow = page * rowsPerPage;
    const indexOfFirstRow = indexOfLastRow - rowsPerPage;
    const currentRows = filteredSolicitudes.slice(indexOfFirstRow, indexOfLastRow);

    if (loading) return (
        <div className="flex justify-center items-center min-h-screen bg-gray-50">
            <CircularProgress size={40} className="text-blue-600" />
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Solicitudes de Crédito</h1>
                        <p className="text-gray-500 mt-1">Gestiona y evalúa las solicitudes de crédito de los usuarios.</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white p-2 rounded-lg shadow-sm border border-gray-200 w-full md:w-auto">
                        <Search className="w-5 h-5 text-gray-400 ml-2" />
                        <input
                            type="text"
                            placeholder="Buscar por nombre o ID..."
                            className="bg-transparent border-none focus:outline-none text-sm w-full md:w-64 text-gray-700 placeholder-gray-400"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Table Card */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-gray-50 border-b border-gray-200">
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Usuario</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Monto Solicitado</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Fecha</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Estado</th>
                                    <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {currentRows.length > 0 ? (
                                    currentRows.map((solicitud) => (
                                        <tr key={solicitud._id} className="hover:bg-gray-50 transition-colors duration-150">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">
                                                        {solicitud.datosPersonales.nombre.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900">{solicitud.datosPersonales.nombre}</p>
                                                        <p className="text-xs text-gray-500">ID: {solicitud.datosPersonales.carneIdentidad}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center text-gray-900 font-medium">
                                                    <DollarSign className="w-4 h-4 text-gray-400 mr-1" />
                                                    {solicitud.montoSolicitado.toLocaleString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center text-gray-500 text-sm">
                                                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                                    {new Date(solicitud.createdAt).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                {getStatusBadge(solicitud.estado)}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button
                                                    onClick={() => handleViewDetails(solicitud)}
                                                    className="inline-flex items-center justify-center p-2 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                                                    title="Ver detalles"
                                                >
                                                    <Eye className="w-5 h-5" />
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colspan="5" className="px-6 py-12 text-center text-gray-500">
                                            No se encontraron solicitudes que coincidan con tu búsqueda.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="px-6 py-4 border-t border-gray-200 flex justify-between items-center bg-gray-50">
                        <span className="text-sm text-gray-500">
                            Mostrando {indexOfFirstRow + 1} a {Math.min(indexOfLastRow, filteredSolicitudes.length)} de {filteredSolicitudes.length} resultados
                        </span>
                        <Pagination
                            count={Math.ceil(filteredSolicitudes.length / rowsPerPage)}
                            page={page}
                            onChange={(e, v) => setPage(v)}
                            color="primary"
                            size="small"
                        />
                    </div>
                </div>
            </div>

            {/* Detail Dialog */}
            <Dialog
                open={openDialog}
                onClose={() => setOpenDialog(false)}
                maxWidth="md"
                fullWidth
                PaperProps={{
                    style: { borderRadius: '16px', padding: '16px' }
                }}
            >
                <DialogTitle className="border-b border-gray-100 pb-4 mb-4">
                    <div className="flex items-center justify-between">
                        <span className="text-xl font-bold text-gray-900">Detalles de la Solicitud</span>
                        {selectedSolicitud && getStatusBadge(selectedSolicitud.estado)}
                    </div>
                </DialogTitle>
                <DialogContent>
                    {selectedSolicitud && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Datos Personales */}
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <div className="flex items-center gap-2 mb-3 text-blue-600">
                                        <User className="w-5 h-5" />
                                        <h3 className="font-semibold">Datos Personales</h3>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <p className="flex justify-between"><span className="text-gray-500">Nombre:</span> <span className="font-medium text-gray-900">{selectedSolicitud.datosPersonales.nombre}</span></p>
                                        <p className="flex justify-between"><span className="text-gray-500">ID:</span> <span className="font-medium text-gray-900">{selectedSolicitud.datosPersonales.carneIdentidad}</span></p>
                                    </div>
                                </div>

                                {/* Situación Laboral */}
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <div className="flex items-center gap-2 mb-3 text-blue-600">
                                        <Briefcase className="w-5 h-5" />
                                        <h3 className="font-semibold">Situación Laboral</h3>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <p className="flex justify-between"><span className="text-gray-500">Tipo:</span> <span className="font-medium text-gray-900">{selectedSolicitud.situacionLaboral.tipo}</span></p>
                                        <p className="flex justify-between"><span className="text-gray-500">Ingreso Mensual:</span> <span className="font-medium text-gray-900">${selectedSolicitud.situacionLaboral.ingresoMensual}</span></p>
                                        <p className="flex justify-between"><span className="text-gray-500">Antigüedad:</span> <span className="font-medium text-gray-900">{selectedSolicitud.situacionLaboral.antiguedad}</span></p>
                                    </div>
                                </div>

                                {/* Finanzas */}
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                                    <div className="flex items-center gap-2 mb-3 text-blue-600">
                                        <CreditCard className="w-5 h-5" />
                                        <h3 className="font-semibold">Estabilidad Financiera</h3>
                                    </div>
                                    <div className="space-y-2 text-sm">
                                        <p className="flex justify-between"><span className="text-gray-500">¿Tiene Deudas?</span> <span className={`font-medium ${selectedSolicitud.estabilidadFinanciera.tieneDeudas ? 'text-red-600' : 'text-green-600'}`}>{selectedSolicitud.estabilidadFinanciera.tieneDeudas ? 'Sí' : 'No'}</span></p>
                                        {selectedSolicitud.estabilidadFinanciera.tieneDeudas && (
                                            <p className="flex justify-between"><span className="text-gray-500">Monto Deuda:</span> <span className="font-medium text-gray-900">${selectedSolicitud.estabilidadFinanciera.montoDeuda}</span></p>
                                        )}
                                        <p className="flex justify-between"><span className="text-gray-500">Dependientes:</span> <span className="font-medium text-gray-900">{selectedSolicitud.estabilidadFinanciera.personasDependientes}</span></p>
                                    </div>
                                </div>

                                {/* Solicitud */}
                                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                    <div className="flex items-center gap-2 mb-3 text-blue-700">
                                        <DollarSign className="w-5 h-5" />
                                        <h3 className="font-semibold">Detalle del Crédito</h3>
                                    </div>
                                    <div className="text-center py-2">
                                        <p className="text-sm text-blue-600 mb-1">Monto Solicitado</p>
                                        <p className="text-3xl font-bold text-blue-800">${selectedSolicitud.montoSolicitado.toLocaleString()}</p>
                                    </div>
                                </div>
                            </div>

                            {selectedSolicitud.estado === 'PENDIENTE' && (
                                <div className="mt-6 pt-6 border-t border-gray-100">
                                    <h4 className="text-sm font-semibold text-gray-900 mb-4">Evaluación de Crédito</h4>
                                    <TextField
                                        label="Límite de Crédito Aprobado ($)"
                                        type="number"
                                        fullWidth
                                        variant="outlined"
                                        value={creditLimit}
                                        onChange={(e) => setCreditLimit(e.target.value)}
                                        helperText="Ingrese el monto final a aprobar para la Wallet del usuario"
                                        InputProps={{
                                            startAdornment: <span className="text-gray-500 mr-2">$</span>
                                        }}
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
                <DialogActions className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-xl">
                    <Button onClick={() => setOpenDialog(false)} className="text-gray-600 hover:bg-gray-100">
                        Cerrar
                    </Button>
                    {selectedSolicitud?.estado === 'PENDIENTE' && (
                        <>
                            <Button
                                onClick={() => handleStatusChange(selectedSolicitud._id, 'RECHAZADO')}
                                color="error"
                                variant="outlined"
                                startIcon={<XCircle className="w-4 h-4" />}
                            >
                                Rechazar
                            </Button>
                            <Button
                                onClick={() => handleStatusChange(selectedSolicitud._id, 'APROBADO')}
                                color="primary"
                                variant="contained"
                                disabled={!creditLimit}
                                startIcon={<CheckCircle className="w-4 h-4" />}
                                sx={{ bgcolor: '#2563EB', '&:hover': { bgcolor: '#1d4ed8' } }}
                            >
                                Aprobar Solicitud
                            </Button>
                        </>
                    )}
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default Solicitudes;
