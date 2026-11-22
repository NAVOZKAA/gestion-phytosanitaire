import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { IconUsers, IconPlus, IconEdit, IconTrash, IconClose, IconCheck, IconShield } from '../components/Icons';
import ConfirmModal from '../components/ConfirmModal';
import './Users.css';

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Modal de confirmation de suppression moderne
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });

  const [editingUser, setEditingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:8000/api/users');
      setUsers(res.data);
      setError(null);
    } catch (err) {
      setError('Impossible de charger la liste des utilisateurs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    try {
      await axios.post('http://localhost:8000/api/users', formData);
      setFormData({ name: '', email: '', password: '', role: 'user' });
      setSuccess('Utilisateur créé avec succès.');
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création.');
    }
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role || 'user'
    });
    setIsModalOpen(true);
    setError(null);
    setSuccess(null);
  };

  const closeEditModal = () => {
    setEditingUser(null);
    setFormData({ name: '', email: '', password: '', role: 'user' });
    setIsModalOpen(false);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setError(null);
    setSuccess(null);
    try {
      await axios.put(`http://localhost:8000/api/users/${editingUser.id}`, formData);
      setSuccess('Utilisateur mis à jour avec succès.');
      closeEditModal();
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la mise à jour.');
    }
  };

  const handleOpenDelete = (id) => {
    setItemToDelete(id);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!itemToDelete) return;
    setError(null);
    setSuccess(null);
    try {
      setDeleteLoading(true);
      await axios.delete(`http://localhost:8000/api/users/${itemToDelete}`);
      setSuccess('Utilisateur supprimé avec succès.');
      setDeleteModalOpen(false);
      setItemToDelete(null);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la suppression.');
    } finally {
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Chargement des utilisateurs en cours...</p>
      </div>
    );
  }

  return (
    <div className="users-page">
      <div className="users-header">
        <div>
          <h2>Gestion des Utilisateurs & Rôles</h2>
          <p className="page-subtitle">Administration des comptes d'accès, permissions et techniciens</p>
        </div>
      </div>

      {error && <div className="alert-box error">{error}</div>}
      {success && <div className="alert-box success">{success}</div>}

      <div className="users-create-card">
        <div className="form-title">
          <IconPlus size={18} />
          <h3>Ajouter un nouvel utilisateur</h3>
        </div>
        <form onSubmit={handleCreateSubmit} className="user-form-grid">
          <div className="form-group">
            <label>Nom complet</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Ex: Jean Dupont"
              required
            />
          </div>
          <div className="form-group">
            <label>Adresse Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="jean.dupont@agriphyto.com"
              required
            />
          </div>
          <div className="form-group">
            <label>Mot de passe</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Minimum 6 caractères"
              required
            />
          </div>
          <div className="form-group">
            <label>Rôle Système</label>
            <select name="role" value={formData.role} onChange={handleChange}>
              <option value="user">Technicien Agricole (Standard)</option>
              <option value="admin">Administrateur Exploitation</option>
            </select>
          </div>
          <div className="form-actions-full">
            <button type="submit" className="btn-primary">
              <IconCheck size={16} />
              Enregistrer l'utilisateur
            </button>
          </div>
        </form>
      </div>

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Date d'inscription</th>
              <th className="actions-cell">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="id-cell">#{u.id}</td>
                <td className="name-cell">
                  <strong>{u.name}</strong>
                </td>
                <td>{u.email}</td>
                <td>
                  <span className={`role-badge ${u.role === 'admin' ? 'role-admin' : 'role-user'}`}>
                    <IconShield size={12} />
                    {u.role === 'admin' ? 'Administrateur' : 'Technicien'}
                  </span>
                </td>
                <td className="date-cell">
                  {u.created_at ? new Date(u.created_at).toLocaleDateString('fr-FR') : '-'}
                </td>
                <td className="actions-cell">
                  <button className="btn-table-edit" onClick={() => openEditModal(u)}>
                    <IconEdit size={14} />
                    Modifier
                  </button>
                  <button className="btn-table-delete" onClick={() => handleOpenDelete(u.id)}>
                    <IconTrash size={14} />
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-card">
            <div className="modal-header">
              <div className="modal-header-title">
                <IconEdit size={18} />
                <h3>Modifier l'utilisateur #{editingUser?.id}</h3>
              </div>
              <button className="modal-close-btn" onClick={closeEditModal}>
                <IconClose size={16} />
              </button>
            </div>
            <form onSubmit={handleUpdateSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Nom complet</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Adresse Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Nouveau mot de passe (laisser vide pour ne pas modifier)</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Laisser vide pour conserver l'actuel"
                  />
                </div>
                <div className="form-group">
                  <label>Rôle Système</label>
                  <select name="role" value={formData.role} onChange={handleChange}>
                    <option value="user">Technicien Agricole (Standard)</option>
                    <option value="admin">Administrateur Exploitation</option>
                  </select>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-secondary" onClick={closeEditModal}>
                  Annuler
                </button>
                <button type="submit" className="btn-primary">
                  <IconCheck size={16} />
                  Enregistrer les modifications
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal moderne de confirmation de suppression */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Supprimer l'accès utilisateur"
        message="Êtes-vous certain de vouloir supprimer cet utilisateur de la plateforme ? Il ne pourra plus se connecter."
        confirmText="Supprimer définitivement"
        cancelText="Conserver l'utilisateur"
        type="danger"
        loading={deleteLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setDeleteModalOpen(false);
          setItemToDelete(null);
        }}
      />
    </div>
  );
}

export default Users;

