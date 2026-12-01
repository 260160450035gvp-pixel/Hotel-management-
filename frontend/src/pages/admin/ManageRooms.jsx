// Create, read, update and delete rooms, including image upload.
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch.js';
import api, { errorMessage, imageUrl } from '../../services/api.js';
import { useNotify } from '../../context/NotificationContext.jsx';
import { Loader, ErrorState, EmptyState, Pagination, StatusBadge, Modal, Field } from '../../components/Ui.jsx';
import { money, ROOM_TYPES, ROOM_STATUSES } from '../../services/format.js';

const EMPTY = { roomNumber: '', name: '', roomType: 'Standard', description: '', price: '', capacity: 2, bedType: 'Queen', roomSize: '', facilities: '', status: 'Available', images: [] };
const TEXT_FIELDS = ['roomNumber', 'name', 'roomType', 'description', 'price', 'capacity', 'bedType', 'roomSize', 'facilities', 'status'];

export default function ManageRooms() {
  const [params] = useSearchParams();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(params.get('new') ? EMPTY : null);
  const [files, setFiles] = useState([]);
  const [saving, setSaving] = useState(false);
  const { data, loading, error, reload } = useFetch('/rooms', { search, page, limit: 8 });
  const notify = useNotify();

  const open = (room) => {
    setFiles([]);
    setEditing(room ? { ...room, facilities: room.facilities.join(', ') } : EMPTY);
  };
  const bind = (name) => ({ value: editing[name], required: true, onChange: (e) => setEditing({ ...editing, [name]: e.target.value }) });

  const save = async (e) => {
    e.preventDefault();
    if (files.length > 5) return notify.error('Upload at most 5 images at a time');
    // FormData lets us send text fields and image files together.
    const body = new FormData();
    TEXT_FIELDS.forEach((f) => body.append(f, editing[f]));
    body.append('images', JSON.stringify(editing.images));
    files.forEach((file) => body.append('imageFiles', file));
    setSaving(true);
    try {
      const res = editing._id ? await api.put(`/rooms/${editing._id}`, body) : await api.post('/rooms', body);
      notify.success(res.data.message);
      setEditing(null);
      reload();
    } catch (err) {
      notify.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (room) => {
    if (!(await notify.confirm(`Delete room ${room.roomNumber} (${room.name})?`))) return;
    try {
      await api.delete(`/rooms/${room._id}`);
      notify.success('Room deleted');
      reload();
    } catch (err) {
      notify.error(errorMessage(err));
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between mb-3">
        <h2>Rooms</h2>
        <button className="btn btn-gold" onClick={() => open(null)}>Add Room</button>
      </div>
      <input className="form-control mb-3" placeholder="Search rooms" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      {loading && <Loader />}
      {error && <ErrorState message={error} onRetry={reload} />}
      {!loading && data?.data.length === 0 && <EmptyState title="No rooms found" />}
      {!loading && data?.data.length > 0 && (
        <div className="panel table-responsive">
          <table className="table align-middle">
            <thead><tr><th>Image</th><th>No.</th><th>Name</th><th>Type</th><th>Price</th><th>Capacity</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {data.data.map((r) => (
                <tr key={r._id}>
                  <td><img className="table-img" src={imageUrl(r.images[0])} alt="" /></td>
                  <td>{r.roomNumber}</td><td>{r.name}</td><td>{r.roomType}</td><td>{money(r.price)}</td><td>{r.capacity}</td>
                  <td><StatusBadge status={r.status} /></td>
                  <td className="actions">
                    <button className="btn btn-sm btn-outline-navy" onClick={() => open(r)}>Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => remove(r)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination info={data?.pagination} onChange={setPage} />

      {editing && (
        <Modal title={editing._id ? 'Edit room' : 'Add room'} onClose={() => setEditing(null)}>
          <form onSubmit={save}>
            <div className="row">
              <Field className="col-sm-4 mb-3" label="Room number" {...bind('roomNumber')} />
              <Field className="col-sm-8 mb-3" label="Room name" {...bind('name')} />
              <Field className="col-sm-4 mb-3" label="Type" as="select" {...bind('roomType')}>{ROOM_TYPES.map((t) => <option key={t}>{t}</option>)}</Field>
              <Field className="col-sm-4 mb-3" label="Price per night" type="number" min="1" {...bind('price')} />
              <Field className="col-sm-4 mb-3" label="Capacity" type="number" min="1" max="12" {...bind('capacity')} />
              <Field className="col-sm-4 mb-3" label="Bed type" {...bind('bedType')} />
              <Field className="col-sm-4 mb-3" label="Size (sq ft)" type="number" min="1" {...bind('roomSize')} />
              <Field className="col-sm-4 mb-3" label="Status" as="select" {...bind('status')}>{ROOM_STATUSES.map((s) => <option key={s}>{s}</option>)}</Field>
            </div>
            <Field label="Description" as="textarea" rows={3} {...bind('description')} />
            <Field label="Facilities (comma separated)" {...bind('facilities')} required={false} />
            {editing.images.length > 0 && (
              <div className="d-flex flex-wrap gap-2 mb-3">
                {editing.images.map((img) => (
                  <div key={img} className="text-center">
                    <img className="table-img" src={imageUrl(img)} alt="" />
                    <button type="button" className="btn btn-link btn-sm text-danger d-block" onClick={() => setEditing({ ...editing, images: editing.images.filter((i) => i !== img) })}>Remove</button>
                  </div>
                ))}
              </div>
            )}
            <Field label="Upload images (JPG, PNG, WEBP; max 3 MB each)" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => setFiles([...e.target.files])} />
            <button className="btn btn-gold" disabled={saving}>{saving ? 'Saving...' : 'Save room'}</button>
          </form>
        </Modal>
      )}
    </>
  );
}
