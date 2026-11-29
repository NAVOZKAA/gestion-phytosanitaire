import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  IconUsers,
  IconPlus,
  IconEdit,
  IconTrash,
  IconClose,
  IconCheck,
  IconShield,
  IconEye,
  IconEyeOff
} from '../components/Icons';
import ConfirmModal from '../components/ConfirmModal';
import PageScenicHeader from '../components/PageScenicHeader';
import './Users.css';

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Filtres & Recherche
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // Modal de confirmation de suppression moderne
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // Formulaire d'ajout
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user'
  });
  const [showCreatePassword, setShowCreatePassword] = useState(false);

  // Formulaire d'édition
  const [editingUser, setEditingUser] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);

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
    setShowEditPassword(false);
    setIsModalOpen(true);
    setError(null);
    setSuccess(null);
  };

  const closeEditModal = () => {
    setEditingUser(null);
    setFormData({ name: '', email: '', password: '', role: 'user' });
    setShowEditPassword(false);
    setIsModalOpen(false);
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setError(null);
    setSuccess(null);

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        role: formData.role
      };

      // N'envoyer le mot de passe que si l'admin en a saisi un nouveau
      if (formData.password && formData.password.trim().length > 0) {
        payload.password = formData.password.trim();
      }

      await axios.put(`http://localhost:8000/api/users/${editingUser.id}`, payload);
      setSuccess('Utilisateur et mot de passe mis à jour avec succès.');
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

  // Filtrage des utilisateurs
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const totalUsers = users.length;
  const adminCount = users.filter((u) => u.role === 'admin').length;
  const techCount = users.filter((u) => u.role === 'user').length;

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner"></div>
        <p>Chargement des utilisateurs en cours...</p>
      </div>
    );
  }

  return (
    <div className="page-scenic-container">
      <PageScenicHeader
        icon={<IconUsers size={26} color="#84cc16" />}
        title="Paramètres : Utilisateurs & Rôles"
        subtitle="Administration des comptes d'accès, permissions et gestion des mots de passe"
      />

      {error && <div className="alert-box error">{error}</div>}
      {success && <div className="alert-box success">{success}</div>}

      {/* KPI METRICS COMPTES */}
      <div className="users-stats-row">
        <div className="user-stat-card">
          <div className="stat-icon-circle green">
            <IconUsers size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-number">{totalUsers}</span>
            <span className="stat-label">Comptes enregistrés</span>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="stat-icon-circle purple">
            <IconShield size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-number">{adminCount}</span>
            <span className="stat-label">Administrateurs</span>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="stat-icon-circle blue">
            <IconShield size={20} />
          </div>
          <div className="stat-info">
            <span className="stat-number">{techCount}</span>
            <span className="stat-label">Techniciens Agricoles</span>
          </div>
        </div>
      </div>

      {/* CRÉATION RAPIDE D'UTILISATEUR */}
      <div className="users-create-card">
        <div className="form-title">
          <IconPlus size={18} />
          <h3>Ajouter un nouveau collaborateur</h3>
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
            <label>Mot de passe initial</label>
            <div className="password-input-wrapper">
              <input
                type={showCreatePassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Min. 6 caractères"
                required
              />
              <button
                type="button"
                className="btn-eye-toggle"
                onClick={() => setShowCreatePassword(!showCreatePassword)}
                title={showCreatePassword ? 'Masquer' : 'Afficher'}
              >
                {showCreatePassword ? <IconEyeOff size={15} /> : <IconEye size={15} />}
              </button>
            </div>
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
              Créer le compte
            </button>
          </div>
        </form>
      </div>

      {/* BARRE DE RECHERCHE ET FILTRES */}
      <div className="users-filter-bar">
        <div className="search-input-box">
          <input
            type="text"
            placeholder="Rechercher par nom ou adresse email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="role-filter-group">
          <button
            type="button"
            className={`filter-btn ${roleFilter === 'all' ? 'active' : ''}`}
            onClick={() => setRoleFilter('all')}
          >
            Tous ({totalUsers})
          </button>
          <button
            type="button"
            className={`filter-btn ${roleFilter === 'admin' ? 'active' : ''}`}
            onClick={() => setRoleFilter('admin')}
          >
            Admins ({adminCount})
          </button>
          <button
            type="button"
            className={`filter-btn ${roleFilter === 'user' ? 'active' : ''}`}
            onClick={() => setRoleFilter('user')}
          >
            Techniciens ({techCount})
          </button>
        </div>
      </div>

      {/* TABLEAU DES UTILISATEURS */}
      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Collaborateur</th>
              <th>Email</th>
              <th>Rôle</th>
              <th>Date d'inscription</th>
              <th className="actions-cell">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '36px', color: '#64748b' }}>
                  Aucun utilisateur ne correspond à votre recherche.
                </td>
              </tr>
            ) : (
              filteredUsers.map((u) => (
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
                    <button
                      type="button"
                      className="btn-table-edit"
                      onClick={() => openEditModal(u)}
                      title="Modifier les coordonnées et le mot de passe"
                    >
                      <IconEdit size={14} />
                      Modifier / Mot de passe
                    </button>
                    <button
                      type="button"
                      className="btn-table-delete"
                      onClick={() => handleOpenDelete(u.id)}
                      title="Supprimer définitivement cet utilisateur"
                    >
                      <IconTrash size={14} />
                      Supprimer
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL D'ÉDITION D'UTILISATEUR & MOT DE PASSE */}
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
                  <div className="label-with-hint">
                    <label>Nouveau mot de passe</label>
                    <span className="hint-tag">Optionnel</span>
                  </div>
                  <div className="password-input-wrapper">
                    <input
                      type={showEditPassword ? 'text' : 'password'}
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Laisser vide pour conserver le mot de passe actuel"
                    />
                    <button
                      type="button"
                      className="btn-eye-toggle"
                      onClick={() => setShowEditPassword(!showEditPassword)}
                      title={showEditPassword ? 'Masquer' : 'Afficher'}
                    >
                      {showEditPassword ? <IconEyeOff size={15} /> : <IconEye size={15} />}
                    </button>
                  </div>
                  <small className="form-hint-text">
                    Laissez ce champ vide pour ne pas modifier le mot de passe existant de l'utilisateur.
                  </small>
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

      {/* MODAL MODERNE DE CONFIRMATION DE SUPPRESSION */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Supprimer l'accès utilisateur"
        message="Êtes-vous certain de vouloir supprimer cet utilisateur de la plateforme ? Il ne pourra plus se connecter à l'exploitation."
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
