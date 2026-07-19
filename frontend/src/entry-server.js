import { renderPage } from 'vike/server';

export async function render(pageContext) {
  const { httpResponse } = await renderPage(pageContext);
  return httpResponse;
}