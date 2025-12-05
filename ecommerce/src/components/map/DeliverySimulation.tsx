import React, { useState, useEffect } from 'react';
import DeliveryMap from './DeliveryMap';
import { LatLngTuple } from 'leaflet';
import { formatDistance, formatTime } from '../../utils/formatters';

const SANTA_CRUZ_CENTER: LatLngTuple = [-17.7863, -63.1812];

const STORE_LOCATIONS = {
  cathedral: [-17.7834, -63.1822] as LatLngTuple,
  venturaMall: [-17.7662, -63.1947] as LatLngTuple,
  parqueUrbano: [-17.7698, -63.1540] as LatLngTuple,
};

interface DeliverySimulationProps {
  destinationCoords?: [number, number];
  orderId?: string;
  onDeliveryComplete?: () => void;
}

const DeliverySimulation: React.FC<DeliverySimulationProps> = ({
  destinationCoords,
  orderId,
  onDeliveryComplete
}) => {
  const [startPoint, setStartPoint] = useState<LatLngTuple>(STORE_LOCATIONS.cathedral);
  const [endPoint, setEndPoint] = useState<LatLngTuple>(
    destinationCoords ? [destinationCoords[0], destinationCoords[1]] as LatLngTuple : SANTA_CRUZ_CENTER
  );
  const [progress, setProgress] = useState(0);
  const [routeDistance, setRouteDistance] = useState(0);
  const [routeDuration, setRouteDuration] = useState(0);
  const [currentPosition, setCurrentPosition] = useState<LatLngTuple | null>(null);
  const [routeCoordinates, setRouteCoordinates] = useState<LatLngTuple[]>([]);
  const [deliveryCompleted, setDeliveryCompleted] = useState(false);

  useEffect(() => {
    const keys = Object.keys(STORE_LOCATIONS);
    const startKey = keys[Math.floor(Math.random() * keys.length)];
    setStartPoint(STORE_LOCATIONS[startKey as keyof typeof STORE_LOCATIONS]);
  }, []);

  useEffect(() => {
    if (destinationCoords) {
      setEndPoint([destinationCoords[0], destinationCoords[1]] as LatLngTuple);
    }
  }, [destinationCoords]);

  const updateOrderStatus = async () => {
    if (!orderId) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/ordenes/${orderId}/estado-envio`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ nuevoEstado: 'entregado' })
      });

      if (response.ok) {
        console.log('✅ Estado actualizado a "entregado"');
        if (onDeliveryComplete) {
          onDeliveryComplete();
        }
      }
    } catch (error) {
      console.error('Error al actualizar estado:', error);
    }
  };

  useEffect(() => {
    if (!routeCoordinates.length || deliveryCompleted) return;

    const interval = setInterval(() => {
      setProgress((prev) => {
        const newProgress = Math.min(prev + 0.5, 100);

        if (routeCoordinates.length > 1) {
          const routeIndex = Math.floor((newProgress / 100) * (routeCoordinates.length - 1));
          const nextIndex = Math.min(routeIndex + 1, routeCoordinates.length - 1);
          const segmentProgress = (newProgress / 100) * (routeCoordinates.length - 1) - routeIndex;

          const lat = routeCoordinates[routeIndex][0] +
            segmentProgress * (routeCoordinates[nextIndex][0] - routeCoordinates[routeIndex][0]);
          const lng = routeCoordinates[routeIndex][1] +
            segmentProgress * (routeCoordinates[nextIndex][1] - routeCoordinates[routeIndex][1]);

          setCurrentPosition([lat, lng]);
        }

        if (newProgress >= 100 && !deliveryCompleted) {
          setCurrentPosition(endPoint);
          setDeliveryCompleted(true);
          clearInterval(interval);
          updateOrderStatus();
        }

        return newProgress;
      });
    }, 200);

    return () => clearInterval(interval);
  }, [routeCoordinates, endPoint, deliveryCompleted, orderId]);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="md:flex">
        <div className="md:w-3/4">
          <div className="h-[400px] md:h-[500px]">
            <DeliveryMap
              center={SANTA_CRUZ_CENTER}
              startPoint={startPoint}
              endPoint={endPoint}
              currentPosition={currentPosition}
              onRouteGenerated={(coords, distance, duration) => {
                setRouteCoordinates(coords);
                setRouteDistance(distance);
                setRouteDuration(duration);
                setCurrentPosition(coords[0]);
              }}
            />
          </div>
        </div>

        <div className="md:w-1/4 p-4 bg-gray-50 border-l border-gray-100">
          <h2 className="text-xl font-semibold mb-4">Delivery Status</h2>

          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div
                className={`h-2.5 rounded-full transition-all duration-300 ease-out ${deliveryCompleted ? 'bg-green-600' : 'bg-blue-600'
                  }`}
                style={{ width: `${progress}%` }}
              ></div>
            </div>

            <div className="mt-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Distance:</span>
                <span className="font-medium">{formatDistance(routeDistance)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Est. Time:</span>
                <span className="font-medium">{formatTime(routeDuration)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Status:</span>
                <span className={`font-medium ${deliveryCompleted ? 'text-green-600' : 'text-blue-600'}`}>
                  {deliveryCompleted ? '✅ Delivered' : '🚚 In transit'}
                </span>
              </div>
            </div>

            {deliveryCompleted && (
              <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-sm text-green-800 font-medium">
                  🎉 ¡Pedido entregado exitosamente!
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliverySimulation;
