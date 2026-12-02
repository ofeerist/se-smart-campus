interface Props {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  help: string;
  error?: string;
}
export default function TimeField({ id, label, value, onChange, help, error }: Props) {
  return <div>
    <label htmlFor={id} className="block text-sm font-medium">{label}</label>
    <input id={id} type="text" maxLength={5} autoComplete="off" placeholder="HH:MM" value={value}
      onChange={event => onChange(event.target.value)} aria-invalid={!!error}
      aria-describedby={`${id}-help${error ? ` ${id}-error` : ''}`}
      className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-base" />
    <p id={`${id}-help`} className="mt-1 text-xs text-slate-600">{help}</p>
    {error && <p id={`${id}-error`} className="mt-1 text-sm text-rose-700">{error}</p>}
  </div>;
}
