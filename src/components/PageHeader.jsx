export default function PageHeader({ eyebrow, title, subtitle, as: Tag = 'h1' }) {
  return (
    <header className="page-header">
      {eyebrow ? <span className="eyebrow">{eyebrow}</span> : null}
      <Tag>{title}</Tag>
      {subtitle ? <p>{subtitle}</p> : null}
      <div className="section-rule" />
    </header>
  );
}
