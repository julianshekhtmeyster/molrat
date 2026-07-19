import React from "react";
import { hydrateRoot } from "react-dom/client";
import { PageShell } from "./PageShell";
import "../index.css";

export { onRenderClient };

async function onRenderClient(pageContext) {
  const { Page, pageProps } = pageContext;
  const container = document.getElementById("app");

  if (!container) {
    console.error("Container #app not found");
    return;
  }

  const page = (
    <PageShell>
      <Page {...pageProps} />
    </PageShell>
  );

  hydrateRoot(container, page);
}
