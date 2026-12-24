import { useState } from 'react';
import { api } from '../api/client.js';

function useSubmit(path, initial, onSaved) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const change = (field) => (e) => setValues({ ...values, [field]: e.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      await api(path, { method: 'POST', body: values });
      setValues(initial);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return { values, change, submit, error, saving };
}

export function AddService({ onSaved }) {
  const { values, change, submit, error, saving } =
    useSubmit('/services', { name: '', url: '' }, onSaved);

  return (
    <form className="panel" onSubmit={submit}>
      <strong>Add a service</strong>
      <label>Name<input value={values.name} onChange={change('name')} maxLength={60} required /></label>
      <label>Health check URL<input type="url" value={values.url} onChange={change('url')} required /></label>
      {error && <p className="error">{error}</p>}
      <button disabled={saving}>Add service</button>
    </form>
  );
}

export function ReportIncident({ services, onSaved }) {
  const { values, change, submit, error, saving } = useSubmit(
    '/incidents',
    { serviceId: '', title: '', severity: 'Low', note: '' },
    onSaved
  );

  return (
    <form className="panel" onSubmit={submit}>
      <strong>Report an incident</strong>
      <label>
        Service
        <select value={values.serviceId} onChange={change('serviceId')} required>
          <option value="">Choose a service</option>
          {services.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
      </label>
      <label>Title<input value={values.title} onChange={change('title')} maxLength={120} required /></label>
      <label>
        Severity
        <select value={values.severity} onChange={change('severity')}>
          {['Low', 'Medium', 'High', 'Critical'].map((level) => <option key={level}>{level}</option>)}
        </select>
      </label>
      <label>What happened?<input value={values.note} onChange={change('note')} maxLength={500} required /></label>
      {error && <p className="error">{error}</p>}
      <button disabled={saving}>Report incident</button>
    </form>
  );
}