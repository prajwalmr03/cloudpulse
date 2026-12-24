import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';

export default function Dashboard() {
  const [services, setServices] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const load = () =>
      api('/services')
        .then((data) => {
          setServices(data);
          setError('');
        })
        .catch((err) => setError(err.message));

    load();
    const timer = setInterval(load, 10000); // refresh every 10 seconds
    return () => clearInterval(timer);
  }, []);

  const logout = () => {
    localStorage.removeItem('token');
    navigate('/login');
  };

  return (
    <main className="page">
      <header className="topbar">
        <h1>CloudPulse</h1>
        <button onClick={logout}>Log out</button>
      </header>

      {error && <p className="error">{error}</p>}
      {!services && !error && <p>Loading...</p>}
      {services?.length === 0 && <p>No services yet.</p>}

      {services?.map((service) => (
        <div className="row" key={service._id}>
          <div>
            <strong>{service.name}</strong>
            <div className="muted">{service.url}</div>
          </div>
          <span className={`badge ${service.status}`}>{service.status}</span>
        </div>
      ))}
    </main>
  );
}