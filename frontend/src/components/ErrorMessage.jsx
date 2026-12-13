import Message from "./Message.jsx";

// request error + retry button
export default function ErrorMessage({ error, onRetry }) {
  return (
    <>
      <Message type="error">{error.message}</Message>
      {onRetry && (
        <button type="button" className="btn ghost sm reintentar" onClick={onRetry}>
          Volver a intentar
        </button>
      )}
    </>
  );
}
