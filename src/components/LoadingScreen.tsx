import React from 'react';

export default function LoadingScreen() {
  return (
    <main
      className="rc-cost-loader-screen"
      role="status"
      aria-live="polite"
      aria-label="Loading room cost application"
    >
      <iframe
        className="rc-cost-loader-frame"
        src={`${import.meta.env.BASE_URL}loader.html`}
        title="Room Cost loading animation"
        sandbox="allow-scripts"
      />
      <style>{`
        .rc-cost-loader-screen {
          position: fixed;
          inset: 0;
          z-index: 9999;
          width: 100%;
          height: 100%;
          min-height: 100svh;
          overflow: hidden;
          background: transparent;
        }
        .rc-cost-loader-frame {
          display: block;
          width: 100%;
          height: 100%;
          min-height: 100svh;
          border: 0;
          background: transparent;
        }
      `}</style>
    </main>
  );
}
