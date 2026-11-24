import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  IconLogo,
  IconShield,
  IconLeaf,
  IconEye,
  IconEyeOff,
  IconMail,
  IconLock,
  IconGlobe,
  IconChevronDown,
  IconLoginArrow,
  IconTrendingUp,
  IconShieldCheck
} from '../components/Icons';
import loginIllustration from '../assets/login-illustration.png';
import './Login.css';

function Login() {
  const [formData, setFormData] = useState({
    email: 'admin@agriphyto.com',
    password: 'admin123'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedRole, setSelectedRole] = useState('admin');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleFillDemo = (role) => {
    setSelectedRole(role);
    if (role === 'admin') {
      setFormData({
        email: 'admin@agriphyto.com',
        password: 'admin123'
      });
    } else {
      setFormData({
        email: 'user@agriphyto.com',
        password: 'user123'
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await axios.post('http://localhost:8000/api/login', {
        email: formData.email,
        password: formData.password
      });

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/');
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Identifiants incorrects. Veuillez vérifier votre adresse email et votre mot de passe."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page-container">
      {/* ========================================================
          PANNEAU GAUCHE : HERO AGRONOMIQUE & ILLUSTRATION AVEC VAGUE SVG
          ======================================================== */}
      <div className="login-left-pane">
        {/* Vague SVG organique avec liseré vert fluo */}
        <svg
          className="login-wave-divider"
          viewBox="0 0 140 1000"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Extension bleu nuit */}
          <path
            d="M0,0 L90,0 C130,220 140,290 85,480 C35,650 65,780 135,1000 L0,1000 Z"
            fill="#091830"
          />
          {/* Liseré vert vibrant */}
          <path
            d="M90,0 C130,220 140,290 85,480 C35,650 65,780 135,1000"
            stroke="#84cc16"
            strokeWidth="7"
            strokeLinecap="round"
          />
          {/* Touche vert fluo en haut à droite */}
          <path
            d="M90,0 C105,40 120,60 140,0 Z"
            fill="#84cc16"
          />
        </svg>

        <div className="left-pane-inner">
          {/* En-tête de marque */}
          <div className="left-brand-row">
            <IconLogo size={34} color="#84cc16" />
            <div className="left-brand-titles">
              <span className="brand-bold">Gestion</span>
              <span className="brand-green">Phytosanitaire</span>
            </div>
          </div>

          {/* Titre & Slogan */}
          <div className="left-hero-text">
            <h1 className="hero-headline">
              Protégeons nos cultures,<br />
              <span className="hero-headline-green">préservons notre avenir</span>
            </h1>
            <p className="hero-subline">
              Une solution moderne pour gérer vos cultures, maladies et traitements phytosanitaires.
            </p>
          </div>

          {/* Illustration de l'agronome & drone agricole (zoom équilibré, taille maîtrisée) */}
          <div className="left-illustration-wrap">
            <img
              src={loginIllustration}
              alt="Agronome et drone de pulvérisation agricole"
              className="left-illustration-img"
            />
          </div>

          {/* 3 Caractéristiques Clés en bas */}
          <div className="left-footer-features">
            <div className="feature-item">
              <IconShieldCheck size={18} color="#84cc16" />
              <span>Suivi en temps réel</span>
            </div>
            <div className="feature-item">
              <IconTrendingUp size={18} color="#84cc16" />
              <span>Gestion intelligente</span>
            </div>
            <div className="feature-item">
              <IconLeaf size={18} color="#84cc16" />
              <span>Agriculture durable</span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          PANNEAU DROIT : FORMULAIRE DE CONNEXION ÉPURÉ (FOND BLANC)
          ======================================================== */}
      <div className="login-right-pane">
        {/* Sélecteur de langue en haut à droite */}
        <div className="login-top-actions">
          <div className="lang-pill" title="Langue de l'interface">
            <IconGlobe size={15} color="#1e293b" />
            <span className="lang-code">FR</span>
            <IconChevronDown size={14} color="#64748b" />
          </div>
        </div>

        {/* Conteneur de connexion épuré sans rectangles superflus */}
        <div className="login-form-center">
          <div className="login-card-header">
            <div className="brand-leaf-icon">
              <IconLogo size={52} color="#84cc16" />
            </div>
            <h2 className="login-main-title">Connexion</h2>
            <p className="login-subtitle">Accédez à votre espace Gestion Phytosanitaire</p>
          </div>

          {error && (
            <div className="login-error-alert" role="alert">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            {/* Champ 1 : Adresse Email */}
            <div className="form-group">
              <label className="form-label" htmlFor="email">
                <IconMail size={15} color="#1e293b" />
                <span>Adresse Email Professionnelle</span>
              </label>
              <div className="input-field-wrapper">
                <span className="input-field-icon">
                  <IconMail size={16} color="#94a3b8" />
                </span>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="exemple@domaine.com"
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {/* Champ 2 : Mot de passe */}
            <div className="form-group">
              <label className="form-label" htmlFor="password">
                <IconLock size={15} color="#1e293b" />
                <span>Mot de passe</span>
              </label>
              <div className="input-field-wrapper">
                <span className="input-field-icon">
                  <IconLock size={16} color="#94a3b8" />
                </span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Votre mot de passe"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="input-eye-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  title={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                  {showPassword ? (
                    <IconEyeOff size={16} color="#94a3b8" />
                  ) : (
                    <IconEye size={16} color="#94a3b8" />
                  )}
                </button>
              </div>
            </div>

            {/* Bouton Principal Vert Vif */}
            <button
              type="submit"
              className="btn-login-submit"
              disabled={loading}
            >
              {loading ? (
                <span>Vérification...</span>
              ) : (
                <>
                  <IconLoginArrow size={18} color="#091830" />
                  <span>Se connecter</span>
                </>
              )}
            </button>
          </form>

          {/* Séparateur élégant "Ou" */}
          <div className="login-divider-row">
            <span className="divider-line"></span>
            <span className="divider-text">Ou</span>
            <span className="divider-line"></span>
          </div>

          {/* Bouton Secondaire : Accès Rapide Profils */}
          <button
            type="button"
            className="btn-login-secondary"
            onClick={() => handleFillDemo(selectedRole === 'admin' ? 'user' : 'admin')}
            title="Basculer rapidement entre Admin et Technicien"
          >
            <IconShield size={16} color="#1e293b" />
            <span>
              {selectedRole === 'admin'
                ? 'Accès Administrateur (Actif)'
                : 'Accès Technicien (Actif)'}
            </span>
          </button>

          {/* Lien alternatif pour basculer en un clic */}
          <div className="demo-toggle-hint">
            <button
              type="button"
              className="btn-subtle-switch"
              onClick={() => handleFillDemo(selectedRole === 'admin' ? 'user' : 'admin')}
            >
              {selectedRole === 'admin'
                ? 'Tester en tant que Technicien de terrain'
                : 'Tester en tant qu’Administrateur'}
            </button>
          </div>

          {/* Pied de page Sécurité */}
          <div className="login-trust-footer">
            <IconShieldCheck size={16} color="#84cc16" />
            <span>Connexion sécurisée • Données protégées</span>
          </div>
        </div>

        {/* Filigrane décoratif subtil de feuilles en bas à droite */}
        <div className="watermark-leaf-decor" aria-hidden="true">
          <IconLogo size={180} color="#84cc16" />
        </div>
      </div>
    </div>
  );
}

export default Login;
