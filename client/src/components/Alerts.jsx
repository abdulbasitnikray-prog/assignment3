export default function Alerts({ alerts }) {
  return <ul className="alertlist" aria-live="polite">{alerts.map((a, i) => <li key={i} className={a.level}>{a.text}</li>)}</ul>;
}
