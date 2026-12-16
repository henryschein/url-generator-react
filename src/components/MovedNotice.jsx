import React, { useState } from 'react';
import './MovedNotice.css';

// The app moved from smit7488.github.io to henryschein.github.io in December 2026.
// This component can be deleted once everyone has updated their bookmarks.
const STORAGE_KEY = 'url-genius:moved-notice-dismissed';

// Storage can be blocked by browser settings; the notice then just returns next visit
const wasDismissed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
};

const MovedNotice = () => {
  const [visible, setVisible] = useState(() => !wasDismissed());

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // Nothing to do: it stays hidden until the page reloads
    }
  };

  return (
    <aside className="moved-notice" aria-label="New web address">
      <span>URL-GENius has a new address. Please update your bookmark to this page.</span>
      <button type="button" className="moved-notice-dismiss" onClick={dismiss}>
        Got it
      </button>
    </aside>
  );
};

export default MovedNotice;
