export default function PageShell({ eyebrow, title, description, action, children }) {
  return <div className="workspace-width workspace">
    <header className="page-heading">
      <div>
        <span className="kicker">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </header>
    {children}
  </div>;
}
