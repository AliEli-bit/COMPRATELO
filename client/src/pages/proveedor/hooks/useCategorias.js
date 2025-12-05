import { useState, useEffect } from 'react';
import axios from '../../../config/axios';

export const useCategorias = (proveedorId) => {
    const [categorias, setCategorias] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCategorias = async () => {
        if (!proveedorId) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const response = await axios.get(`/categorias/proveedor/${proveedorId}`);
            setCategorias(response.data);
            setError(null);
        } catch (err) {
            console.error('Error fetching categorias:', err);
            setError(err.response?.data?.message || 'Error al cargar las categorías');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCategorias();
    }, [proveedorId]);

    const handleAddCategoria = async (categoriaData) => {
        try {
            const response = await axios.post(`/categorias/proveedor/${proveedorId}`, categoriaData);
            setCategorias(prev => [...prev, response.data.categoria]);
            return response.data.categoria;
        } catch (err) {
            console.error('Error adding categoria:', err);
            throw err;
        }
    };

    const handleDeleteCategoria = async (categoriaId) => {
        try {
            await axios.delete(`/categorias/${categoriaId}`);
            setCategorias(prev => prev.filter(c => c._id !== categoriaId));
        } catch (err) {
            console.error('Error deleting categoria:', err);
            throw err;
        }
    };

    return {
        categorias,
        loading,
        error,
        handleAddCategoria,
        handleDeleteCategoria,
        refreshCategorias: fetchCategorias
    };
};
