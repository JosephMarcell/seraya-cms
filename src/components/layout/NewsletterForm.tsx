"use client";

import { useState } from "react";

/** No mailing-list backend yet: the form only confirms locally. */
type Copy = { placeholder: string; buttonLabel: string; successMessage: string };

export function NewsletterForm({ placeholder, buttonLabel, successMessage }: Copy) {
  const [sent, setSent] = useState(false);

  if (sent) {
    return <p className="text-small text-white/85">{successMessage}</p>;
  }

  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        setSent(true);
      }}
    >
      <input
        type="email"
        required
        placeholder={placeholder}
        aria-label="Email address"
        className="h-11 min-w-0 flex-1 rounded-sm border border-white/25 bg-white/10 px-4 text-small text-white placeholder:text-white/60 focus:outline-none focus:ring-2 focus:ring-accent"
      />
      <button
        type="submit"
        className="h-11 rounded-md bg-primary px-4 text-small font-medium text-white transition-colors duration-150 hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        {buttonLabel}
      </button>
    </form>
  );
}
