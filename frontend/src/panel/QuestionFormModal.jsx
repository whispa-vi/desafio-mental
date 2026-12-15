import { useState } from "react";
import { questionService } from "../api/services.js";
import { useToast } from "../hooks/useToast.js";
import Modal from "../components/Modal.jsx";
import FormField from "../components/FormField.jsx";
import Message from "../components/Message.jsx";

const EMPTY = { category: "", statement: "", options: ["", "", "", ""], correctIndex: 0, points: 10 };

// create / edit a question in a modal, without leaving the question list
// question = null -> new question, otherwise the question to edit
export default function QuestionFormModal({ question, categories, onClose, onSaved }) {
  const toast = useToast();
  const editing = Boolean(question);
  const initial = question ?? EMPTY;
  const [form, setForm] = useState({
    category: initial.category,
    statement: initial.statement,
    options: [...initial.options],
    correctIndex: initial.correctIndex,
    points: initial.points,
  });
  const [errors, setErrors] = useState([]);
  const [saving, setSaving] = useState(false);

  const setField = (field, value) => setForm({ ...form, [field]: value });
  const setOption = (index, value) => setField("options", form.options.map((o, i) => (i === index ? value : o)));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setErrors([]);
    const data = { ...form, points: Number(form.points) };
    try {
      if (editing) {
        await questionService.update(question.id, data);
        toast.success("Pregunta modificada.");
      } else {
        await questionService.create(data);
        toast.success("Pregunta creada.");
      }
      onSaved();
    } catch (error) {
      // 403 already shows its own toast from the API client
      if (error.status !== 403) toast.error(error.message);
      setErrors(error.errors.length > 0 ? error.errors.map((e) => e.message) : [error.message]);
      setSaving(false);
    }
  };

  return (
    <Modal title={editing ? "Modificar pregunta" : "Nueva pregunta"} onClose={saving ? undefined : onClose}>
      <form onSubmit={handleSubmit} className="form-pregunta" noValidate>
        <FormField id="qCategory" label="Categoría" list="lista-categorias" value={form.category} onChange={(e) => setField("category", e.target.value)} />
        <datalist id="lista-categorias">
          {categories.map((c) => <option key={c} value={c} />)}
        </datalist>

        <div className="campo">
          <label htmlFor="qStatement">Enunciado</label>
          <textarea id="qStatement" rows={3} value={form.statement} onChange={(e) => setField("statement", e.target.value)} />
        </div>

        <fieldset className="opciones-form">
          <legend>Opciones (marcá la correcta)</legend>
          {form.options.map((option, index) => (
            <div key={index} className="opcion-form">
              <input
                type="radio"
                name="correcta"
                id={`qCorrect${index}`}
                checked={form.correctIndex === index}
                onChange={() => setField("correctIndex", index)}
                aria-label={`Opción ${index + 1} es la correcta`}
              />
              <input type="text" id={`qOption${index}`} value={option} placeholder={`Opción ${index + 1}`} onChange={(e) => setOption(index, e.target.value)} />
            </div>
          ))}
        </fieldset>

        <FormField id="qPoints" label="Puntaje" type="number" min={1} max={100} value={form.points} onChange={(e) => setField("points", e.target.value)} />

        {errors.length > 0 && <Message type="error" items={errors} />}

        <div className="acciones">
          <button type="submit" className="btn" disabled={saving}>{saving ? "Guardando..." : "Guardar"}</button>
          <button type="button" className="btn ghost" onClick={onClose} disabled={saving}>Cancelar</button>
        </div>
      </form>
    </Modal>
  );
}
