import { useMemo, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useFetch } from "../hooks/useFetch.js";
import { useToast } from "../hooks/useToast.js";
import { questionService } from "../api/services.js";
import FormField from "../components/FormField.jsx";
import Message from "../components/Message.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import ConfirmModal from "../components/ConfirmModal.jsx";
import QuestionFormModal from "./QuestionFormModal.jsx";

const NEW_QUESTION = "new"; // marker for the create modal

export default function PanelQuestionsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: questions, loading, error, reload } = useFetch(() => questionService.list(), []);
  // category filter lives in the URL (?categoria=...) so the overview page can link to it
  const [params, setParams] = useSearchParams();
  const category = params.get("categoria") ?? "";
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  // null = closed, NEW_QUESTION = create, a question object = edit
  // the overview page can open the create modal directly (state.openNew)
  const [formQuestion, setFormQuestion] = useState(location.state?.openNew ? NEW_QUESTION : null);

  const categories = useMemo(() => [...new Set((questions ?? []).map((q) => q.category))].sort(), [questions]);

  const visible = useMemo(() => {
    const text = search.trim().toLowerCase();
    return (questions ?? [])
      .filter((q) => !category || q.category === category)
      .filter((q) => !text || q.statement.toLowerCase().includes(text) || q.options.some((o) => o.toLowerCase().includes(text)));
  }, [questions, category, search]);

  const changeCategory = (value) => setParams(value ? { categoria: value } : {});

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await questionService.remove(deleting.id);
      toast.success("Pregunta eliminada.");
      reload();
    } catch (err) {
      // 403 already shows its own toast from the API client
      if (err.status !== 403) toast.error(err.message);
    }
    setBusy(false);
    setDeleting(null);
  };

  const closeForm = () => {
    setFormQuestion(null);
    // forget "openNew" so a page reload doesn't open the modal again
    if (location.state?.openNew) navigate(location.pathname + location.search, { replace: true });
  };
  const afterSave = () => {
    closeForm();
    reload();
  };

  return (
    <>
      <header className="panel-header">
        <h1>Preguntas</h1>
        <button type="button" className="btn" onClick={() => setFormQuestion(NEW_QUESTION)}>Nueva pregunta</button>
      </header>

      <div className="fila">
        <FormField id="panelCategoria" label="Categoría" as="select" value={category} onChange={(e) => changeCategory(e.target.value)}>
          <option value="">Todas</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </FormField>
        <FormField id="panelBuscar" label="Buscar" type="search" placeholder="Texto de la pregunta u opción" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {loading && <Message type="cargando">Cargando preguntas...</Message>}
      {error && <ErrorMessage error={error} onRetry={reload} />}

      {questions && (
        <>
          <h2>{visible.length} de {questions.length} preguntas</h2>
          <div className="tabla-scroll">
            <table className="tabla">
              <thead>
                <tr><th>Enunciado</th><th>Categoría</th><th>Respuesta correcta</th><th className="num">Puntaje</th><th></th></tr>
              </thead>
              <tbody>
                {visible.length === 0 && (
                  <tr><td colSpan={5} className="vacia">No hay preguntas que coincidan.</td></tr>
                )}
                {visible.map((q) => (
                  <tr key={q.id}>
                    <td className="enunciado-celda">{q.statement}</td>
                    <td>{q.category}</td>
                    <td>{q.options[q.correctIndex]}</td>
                    <td className="num">{q.points}</td>
                    <td className="acciones-celda">
                      <button type="button" className="btn ghost sm" onClick={() => setFormQuestion(q)}>Editar</button>
                      <button type="button" className="btn ghost sm peligro" onClick={() => setDeleting(q)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {formQuestion && (
        <QuestionFormModal
          question={formQuestion === NEW_QUESTION ? null : formQuestion}
          categories={categories}
          onClose={closeForm}
          onSaved={afterSave}
        />
      )}

      {deleting && (
        <ConfirmModal title="¿Eliminar la pregunta?" confirmText="Sí, eliminar" busy={busy} onConfirm={confirmDelete} onCancel={() => setDeleting(null)}>
          «{deleting.statement}» dejará de aparecer en las partidas nuevas. Las partidas ya jugadas la conservan en su historial.
        </ConfirmModal>
      )}
    </>
  );
}
