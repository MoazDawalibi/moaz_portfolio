import { useCallback, useEffect, useState } from "react";
import { request } from "./api";
import { t } from "./i18n";
import type { Locale } from "./types";

export function Notice({
  message,
  success = false,
}: {
  message: string;
  success?: boolean;
}) {
  return (
    <p
      className={success ? "notice success" : "notice error"}
      role={success ? "status" : "alert"}
    >
      {message}
    </p>
  );
}
export function Field({
  label,
  value,
  onChange,
  type = "text",
  required = false,
  hint,
}: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  hint?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type={type}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint && <small>{hint}</small>}
    </label>
  );
}
export function TextArea({
  label,
  value,
  onChange,
  rows = 4,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea
        rows={rows}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
export function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Confirm({
  locale,
  id,
  label,
  onConfirm,
  onCancel,
}: {
  locale: Locale;
  id: string;
  label: string;
  onConfirm: () => Promise<void>;
  onCancel: () => void;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="modal-backdrop">
      <div className="modal" role="dialog" aria-modal="true" aria-label={label}>
        <p className="eyebrow">CAREFUL ACTION</p>
        <h2>{label}</h2>
        <p>{t(locale, "confirm")}</p>
        <code>{id}</code>
        <Field label="ID" value={value} onChange={setValue} />
        {error && <Notice message={error} />}
        <div className="actions">
          <button onClick={onCancel}>{t(locale, "cancel")}</button>
          <button
            className="danger"
            disabled={value !== id || busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm();
                onCancel();
              } catch (issue) {
                setError(
                  issue instanceof Error ? issue.message : "Action failed",
                );
              } finally {
                setBusy(false);
              }
            }}
          >
            {label}
          </button>
        </div>
      </div>
    </div>
  );
}
export function useRemote<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const refresh = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      setData(await request<T>(path));
    } catch (issue) {
      setError(issue instanceof Error ? issue.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }, [path]);
  useEffect(() => {
    void refresh();
  }, [refresh]);
  return { data, error, busy, refresh };
}
export function date(value: string, locale: Locale) {
  return new Date(value).toLocaleString(locale === "ar" ? "ar-IQ" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
