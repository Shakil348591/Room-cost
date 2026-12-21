import { isRouteErrorResponse, useRouteError } from "react-router-dom";

export default function ErrorPage() {
  const error = useRouteError();

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "An unexpected error occurred.";

  return (
    <main
      role="alert"
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        boxSizing: "border-box",
        background: "#ffffff",
        color: "#131720",
        fontFamily: "Arial, sans-serif",
        textAlign: "center",
      }}
    >
      <section style={{ maxWidth: "560px" }}>
        <h1 style={{ fontSize: "24px", fontWeight: 600, marginBottom: "12px" }}>
          We're having trouble displaying this page
        </h1>
        <p style={{ color: "#42454c", lineHeight: 1.6, marginBottom: "12px" }}>
          Something didn't load correctly. Please refresh the page and try again.
        </p>
        <p style={{ color: "#6b7280", fontSize: "13px", overflowWrap: "anywhere" }}>
          {message}
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          style={{
            marginTop: "16px",
            padding: "10px 18px",
            border: 0,
            borderRadius: "8px",
            background: "#2563eb",
            color: "#ffffff",
            cursor: "pointer",
            fontSize: "14px",
          }}
        >
          Refresh page
        </button>
      </section>
    </main>
  );
}
