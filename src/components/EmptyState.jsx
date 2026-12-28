export default function EmptyState({ icon, title, text, actions, error = false }) {
  return (
    <div className={`empty-state${error ? ' is-error' : ''}`} role={error ? 'alert' : 'status'}>
      {icon ? <div className="empty-state-icon">{icon}</div> : null}
      {title ? <h3>{title}</h3> : null}
      {text ? <p>{text}</p> : null}
      {actions ? <div className="empty-actions">{actions}</div> : null}
    </div>
  );
}
