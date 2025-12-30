import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_BASE_URL = "http://localhost:3000/api/notes";

function App() {
  // State untuk data
  const [notes, setNotes] = useState([]);
  const [formData, setFormData] = useState({
    id: "",
    title: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [selectedNote, setSelectedNote] = useState(null);

  // Fetch data saat pertama kali load
  useEffect(() => {
    fetchNotes();
  }, []);

  // Fetch semua notes
  const fetchNotes = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API_BASE_URL);
      setNotes(response.data);
      setMessage({ type: "success", text: "Data berhasil dimuat" });
    } catch (error) {
      console.error("Error fetching notes:", error);
      setMessage({ type: "danger", text: "Gagal memuat data" });
    } finally {
      setLoading(false);
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      id: "",
      title: "",
      description: "",
    });
    setIsEditMode(false);
    setSelectedNote(null);
  };

  // Submit form (create atau update)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.description.trim()) {
      setMessage({
        type: "warning",
        text: "Title dan Description harus diisi",
      });
      return;
    }

    try {
      setLoading(true);

      if (isEditMode) {
        // Update data
        const response = await axios.put(`${API_BASE_URL}/${formData.id}`, {
          title: formData.title,
          description: formData.description,
        });
        setMessage({ type: "success", text: "Data berhasil diupdate!" });

        // Update selected note jika sedang dilihat
        if (selectedNote && selectedNote.id === formData.id) {
          setSelectedNote({
            ...selectedNote,
            title: formData.title,
            description: formData.description,
            updatedAt: new Date().toISOString(),
          });
        }
      } else {
        // Create data baru
        await axios.post(API_BASE_URL, {
          title: formData.title,
          description: formData.description,
        });
        setMessage({ type: "success", text: "Data berhasil ditambahkan!" });
      }

      // Refresh data dan reset form
      fetchNotes();
      resetForm();
    } catch (error) {
      console.error("Error saving note:", error);
      setMessage({
        type: "danger",
        text: `Gagal menyimpan data: ${
          error.response?.data?.message || error.message
        }`,
      });
    } finally {
      setLoading(false);
    }
  };

  // Edit data
  const handleEdit = async (id) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/${id}`);

      setFormData({
        id: id,
        title: response.data.title,
        description: response.data.description,
      });
      setIsEditMode(true);
      setMessage({ type: "info", text: "Edit mode aktif" });

      // Scroll ke form
      document
        .getElementById("form-section")
        .scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      console.error("Error fetching note for edit:", error);
      setMessage({ type: "danger", text: "Gagal memuat data untuk edit" });
    } finally {
      setLoading(false);
    }
  };

  // View detail data
  const handleViewDetail = async (id) => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/${id}`);
      setSelectedNote({
        id: id,
        ...response.data,
      });

      // Scroll ke detail section
      document
        .getElementById("detail-section")
        .scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      console.error("Error fetching note detail:", error);
      setMessage({ type: "danger", text: "Gagal memuat detail data" });
    } finally {
      setLoading(false);
    }
  };

  // Delete data
  const handleDelete = async (id) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus data ini?")) {
      return;
    }

    try {
      setLoading(true);
      await axios.delete(`${API_BASE_URL}/${id}`);
      setMessage({ type: "success", text: "Data berhasil dihapus!" });
      fetchNotes();

      // Jika yang dihapus adalah data yang sedang diedit atau dilihat, reset
      if (
        (isEditMode && formData.id === id) ||
        (selectedNote && selectedNote.id === id)
      ) {
        resetForm();
      }
    } catch (error) {
      console.error("Error deleting note:", error);
      setMessage({ type: "danger", text: "Gagal menghapus data" });
    } finally {
      setLoading(false);
    }
  };

  // Format tanggal
  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  // Hitung stats
  const calculateStats = () => {
    const totalNotes = notes.length;
    const avgTitleLength =
      notes.length > 0
        ? (
            notes.reduce((sum, note) => sum + (note.title?.length || 0), 0) /
            notes.length
          ).toFixed(1)
        : 0;
    const avgDescLength =
      notes.length > 0
        ? (
            notes.reduce(
              (sum, note) => sum + (note.description?.length || 0),
              0
            ) / notes.length
          ).toFixed(1)
        : 0;

    return { totalNotes, avgTitleLength, avgDescLength };
  };

  const stats = calculateStats();

  return (
    <div className="container-fluid mt-4">
      {/* Header */}
      <div className="row mb-4">
        <div className="col-12">
          <h1 className="text-primary">
            <i className="bi bi-journal-text me-2"></i>
            Notes Management System
          </h1>
          <p className="text-muted">
            Single Page CRUD Application with Detail View
          </p>
        </div>
      </div>

      {/* Message Alert */}
      {message.text && (
        <div className="row mb-3">
          <div className="col-12">
            <div
              className={`alert alert-${message.type} alert-dismissible fade show`}
              role="alert"
            >
              <i
                className={`bi ${
                  message.type === "success"
                    ? "bi-check-circle"
                    : message.type === "danger"
                    ? "bi-exclamation-triangle"
                    : "bi-info-circle"
                } me-2`}
              ></i>
              {message.text}
              <button
                type="button"
                className="btn-close"
                onClick={() => setMessage({ type: "", text: "" })}
              ></button>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="row mb-4">
        <div className="col-md-4 mb-3">
          <div className="card bg-primary text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">Total Notes</h6>
                  <h2 className="mb-0">{stats.totalNotes}</h2>
                </div>
                <i className="bi bi-journal-text display-4 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-3">
          <div className="card bg-success text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">Avg Title Length</h6>
                  <h2 className="mb-0">{stats.avgTitleLength}</h2>
                </div>
                <i className="bi bi-text-left display-4 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-4 mb-3">
          <div className="card bg-info text-white shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h6 className="card-title">Avg Description Length</h6>
                  <h2 className="mb-0">{stats.avgDescLength}</h2>
                </div>
                <i className="bi bi-text-paragraph display-4 opacity-50"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Form dan Table */}
      <div className="row mb-4">
        {/* Form Section - col-md-4 */}
        <div className="col-md-4 mb-4" id="form-section">
          <div className="card shadow-sm h-100">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                <i
                  className={`bi ${
                    isEditMode ? "bi-pencil-square" : "bi-plus-circle"
                  } me-2`}
                ></i>
                {isEditMode ? "Edit Note" : "Tambah Note Baru"}
              </h5>
              {isEditMode && (
                <span className="badge bg-warning">
                  <i className="bi bi-pencil"></i> EDIT MODE
                </span>
              )}
            </div>
            <div className="card-body">
              <form onSubmit={handleSubmit}>
                {/* Hidden ID field untuk edit */}
                {isEditMode && (
                  <div className="alert alert-warning py-2 mb-3">
                    <small>
                      <i className="bi bi-pencil me-1"></i>
                      Editing ID: <strong>#{formData.id}</strong>
                    </small>
                  </div>
                )}

                <div className="mb-3">
                  <label htmlFor="title" className="form-label">
                    <i className="bi bi-tag me-1"></i>
                    Title
                  </label>
                  <input
                    type="text"
                    className="form-control"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Masukkan judul note"
                    required
                  />
                  <small className="text-muted">
                    Karakter: {formData.title.length}/100
                  </small>
                </div>

                <div className="mb-3">
                  <label htmlFor="description" className="form-label">
                    <i className="bi bi-text-paragraph me-1"></i>
                    Description
                  </label>
                  <textarea
                    className="form-control"
                    id="description"
                    name="description"
                    rows="5"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="Masukkan deskripsi note"
                    required
                  ></textarea>
                  <small className="text-muted">
                    Karakter: {formData.description.length}/500
                  </small>
                </div>

                <div className="d-grid gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span
                          className="spinner-border spinner-border-sm me-2"
                          role="status"
                          aria-hidden="true"
                        ></span>
                        Processing...
                      </>
                    ) : (
                      <>
                        <i
                          className={`bi ${
                            isEditMode ? "bi-check-circle" : "bi-save"
                          } me-2`}
                        ></i>
                        {isEditMode ? "Update Note" : "Simpan Note"}
                      </>
                    )}
                  </button>

                  {isEditMode && (
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={resetForm}
                      disabled={loading}
                    >
                      <i className="bi bi-x-circle me-2"></i>
                      Cancel Edit
                    </button>
                  )}
                </div>
              </form>
            </div>
            <div className="card-footer">
              <small className="text-muted">
                <i className="bi bi-info-circle me-1"></i>
                Gunakan form ini untuk {isEditMode
                  ? "mengedit"
                  : "menambah"}{" "}
                data notes
              </small>
            </div>
          </div>
        </div>

        {/* Table Section - col-md-8 */}
        <div className="col-md-8">
          <div className="card shadow-sm h-100">
            <div className="card-header bg-secondary text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                <i className="bi bi-list-ul me-2"></i>
                Daftar Notes ({notes.length})
              </h5>
              <div>
                <button
                  className="btn btn-light btn-sm me-2"
                  onClick={fetchNotes}
                  disabled={loading}
                  title="Refresh data"
                >
                  <i className="bi bi-arrow-clockwise"></i>
                </button>
                <button
                  className="btn btn-light btn-sm"
                  onClick={resetForm}
                  title="Reset form"
                >
                  <i className="bi bi-eraser"></i>
                </button>
              </div>
            </div>
            <div className="card-body p-0">
              {loading && notes.length === 0 ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-3">Memuat data...</p>
                </div>
              ) : notes.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-journal-x display-1 text-muted"></i>
                  <p className="mt-3">Belum ada data notes</p>
                  <button className="btn btn-primary mt-2" onClick={resetForm}>
                    <i className="bi bi-plus-circle me-2"></i>
                    Tambah Note Pertama
                  </button>
                </div>
              ) : (
                <div
                  className="table-responsive"
                  style={{ maxHeight: "400px", overflowY: "auto" }}
                >
                  <table className="table table-hover mb-0">
                    <thead
                      className="table-light sticky-top"
                      style={{ top: 0 }}
                    >
                      <tr>
                        <th width="5%" className="text-center">
                          ID
                        </th>
                        <th width="25%">Title</th>
                        <th width="30%">Description</th>
                        <th width="20%">Created At</th>
                        <th width="20%" className="text-center">
                          Actions
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {notes.map((note) => (
                        <tr
                          key={note.id}
                          className={`
                            ${formData.id === note.id ? "table-primary" : ""}
                            ${selectedNote?.id === note.id ? "table-info" : ""}
                          `}
                        >
                          <td className="text-center">
                            <span className="badge bg-primary">#{note.id}</span>
                          </td>
                          <td>
                            <strong>{note.title}</strong>
                            {note.title.length > 30 && (
                              <small className="text-muted d-block">
                                ...more
                              </small>
                            )}
                          </td>
                          <td>
                            <div
                              className="text-truncate"
                              style={{ maxWidth: "250px" }}
                            >
                              {note.description}
                            </div>
                            {note.description.length > 50 && (
                              <small className="text-muted">...more</small>
                            )}
                          </td>
                          <td>
                            <small className="text-muted">
                              <i className="bi bi-calendar me-1"></i>
                              {formatDate(note.createdAt).split(",")[0]}
                            </small>
                          </td>
                          <td className="text-center">
                            <div className="btn-group" role="group">
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => handleViewDetail(note.id)}
                                disabled={loading}
                                title="View Details"
                              >
                                <i className="bi bi-eye"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-outline-warning"
                                onClick={() => handleEdit(note.id)}
                                disabled={loading}
                                title="Edit"
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => handleDelete(note.id)}
                                disabled={loading}
                                title="Delete"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
            <div className="card-footer">
              <div className="d-flex justify-content-between align-items-center">
                <small className="text-muted">
                  <i className="bi bi-info-circle me-1"></i>
                  {notes.length} note{notes.length !== 1 ? "s" : ""} ditemukan
                </small>
                <small className="text-muted">
                  Klik <i className="bi bi-eye text-primary"></i> untuk melihat
                  detail
                </small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Detail Section - Full Width */}
      <div className="row mb-4" id="detail-section">
        <div className="col-12">
          <div className="card shadow-sm">
            <div className="card-header bg-info text-white d-flex justify-content-between align-items-center">
              <h5 className="mb-0">
                <i className="bi bi-info-circle me-2"></i>
                Note Details
              </h5>
              {selectedNote && (
                <span className="badge bg-light text-dark">
                  ID: #{selectedNote.id}
                </span>
              )}
            </div>
            <div className="card-body">
              {!selectedNote ? (
                <div className="text-center py-5">
                  <i className="bi bi-journal display-1 text-muted"></i>
                  <p className="mt-3">Pilih note untuk melihat detail</p>
                  <small className="text-muted">
                    Klik tombol <i className="bi bi-eye text-primary"></i> pada
                    tabel untuk melihat detail
                  </small>
                </div>
              ) : (
                <div className="row">
                  <div className="col-md-8">
                    <h4 className="text-primary">{selectedNote.title}</h4>
                    <div className="card bg-light">
                      <div className="card-body">
                        <h6 className="card-subtitle mb-2 text-muted">
                          Description:
                        </h6>
                        <p
                          className="card-text"
                          style={{ whiteSpace: "pre-wrap" }}
                        >
                          {selectedNote.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3">
                      <h6 className="text-muted">Statistics:</h6>
                      <div className="row">
                        <div className="col-md-3">
                          <div className="card bg-light">
                            <div className="card-body text-center">
                              <h5 className="text-primary">
                                {selectedNote.title?.length || 0}
                              </h5>
                              <small className="text-muted">Title Length</small>
                            </div>
                          </div>
                        </div>
                        <div className="col-md-3">
                          <div className="card bg-light">
                            <div className="card-body text-center">
                              <h5 className="text-primary">
                                {selectedNote.description?.length || 0}
                              </h5>
                              <small className="text-muted">Desc Length</small>
                            </div>
                          </div>
                        </div>
                        <div className="col-md-3">
                          <div className="card bg-light">
                            <div className="card-body text-center">
                              <h5 className="text-primary">
                                {selectedNote.description?.split(/\s+/)
                                  .length || 0}
                              </h5>
                              <small className="text-muted">Words</small>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="col-md-4">
                    <div className="card">
                      <div className="card-header bg-light">
                        <h6 className="mb-0">Metadata</h6>
                      </div>
                      <div className="card-body">
                        <ul className="list-group list-group-flush">
                          <li className="list-group-item d-flex justify-content-between">
                            <span>Note ID</span>
                            <span className="badge bg-primary">
                              #{selectedNote.id}
                            </span>
                          </li>
                          <li className="list-group-item d-flex justify-content-between">
                            <span>Created</span>
                            <small>{formatDate(selectedNote.createdAt)}</small>
                          </li>
                          <li className="list-group-item d-flex justify-content-between">
                            <span>Last Updated</span>
                            <small>{formatDate(selectedNote.updatedAt)}</small>
                          </li>
                          <li className="list-group-item d-flex justify-content-between">
                            <span>Status</span>
                            <span className="badge bg-success">Active</span>
                          </li>
                        </ul>
                      </div>
                    </div>

                    <div className="mt-3">
                      <h6 className="text-muted">Quick Actions:</h6>
                      <div className="d-grid gap-2">
                        <button
                          className="btn btn-warning"
                          onClick={() => handleEdit(selectedNote.id)}
                          disabled={loading}
                        >
                          <i className="bi bi-pencil me-2"></i>
                          Edit This Note
                        </button>
                        <button
                          className="btn btn-danger"
                          onClick={() => handleDelete(selectedNote.id)}
                          disabled={loading}
                        >
                          <i className="bi bi-trash me-2"></i>
                          Delete This Note
                        </button>
                        <button
                          className="btn btn-outline-secondary"
                          onClick={() => setSelectedNote(null)}
                        >
                          <i className="bi bi-x-circle me-2"></i>
                          Close Details
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="card-footer">
              <small className="text-muted">
                <i className="bi bi-clock-history me-1"></i>
                Detail view menampilkan informasi lengkap tentang note yang
                dipilih
              </small>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="row mt-4">
        <div className="col-12">
          <div className="card bg-light">
            <div className="card-body text-center">
              <div className="d-flex justify-content-center align-items-center">
                <i className="bi bi-journal-text text-primary me-2"></i>
                <div>
                  <h6 className="mb-1">Notes Management System</h6>
                  <small className="text-muted">
                    Single Page CRUD Application with React & Bootstrap 5
                  </small>
                </div>
              </div>
              <hr className="my-3" />
              <div className="row">
                <div className="col-md-4">
                  <small className="text-muted">
                    <i className="bi bi-check-circle text-success me-1"></i>
                    Create, Read, Update, Delete
                  </small>
                </div>
                <div className="col-md-4">
                  <small className="text-muted">
                    <i className="bi bi-eye text-primary me-1"></i>
                    Detail View Feature
                  </small>
                </div>
                <div className="col-md-4">
                  <small className="text-muted">
                    <i className="bi bi-bar-chart text-info me-1"></i>
                    Real-time Statistics
                  </small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
