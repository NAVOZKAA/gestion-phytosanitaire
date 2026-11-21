import "./Maladies.css";
import { useState, useEffect } from "react";
import api from "../services/api";

function Maladies() {
  const [maladies, setMaladies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [nom, setNom] = useState("");
  const [description, setDescription] = useState("");
  const [symptomes, setSymptomes] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");

  const fetchMaladies = async () => {
    try {
      const response = await api.get("/maladies");
      setMaladies(response.data);
      setError("");
    } catch (err) {
      setError("Impossible de charger les maladies.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaladies();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!nom.trim() || !description.trim() || !symptomes.trim()) {
      alert("Veuillez remplir tous les champs");
      return;
    }

    const data = {
      nom,
      description,
      symptomes
    };

    try {
      if (editingId === null) {
        await api.post("/maladies", data);
      } else {
        await api.put(`/maladies/${editingId}`, data);
      }

      setNom("");
      setDescription("");
      setSymptomes("");
      setEditingId(null);

      await fetchMaladies();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de l'enregistrement de la maladie.");
    }
  };

  function handleEdit(id) {
    const maladie = maladies.find((maladie) => maladie.id === id);
    setNom(maladie.nom);
    setDescription(maladie.description);
    setSymptomes(maladie.symptomes);
    setEditingId(id);
  }

  function handleCancelEdit() {
    setEditingId(null);
    setNom("");
    setDescription("");
    setSymptomes("");
  }

  const handleDelete = async (id) => {
    if (window.confirm("Voulez-vous vraiment supprimer cette maladie ?")) {
      try {
        await api.delete(`/maladies/${id}`);
        await fetchMaladies();
      } catch (err) {
        console.error(err);
        alert("Erreur lors de la suppression.");
      }
    }
  };

  const filtredMaladie = maladies.filter((maladie) =>
    maladie.nom.toLowerCase().includes(submittedSearch.toLowerCase())
  );

  function handlesearch() {
    return setSubmittedSearch(searchTerm.trim());
  }

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner"></div>
        <p>Chargement des maladies...</p>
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
    <div className="maladies-page">
      <div className="maladies-header">
        <div>
          <h1 className="maladies-title">Gestion des maladies</h1>
          <p className="maladies-subtitle">
            Recensement et diagnostic des affections phytosanitaires
          </p>
        </div>
      </div>

      <div className="maladies-content">
        <div className="maladies-card">
          <div className="card-header">
            <h2>Liste des maladies recensées</h2>
            <span className="card-caption">
              Identification des symptômes et descriptions pathologiques
            </span>
          </div>

          <div className="search-container">
            <div className="maladies-search-bar">
              <input
                type="text"
                placeholder="Rechercher une maladie par nom..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button className="btn-search" onClick={handlesearch}>
                Rechercher
              </button>
            </div>
          </div>

          <div className="table-responsive">
            <table className="maladies-table">
              <thead>
                <tr>
                  <th>Nom</th>
                  <th>Description</th>
                  <th>Symptômes</th>
                  <th className="th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtredMaladie.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="empty-state">
                      Aucune maladie trouvée.
                    </td>
                  </tr>
                ) : (
                  filtredMaladie.map((maladie) => (
                    <tr
                      key={maladie.id}
                      className={editingId === maladie.id ? "row-editing" : ""}
                    >
                      <td className="cell-maladie-nom">
                        <span className="maladie-indicator"></span>
                        {maladie.nom}
                      </td>
                      <td className="cell-description">{maladie.description}</td>
                      <td>
                        <span className="badge-symptome">{maladie.symptomes}</span>
                      </td>
                      <td className="cell-actions">
                        <button
                          type="button"
                          className="edit-button"
                          onClick={() => handleEdit(maladie.id)}
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => handleDelete(maladie.id)}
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
          <div className="maladies-form-card">
            <div className="card-header">
              <h2>Ajouter une maladie</h2>
              <span className="card-caption">
                Renseignez les détails pathologiques
              </span>
            </div>

            <form className="maladies-form" onSubmit={handleSubmit}>
              <div className="form-groupe">
                <label htmlFor="nom">Nom de la maladie</label>
                <input
                  id="nom"
                  type="text"
                  placeholder="Ex: Mildiou, Oïdium..."
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                />
              </div>

              <div className="form-groupe">
                <label htmlFor="description">Description de la maladie</label>
                <input
                  id="description"
                  type="text"
                  placeholder="Ex: Maladie fongique..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-groupe">
                <label htmlFor="symptomes">Symptômes</label>
                <input
                  id="symptomes"
                  type="text"
                  placeholder="Ex: Taches brunes, poudre blanche..."
                  value={symptomes}
                  onChange={(e) => setSymptomes(e.target.value)}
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
                <h2>🦠 Modifier la maladie</h2>
                <span>Mettez à jour les caractéristiques pathologiques</span>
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
                  <label htmlFor="modal-maladie-nom">Nom de la maladie</label>
                  <input
                    id="modal-maladie-nom"
                    type="text"
                    placeholder="Ex: Mildiou, Oïdium..."
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                  />
                </div>

                <div className="form-groupe">
                  <label htmlFor="modal-maladie-desc">Description de la maladie</label>
                  <input
                    id="modal-maladie-desc"
                    type="text"
                    placeholder="Ex: Maladie fongique..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>

                <div className="form-groupe">
                  <label htmlFor="modal-maladie-symp">Symptômes</label>
                  <input
                    id="modal-maladie-symp"
                    type="text"
                    placeholder="Ex: Taches brunes, poudre blanche..."
                    value={symptomes}
                    onChange={(e) => setSymptomes(e.target.value)}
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

export default Maladies;
