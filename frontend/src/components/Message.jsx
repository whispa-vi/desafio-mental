// message box using the Parcial I styles: ok, error, info, loading
// `items` renders a list (e.g. form errors)
export default function Message({ type = "info", children, items }) {
  return (
    <div className={`resultado ${type}`} role={type === "error" ? "alert" : "status"}>
      {items && items.length > 0 ? (
        <ul>
          {/* dedupe - server can send the same message for several fields */}
          {[...new Set(items)].map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : (
        children
      )}
    </div>
  );
}
