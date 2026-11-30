import type { TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { Window } from 'happy-dom';

export async function openReader(t: TestContext, file: string, fragment: string) {
  const window = new Window({ url: 'file:///synthetic/reader.html' + fragment, settings: {
    enableJavaScriptEvaluation: true, disableJavaScriptFileLoading: true, suppressInsecureJavaScriptEnvironmentWarning: true,
  }});
  t.after(() => window.happyDOM.close());
  const html = await fs.readFile(file, 'utf8');
  const script = html.lastIndexOf('<script>');
  assert.ok(script > 0);
  window.document.write(html.slice(0, script) + '</body></html>');
  window.eval(html.slice(script + '<script>'.length, html.lastIndexOf('</script>')));
  await window.happyDOM.waitUntilComplete();
  return window.document;
}
