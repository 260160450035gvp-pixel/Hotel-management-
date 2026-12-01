import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import api, { errorMessage, imageUrl } from '../../services/api.js';
import { useNotify } from '../../context/NotificationContext.jsx';
import { Loader, ErrorState, EmptyState, StatusBadge, Modal, Field } from '../../components/Ui.jsx';

const EMPTY = { name: '', description: '', status: 'Available' };

export default function ManageFacilities() {
  const [params] = useSearchParams();
  const [editing, setEditing] = useState(params.get('new') ? EMPTY : null);
  const [file, setFile] = useState(null);
  const { data, loading, error, reload } = useFetch('/facilities');
  const notify = useNotify();

  const open = (facility) => {
    setFile(null);
    setEditing(facility || EMPTY);
  };
  const bind = (name) => ({ value: editing[name], required: true, onChange: (e) => setEditing({ ...editing, [name]: e.target.value }) });

  const save = async (e) => {
    e.preventDefault();
    const body = new FormData();
    ['name', 'description', 'status'].forEach((f) => body.append(f, editing[f]));
    if (file) body.append('imageFile', file);
    try {
      const res = editing._id ? await api.put(`/facilities/${editing._id}`, body) : await api.post('/facilities', body);
      notify.success(res.data.message);
      setEditing(null);
      reload();
    } catch (err) {
      notify.error(errorMessage(err));
    }
  };

  const remove = async (f) => {
    if (!(await notify.confirm(`Delete the facility "${f.name}"?`))) return;
    try {
      await api.delete(`/facilities/${f._id}`);
      notify.success('Facility deleted');
      reload();
    } catch (err) {
      notify.error(errorMessage(err));
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between mb-3">
        <h2>Facilities</h2>
        <button className="btn btn-gold" onClick={() => open(null)}>Add Facility</button>
      </div>
      {loading && <Loader />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && data?.data.length === 0 && <EmptyState title="No facilities yet" />}
      {!loading && data?.data.length > 0 && (
        <div className="panel table-responsive">
          <table className="table align-middle">
            <thead><tr><th>Image</th><th>Name</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {data.data.map((f) => (
                <tr key={f._id}>
                  <td><img className="table-img" src={imageUrl(f.image)} alt="" /></td>
                  <td>{f.name}</td><td className="small">{f.description}</td><td><StatusBadge status={f.status} /></td>
                  <td className="actions">
                    <button className="btn btn-sm btn-outline-navy" onClick={() => open(f)}>Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => remove(f)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && (
        <Modal title={editing._id ? 'Edit facility' : 'Add facility'} onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <Field label="Name" {...bind('name')} />
            <Field label="Description" as="textarea" rows={3} {...bind('description')} />
            <Field label="Availability" as="select" {...bind('status')}><option>Available</option><option>Unavailable</option></Field>
            <Field label="Image (JPG, PNG, WEBP; max 3 MB)" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0])} />
            <button className="btn btn-gold">Save facility</button>
          </form>
        </Modal>
      )}
    </>
  );
}
