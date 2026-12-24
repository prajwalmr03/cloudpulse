import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';

const STATUSES = ['Investigating', 'Identified', 'Monitoring', 'Resolved'];

export default function IncidentDetail() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [report, setReport] = useState(null);
  const [note, setNote] = useState('');
  const [form, setForm] = useState({ rootCause: '', impact: '', actions: '' });
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await api(`/incidents/${id}`);
        if (data.status === 'Resolved') {
          const saved = await api(`/incidents/${id}/postmortem`).catch((err) => {
            if (err.message !== 'Post-mortem not found') throw err;
            return null;
          });
          setReport(saved);
        }
        setIncident(data);
      } catch (err) {
        setError(err.message);
      }
    };
    load();
  }, [id, version]);

  const send = async (path, method, body) => {
    setError('');
    try {
      await api(path, { method, body });
      setNote('');
    } catch (err) {
      setError(err.message);
    }
    setVersion((v) => v + 1); // reload the page data
  };

  const moveForward = (event) => {
    event.preventDefault();
    const status = STATUSES[STATUSES.indexOf(incident.status) + 1];
    send(`/incidents/${id}/status`, 'PATCH', { status, note });
  };

  const saveReport = (event) => {
    event.preventDefault();
    const actionItems = form.actions.split('\n').map((line) => line.trim()).filter(Boolean);
    send(`/incidents/${id}/postmortem`, 'POST', {
      rootCause: form.rootCause,
      impact: form.impact,
      actionItems,
    });
  };

  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  if (!incident) return <main className="page">{error || 'Loading...'}</main>;

  return (
    <main className="page">
      <Link to="/">← Back to dashboard</Link>
      <h2>{incident.title}</h2>
      <p>
        {incident.service?.name} · {incident.severity} ·{' '}
        <span className={`badge ${incident.status}`}>{incident.status}</span>
      </p>
      {error && <p className="error">{error}</p>}

      <h3>Timeline</h3>
      {incident.timeline.map((entry) => (
        <div className="row" key={entry._id}>
          <div>
            <strong>{entry.status}</strong>: {entry.note}
            <div className="muted">
              {entry.by?.name ?? 'System'} · {new Date(entry.createdAt).toLocaleString()}
            </div>
          </div>
        </div>
      ))}

      {incident.status !== 'Resolved' && (
        <form className="panel" onSubmit={moveForward}>
          <label>
            What happened?
            <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} required />
          </label>
          <button>Move to {STATUSES[STATUSES.indexOf(incident.status) + 1]}</button>
        </form>
      )}

      {incident.status === 'Resolved' && report && (
        <div className="panel">
          <h3>Post-mortem</h3>
          <p><strong>Root cause:</strong> {report.rootCause}</p>
          <p><strong>Impact:</strong> {report.impact}</p>
          <strong>Action items</strong>
          <ul>
            {report.actionItems.map((item, index) => <li key={index}>{item}</li>)}
          </ul>
        </div>
      )}

      {incident.status === 'Resolved' && !report && (
        <form className="panel" onSubmit={saveReport}>
          <h3>Write post-mortem</h3>
          <label>Root cause<textarea value={form.rootCause} onChange={change('rootCause')} required /></label>
          <label>Impact<textarea value={form.impact} onChange={change('impact')} required /></label>
          <label>Action items (one per line)<textarea value={form.actions} onChange={change('actions')} required /></label>
          <button>Save post-mortem</button>
        </form>
      )}
    </main>
  );
}