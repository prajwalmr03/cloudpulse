import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';

export default function Dashboard() {
  const [services, setServices] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const load = () =>
      Promise.all([api('/services'), api('/incidents')])
        .then(([serviceData, incidentData]) => {
          setServices(serviceData);
          setIncidents(incidentData);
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

      {services && (
        <>
          <h2>Services</h2>
          {services.length === 0 && <p>No services yet.</p>}
          {services.map((service) => (
            <div className="row" key={service._id}>
              <div>
                <strong>{service.name}</strong>
                <div className="muted">{service.url}</div>
              </div>
              <span className={`badge ${service.status}`}>{service.status}</span>
            </div>
          ))}

          <h2>Incidents</h2>
          {incidents.length === 0 && <p>No incidents yet.</p>}
          {incidents.map((incident) => (
            <div className="row" key={incident._id}>
              <div>
                <Link to={`/incidents/${incident._id}`}><strong>{incident.title}</strong></Link>
                <div className="muted">
                  {incident.service?.name} · {incident.severity} · {incident.source}
                </div>
              </div>
              <span className={`badge ${incident.status}`}>{incident.status}</span>
            </div>
          ))}
        </>
      )}
    </main>
  );
}