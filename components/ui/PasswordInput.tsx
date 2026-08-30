"use client";

import { useState } from "react";

/** Password field with a show/hide toggle — fewer failed logins from typos. */
export default function PasswordInput({
  value,
  onChange,
  minLength,
  autoComplete = "current-password",
  id = "password",
}: {
  value: string;
  onChange: (value: string) => void;
  minLength?: number;
  autoComplete?: string;
  id?: string;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        type={visible ? "text" : "password"}
        required
        minLength={minLength}
        autoComplete={autoComplete}
        className="input pr-11"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide password" : "Show password"}
        className="icon-btn absolute right-1 top-1/2 -translate-y-1/2"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {visible ? (
            <>
              <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
              <path d="M9.4 5.2A9.5 9.5 0 0112 5c5 0 9 4.5 9 7a11.8 11.8 0 01-2.9 3.7M6.2 6.6C3.9 8.2 3 10.3 3 12c0 2.5 4 7 9 7a9.6 9.6 0 004.1-.9" />
            </>
          ) : (
            <>
              <path d="M3 12s3.6-7 9-7 9 7 9 7-3.6 7-9 7-9-7-9-7z" />
              <circle cx="12" cy="12" r="2.6" />
            </>
          )}
        </svg>
      </button>
    </div>
  );
}
