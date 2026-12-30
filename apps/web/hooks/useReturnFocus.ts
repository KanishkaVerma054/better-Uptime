import { useState } from "react";

// Remembers the button that opened a dialog and focuses it again when the dialog closes,
// so keyboard users don't lose their place. Pass the result to onCloseAutoFocus.
export function useReturnFocus() {
  const [opener] = useState(() => document.activeElement as HTMLElement | null);

  return (e: Event) => {
    e.preventDefault();
    opener?.focus();
  };
}
