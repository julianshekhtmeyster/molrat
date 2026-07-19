import React from 'react';
import ReactDOMServer from 'react-dom/server';
import { escapeInject, dangerouslySkipEscape } from 'vike/server';
import { PageShell } from './PageShell';
import '../index.css';

export { onRenderHtml };

async function onRenderHtml(pageContext) {
  const { Page, pageProps } = pageContext;

  const pageHtml = ReactDOMServer.renderToString(
    <PageShell>
      <Page {...pageProps} />
    </PageShell>
  );

  return {
    documentHtml: escapeInject`<!DOCTYPE html>
      <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Molrat</title>
          <link rel="icon" type="image/png" href="/logos/logo4.png" />
        </head>
        <body>
          <div id="app">${dangerouslySkipEscape(pageHtml)}</div>
        </body>
      </html>`
  };
}
