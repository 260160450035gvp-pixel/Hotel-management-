// Success / error toasts and a confirmation dialog, available on every page.
import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const NotificationContext = createContext(null);
export const useNotify = () => useContext(NotificationContext);

export function NotificationProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dialog, setDialog] = useState(null);

  const show = useCallback((type, text) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, type, text }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 4000);
  }, []);

  const value = useMemo(
    () => ({
      success: (text) => show('success', text),
      error: (text) => show('danger', text),
      // Usage: if (await confirm('Delete this room?')) { ... }
      confirm: (message) => new Promise((resolve) => setDialog({ message, resolve })),
    }),
    [show]
  );

  const answer = (result) => {
    dialog.resolve(result);
    setDialog(null);
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`alert alert-${t.type} shadow mb-2`}>{t.text}</div>
        ))}
      </div>
      {dialog && (
        <div className="overlay" role="dialog" aria-modal="true">
          <div className="dialog-box small-dialog">
            <h5 className="mb-3">Please confirm</h5>
            <p>{dialog.message}</p>
            <div className="d-flex justify-content-end gap-2">
              <button className="btn btn-outline-secondary" onClick={() => answer(false)}>No, go back</button>
              <button className="btn btn-danger" onClick={() => answer(true)}>Yes, continue</button>
            </div>
          </div>
        </div>
      )}
    </NotificationContext.Provider>
  );
}
