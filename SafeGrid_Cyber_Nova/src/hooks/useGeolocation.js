import { useCallback, useState } from 'react';

export function useGeolocation() {
  const [coords, setCoords] = useState(null);
  const [accuracy, setAccuracy] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | locating | granted | denied | error
  const [error, setError] = useState('');

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('error');
      setError('Geolocation is not supported by your browser. Please enter your location manually.');
      return;
    }

    setStatus('locating');
    setError('');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: Number(position.coords.latitude.toFixed(6)),
          lng: Number(position.coords.longitude.toFixed(6)),
        });
        setAccuracy(Math.round(position.coords.accuracy));
        setStatus('granted');
        setError('');
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setStatus('denied');
          setError('Location permission denied. You can pick a pin on the map or enter your address manually.');
        } else if (err.code === err.TIMEOUT) {
          setStatus('error');
          setError('Location lookup timed out. Please try again or enter your location manually.');
        } else {
          setStatus('error');
          setError('Unable to retrieve GPS coordinates. Please enter your location manually.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 15000,
      }
    );
  }, []);

  const setManualCoords = useCallback((lat, lng) => {
    setCoords({ lat: Number(lat.toFixed(6)), lng: Number(lng.toFixed(6)) });
    setAccuracy(null);
    setStatus('granted');
    setError('');
  }, []);

  const clearLocation = useCallback(() => {
    setCoords(null);
    setAccuracy(null);
    setStatus('idle');
    setError('');
  }, []);

  return { coords, accuracy, status, error, requestLocation, setManualCoords, clearLocation };
}
