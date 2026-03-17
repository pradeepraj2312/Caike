import { useApp } from "../../hooks/useApp";

export function NotificationTray() {
  const { notifications, dismissNotification } = useApp();

  return (
    <div className="toast-tray" aria-live="polite">
      {notifications.map((note) => (
        <button
          key={note.id}
          className={`toast ${note.level}`}
          onClick={() => dismissNotification(note.id)}
          type="button"
        >
          {note.message}
        </button>
      ))}
    </div>
  );
}
