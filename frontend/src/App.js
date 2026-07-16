import React, { useState, useEffect } from 'react';
import './App.css';
import TaglineSection from './TaglineSection';

const API_BASE_URL = 'http://127.0.0.1:8000';

function App() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Form State
  const [formData, setFormData] = useState({ id: '', name: '', salary: '', dep: '' });
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Load backend records on component mount
  const fetchRecords = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/sample`);
      if (!response.ok) throw new Error('Failed to retrieve backend data');
      const data = await response.json();
      setDepartments(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err) {
      console.error(err);
      setError('Cannot connect to your FastAPI backend. Ensure uvicorn is running on port 8000 and CORS is configured.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords();
  }, []);

  // Handle Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Submit Handler: CREATE and UPDATE
  const handleSubmit = async (e) => {
    e.preventDefault();
    const { id, name, salary, dep } = formData;

    if (!id || !name || !salary || !dep) {
      alert('Please fill out all fields!');
      return;
    }

    const payload = {
      id: parseInt(id, 10),
      name: name,
      salary: parseFloat(salary),
      dep: dep,
    };

    try {
      if (isEditing) {
        // PUT /sample?id={id}
        const response = await fetch(`${API_BASE_URL}/sample?id=${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error('Update failed');
      } else {
        // POST /sample
        const response = await fetch(`${API_BASE_URL}/sample`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error('Registry failed');
      }

      // Reset state and pull live database state
      resetForm();
      fetchRecords();
    } catch (err) {
      console.error(err);
      alert(err.message || 'Error saving information to database.');
    }
  };

  // Trigger editing view
  const startEdit = (item) => {
    setIsEditing(true);
    setEditingId(item.id);
    setFormData({
      id: item.id.toString(),
      name: item.name,
      salary: item.salary.toString(),
      dep: item.dep,
    });
  };

  // Delete Action
  const handleDelete = async (id) => {
    if (!window.confirm(`Are you sure you want to delete ID #${id}?`)) return;

    try {
      const response = await fetch(`${API_BASE_URL}/sample/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Deletion failed');
      fetchRecords();
    } catch (err) {
      console.error(err);
      alert('Failed to delete resource.');
    }
  };

  const resetForm = () => {
    setFormData({ id: '', name: '', salary: '', dep: '' });
    setIsEditing(false);
    setEditingId(null);
  };

  return (
    <div className="app-container">
      {/* Dynamic Title Component from your original structure */}
      <TaglineSection 
        title="Department Control Center" 
        subtitle="Manage company departments, employee profiles, and system salary registries instantly."
      />

      <div className="main-layout">
        {/* Connection Error Banner */}
        {error && (
          <div className="error-banner">
            <p>⚠️ <strong>Database Link Offline:</strong> {error}</p>
            <button className="retry-btn" onClick={fetchRecords}>Retry Connection</button>
          </div>
        )}

        {/* Input Panel / Form */}
        <section className="panel form-panel">
          <h3>{isEditing ? '✏️ Edit Registry' : '➕ Register New Member'}</h3>
          <form onSubmit={handleSubmit} className="crud-form">
            <div className="form-group">
              <label>Record ID</label>
              <input
                type="number"
                name="id"
                disabled={isEditing}
                placeholder="Enter id (ex:1)"
                value={formData.id}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label>Employee Name</label>
              <input
                type="text"
                name="name"
                placeholder="ex:maja nanbar"
                value={formData.name}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label>Salary ($)</label>
              <input
                type="number"
                step="0.01"
                name="salary"
                placeholder="ex: 67000.0"
                value={formData.salary}
                onChange={handleInputChange}
              />
            </div>

            <div className="form-group">
              <label>Department Code</label>
              <input
                type="text"
                name="dep"
                placeholder="ex: it"
                value={formData.dep}
                onChange={handleInputChange}
              />
            </div>

            <div className="button-row">
              <button type="submit" className="btn btn-primary">
                {isEditing ? 'Update Entry' : 'Add Employee'}
              </button>
              {isEditing && (
                <button type="button" className="btn btn-secondary" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* List & Table Panel */}
        <section className="panel list-panel">
          <h3>📊 Real-time Registry</h3>
          
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Fetching backend records...</p>
            </div>
          ) : departments.length === 0 ? (
            <div className="empty-state">
              <p>No records found in database.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Salary</th>
                    <th>Dept</th>
                    <th className="text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {departments.map((item) => (
                    <tr key={item.id}>
                      <td className="id-col">#{item.id}</td>
                      <td><strong>{item.name}</strong></td>
                      <td>${parseFloat(item.salary).toLocaleString()}</td>
                      <td><span className="badge">{item.dep}</span></td>
                      <td className="text-center">
                        <button className="btn-edit" onClick={() => startEdit(item)}>Edit</button>
                        <button className="btn-delete" onClick={() => handleDelete(item.id)}>Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;