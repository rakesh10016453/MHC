export default function LoadingSpinner({ message = 'Loading data...', fullScreen = false }: { message?: string; fullScreen?: boolean }) {
  return (
    <div
      className="loading-overlay"
      style={fullScreen
        ? {
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            minHeight: '100vh',
            background: 'rgba(255, 255, 255, 0.55)',
          }
        : {
            position: 'relative',
            minHeight: '100%',
          }
      }
    >
      <div className="loading-box">
        <div className="spinner-ring" />
        <div className="loading-message">{message}</div>
      </div>
    </div>
  );
}
