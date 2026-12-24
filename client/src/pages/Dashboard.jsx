import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { AddService, ReportIncident } from '../components/Forms.jsx';

export default function Dashboard() {
  const [services, setServices] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [error, setError] = useState('');
  const [role, setRole] = useState('');
  const [version, setVersion] = useState(0);
  const refresh = () => setVersion((v) => v + 1);
  const navigate = useNavigate();
  useEffect(() => {
    api('/auth/me')
      .then((user) => setRole(user.role))
      .catch((err) => setError(err.message));
  }, []);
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
    }, [version]);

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
                <div className="muted">
  Average time to resolve:{' '}
  {service.avgResolveMinutes === null ? 'No data yet' : `${service.avgResolveMinutes} min`}
</div>
              </div>
              <span className={`badge ${service.status}`}>{service.status}</span>
            </div>
          ))}
                    {role === 'Admin' && <AddService onSaved={refresh} />}
          <ReportIncident services={services} onSaved={refresh} />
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