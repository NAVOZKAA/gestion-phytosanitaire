import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  IconLogo,
  IconLeaf,
  IconEye,
  IconEyeOff,
  IconMail,
  IconLock,
  IconGlobe,
  IconChevronDown,
  IconLoginArrow,
  IconTrendingUp,
  IconShieldCheck,
  IconUsers
} from '../components/Icons';
import loginIllustration from '../assets/login-illustration.png';
import './Login.css';

function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSwitchMode = () => {
    setIsRegister((prev) => !prev);
    setError(null);
    setShowPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (isRegister && formData.password !== formData.password_confirmation) {
      setError('Les mots de passe ne correspondent pas.');
      setLoading(false);
      return;
    }

    try {
      const endpoint = isRegister
        ? 'http://localhost:8000/api/register'
        : 'http://localhost:8000/api/login';

      const payload = isRegister
        ? {
            name: formData.name,
            email: formData.email,
            password: formData.password,
            password_confirmation: formData.password_confirmation
          }
        : {
            email: formData.email,
            password: formData.password
          };

      const res = await axios.post(endpoint, payload);

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      navigate('/');
    } catch (err) {
      const status = err.response?.status;
      const apiMsg = err.response?.data?.message;
      const fieldErrors = err.response?.data?.errors;
      const firstFieldError = fieldErrors ? Object.values(fieldErrors)[0]?.[0] : null;
      const isTechnicalLeak = typeof apiMsg === 'string' && /SQLSTATE|Connection:|SELECT\s+/i.test(apiMsg);

      if (!err.response || status >= 500 || isTechnicalLeak) {
        setError('Le service est temporairement indisponible. Veuillez réessayer dans un instant.');
      } else {
        setError(
          firstFieldError ||
          apiMsg ||
          (isRegister
            ? "Impossible de créer le compte. Vérifiez les informations saisies."
            : "Identifiants incorrects. Veuillez vérifier votre adresse email et votre mot de passe.")
        );
      }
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
          viewBox="0 0 150 1000"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Extension bleu nuit */}
          <path
            d="M0,0 L45,0 C115,200 135,320 70,500 C15,670 55,820 130,1000 L0,1000 Z"
            fill="#091830"
          />
          {/* Liseré vert vibrant */}
          <path
            d="M45,0 C115,200 135,320 70,500 C15,670 55,820 130,1000"
            stroke="#84cc16"
            strokeWidth="6"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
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
            <h2 className="login-main-title">{isRegister ? 'Inscription' : 'Connexion'}</h2>
            <p className="login-subtitle">
              {isRegister
                ? 'Créez un compte Administrateur pour gérer votre exploitation'
                : 'Accédez à votre espace Gestion Phytosanitaire'}
            </p>
          </div>

          {error && (
            <div className="login-error-alert" role="alert">
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            {isRegister && (
              <div className="form-group">
                <label className="form-label" htmlFor="name">
                  <IconUsers size={15} color="#1e293b" />
                  <span>Nom complet</span>
                </label>
                <div className="input-field-wrapper">
                  <span className="input-field-icon">
                    <IconUsers size={16} color="#94a3b8" />
                  </span>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Votre nom complet"
                    autoComplete="name"
                    required
                  />
                </div>
              </div>
            )}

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
                  placeholder={isRegister ? 'Minimum 6 caractères' : 'Votre mot de passe'}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  minLength={isRegister ? 6 : undefined}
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

            {isRegister && (
              <div className="form-group">
                <label className="form-label" htmlFor="password_confirmation">
                  <IconLock size={15} color="#1e293b" />
                  <span>Confirmer le mot de passe</span>
                </label>
                <div className="input-field-wrapper">
                  <span className="input-field-icon">
                    <IconLock size={16} color="#94a3b8" />
                  </span>
                  <input
                    id="password_confirmation"
                    type={showPassword ? 'text' : 'password'}
                    name="password_confirmation"
                    value={formData.password_confirmation}
                    onChange={handleChange}
                    placeholder="Répétez votre mot de passe"
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />
                </div>
              </div>
            )}

            {/* Bouton Principal Vert Vif */}
            <button
              type="submit"
              className="btn-login-submit"
              disabled={loading}
            >
              {loading ? (
                <span>{isRegister ? 'Création...' : 'Vérification...'}</span>
              ) : (
                <>
                  <IconLoginArrow size={18} color="#091830" />
                  <span>{isRegister ? 'Créer mon compte' : 'Se connecter'}</span>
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

          {/* Bouton Secondaire : Bascule Connexion / Inscription */}
          <button
            type="button"
            className="btn-login-secondary"
            onClick={handleSwitchMode}
          >
            <IconUsers size={16} color="#1e293b" />
            <span>
              {isRegister
                ? 'Déjà un compte ? Se connecter'
                : 'Créer un compte Administrateur'}
            </span>
          </button>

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
