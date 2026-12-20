// Reusable loading / empty / success / error message (kind = loading | empty | ok | error)
export default function Status({ kind, children }) {
  return <p className={`state ${kind || ''}`} role="status" aria-live="polite">{children}</p>;
}
