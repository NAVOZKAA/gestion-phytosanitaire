import { useState, useEffect } from "react";
import "./Traitements.css";
import api from "../services/api";

function Traitements() {
  const [traitements, setTraitements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [produit, setProduit] = useState("");
  const [dosage, setDosage] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");

  const fetchTraitements = async () => {
    try {
      const response = await api.get("/traitements");
      setTraitements(response.data);
      setError("");
    } catch (err) {
      setError("Impossible de charger les traitements.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTraitements();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nom.trim() || !description.trim() || !produit.trim() || !dosage.trim()) {
      alert("Veuillez remplir tous les champs");
      return;
    }

    const data = {
      nom,
      description,
      produit,
      dosage
    };

    try {
      if (editingId === null) {
        await api.post("/traitements", data);
      } else {
        await api.put(`/traitements/${editingId}`, data);
      }

      handleCancelEdit();
      await fetchTraitements();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l'enregistrement du traitement.");
    }
  };

  function handleEdit(id) {
    const traitement = traitements.find((traitement) => traitement.id === id);

    setNom(traitement.nom);
    setDescription(traitement.description);
    setProduit(traitement.produit);
    setDosage(traitement.dosage);
    setEditingId(id);
  }

  function handleCancelEdit() {
    setEditingId(null);
    setNom("");
    setDescription("");
    setProduit("");
    setDosage("");
  }

  const handleDelete = async (id) => {
    if (window.confirm("Voulez-vous vraiment supprimer ce traitement ?")) {
      try {
        await api.delete(`/traitements/${id}`);
        await fetchTraitements();
      } catch (err) {
        console.error(err);
        alert("Erreur lors de la suppression.");
      }
    }
  };

  function handleSearch() {
    setSubmittedSearch(searchTerm.trim());
  }

  const filteredTraitements = traitements.filter((traitement) =>
    traitement.nom.toLowerCase().includes(submittedSearch.toLowerCase())
  );

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Chargement des traitements...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-error" role="alert">
        <span>⚠️</span> {error}
      </div>
    );
  }

  return (
    <div className="traitements-page">
      <div className="traitements-header">
        <div>
          <h1 className="traitements-title">Gestion des traitements</h1>
          <p className="traitements-subtitle">
            Protocoles et posologies des traitements phytosanitaires
          </p>
        </div>
      </div>

      <div className="traitements-content">
        <div className="traitements-card">
          <div className="card-header">
            <h2>Liste des traitements</h2>
            <span className="card-caption">
              Aperçu des protocoles, produits phytosanitaires et dosages
            </span>
          </div>

          <div className="search-container">
            <div className="traitements-search-bar">
              <input
                type="text"
                placeholder="Rechercher un traitement par nom..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button
                type="button"
                className="btn-search"
                onClick={handleSearch}
              >
                Rechercher
              </button>
            </div>
          </div>

          <div className="table-responsive">
            <table className="traitements-table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Description</th>
                  <th>Produit</th>
                  <th>Dosage</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTraitements.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      Aucun traitement trouvé.
                    </td>
                  </tr>
                ) : (
                  filteredTraitements.map((traitement) => (
                    <tr
                      key={traitement.id}
                      className={editingId === traitement.id ? "row-editing" : ""}
                    >
                      <td className="cell-traitement-nom">
                        <span className="traitement-indicator"></span>
                        {traitement.nom}
                      </td>
                      <td className="cell-description">{traitement.description}</td>
                      <td>
                        <span className="badge-produit">{traitement.produit}</span>
                      </td>
                      <td>
                        <span className="badge-dosage">{traitement.dosage}</span>
                      </td>
                      <td className="cell-actions">
                        <button
                          type="button"
                          className="edit-button"
                          onClick={() => handleEdit(traitement.id)}
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => handleDelete(traitement.id)}
                        >
                          Supprimer
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {editingId === null && (
          <div className="traitements-form-card">
            <div className="card-header">
              <h2>Ajouter un traitement</h2>
              <span className="card-caption">
                Renseignez le protocole et dosage
              </span>
            </div>

            <form className="traitements-form" onSubmit={handleSubmit}>
              <div className="form-groupe">
                <label htmlFor="nom">Nom du traitement</label>
                <input
                  id="nom"
                  type="text"
                  placeholder="Ex: Traitement antifongique..."
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                />
              </div>

              <div className="form-groupe">
                <label htmlFor="description">Description</label>
                <input
                  id="description"
                  type="text"
                  placeholder="Ex: Contre les maladies foliaires..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-groupe">
                <label htmlFor="produit">Produit phytosanitaire</label>
                <input
                  id="produit"
                  type="text"
                  placeholder="Ex: Bouillie bordelaise..."
                  value={produit}
                  onChange={(e) => setProduit(e.target.value)}
                />
              </div>

              <div className="form-groupe">
                <label htmlFor="dosage">Dosage recommandé</label>
                <input
                  id="dosage"
                  type="text"
                  placeholder="Ex: 2 g/L, 100 ml/ha..."
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                />
              </div>

              <div className="form-actions">
                <button type="submit" className="btn-submit">
                  Ajouter
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {editingId !== null && (
        <div className="modal-overlay" onClick={handleCancelEdit}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-header-text">
                <h2>💊 Modifier le traitement</h2>
                <span>Ajustez les paramètres du protocole</span>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={handleCancelEdit}
                title="Fermer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-groupe">
                  <label htmlFor="modal-traitement-nom">Nom du traitement</label>
                  <input
                    id="modal-traitement-nom"
                    type="text"
                    placeholder="Ex: Traitement antifongique..."
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                  />
                </div>

                <div className="form-groupe">
                  <label htmlFor="modal-traitement-desc">Description</label>
                  <input
                    id="modal-traitement-desc"
                    type="text"
                    placeholder="Ex: Contre les maladies foliaires..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="form-groupe">
                  <label htmlFor="modal-traitement-prod">Produit phytosanitaire</label>
                  <input
                    id="modal-traitement-prod"
                    type="text"
                    placeholder="Ex: Bouillie bordelaise..."
                    value={produit}
                    onChange={(e) => setProduit(e.target.value)}
                  />
                </div>

                <div className="form-groupe">
                  <label htmlFor="modal-traitement-dose">Dosage recommandé</label>
                  <input
                    id="modal-traitement-dose"
                    type="text"
                    placeholder="Ex: 2 g/L, 100 ml/ha..."
                    value={dosage}
                    onChange={(e) => setDosage(e.target.value)}
                  />
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={handleCancelEdit}
                  >
                    Annuler
                  </button>
                  <button type="submit" className="btn-submit">
                    Enregistrer les modifications
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Traitements;
