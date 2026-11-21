import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { IconLogo, IconShield, IconCheck } from '../components/Icons';
import './Login.css';

function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: 'admin@agriphyto.com',
    password: 'admin123',
    password_confirmation: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFillDemo = (type) => {
    if (type === 'admin') {
      setFormData({
        ...formData,
        email: 'admin@agriphyto.com',
        password: 'admin123'
      });
    } else {
      setFormData({
        ...formData,
        email: 'user@agriphyto.com',
        password: 'user123'
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (isRegister) {
        if (formData.password !== formData.password_confirmation) {
          setError('La confirmation du mot de passe ne correspond pas.');
          setLoading(false);
          return;
        }

        const res = await axios.post('http://localhost:8000/api/register', {
          name: formData.name,
          email: formData.email,
          password: formData.password,
          password_confirmation: formData.password_confirmation
        });

        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setSuccess('Compte créé avec succès. Redirection...');
        setTimeout(() => navigate('/'), 800);
      } else {
        const res = await axios.post('http://localhost:8000/api/login', {
          email: formData.email,
          password: formData.password
        });

        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        navigate('/');
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Erreur d\'authentification. Veuillez vérifier les informations saisies.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-brand-badge">
            <IconLogo size={28} color="#22c55e" />
            <span className="login-brand-name">AgriPhyto Enterprise</span>
          </div>
          <h2>{isRegister ? 'Créer un compte professionnel' : 'Portail Agricole Centralisé'}</h2>
          <p className="login-subtitle">
            {isRegister
              ? 'Renseignez vos coordonnées pour accéder au système de suivi'
              : 'Authentification sécurisée — Système de Gestion Phytosanitaire'}
          </p>
        </div>

        {error && <div className="login-error-message">{error}</div>}
        {success && <div className="login-success-message">{success}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          {isRegister && (
            <div className="form-group">
              <label>Nom complet / Responsable</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Ex: Jean Martin"
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Adresse Email Professionnelle</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="directeur@agriphyto.com"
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
              placeholder="••••••••"
              required
            />
          </div>

          {isRegister && (
            <div className="form-group">
              <label>Confirmer le mot de passe</label>
              <input
                type="password"
                name="password_confirmation"
                value={formData.password_confirmation}
                onChange={handleChange}
                placeholder="••••••••"
                required
              />
            </div>
          )}

          <button type="submit" className="login-submit-btn" disabled={loading}>
            {loading
              ? 'Traitement en cours...'
              : isRegister
              ? 'Finaliser l\'inscription'
              : 'Connexion à l\'Exploitation'}
          </button>
        </form>

        <div className="login-mode-switch">
          {isRegister ? (
            <p>
              Vous avez déjà un compte ?{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setIsRegister(false);
                  setError(null);
                }}
              >
                Se connecter
              </button>
            </p>
          ) : (
            <p>
              Nouveau collaborateur ?{' '}
              <button
                type="button"
                className="link-btn"
                onClick={() => {
                  setIsRegister(true);
                  setError(null);
                }}
              >
                Créer un compte
              </button>
            </p>
          )}
        </div>

        {!isRegister && (
          <div className="login-credentials-panel">
            <div className="creds-title">
              <IconShield size={14} />
              <span>Comptes pré-configurés de test</span>
            </div>
            <div className="creds-list">
              <div className="creds-item" onClick={() => handleFillDemo('admin')}>
                <div className="creds-role">Administrateur</div>
                <div className="creds-detail">admin@agriphyto.com | admin123</div>
                <button type="button" className="btn-use-creds">Utiliser</button>
              </div>
              <div className="creds-item" onClick={() => handleFillDemo('user')}>
                <div className="creds-role">Technicien Agricole</div>
                <div className="creds-detail">user@agriphyto.com | user123</div>
                <button type="button" className="btn-use-creds">Utiliser</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Login;
