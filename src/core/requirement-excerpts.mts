import type { VerbatimLocation } from '../contracts/model.mjs';
import { fail } from './common.mjs';

export function readVerbatimDocument(bytes: Uint8Array, source: string) {
  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return fail('A verbatim excerpt requires a UTF-8 text source: ' + source);
  }
  const lineStarts = [0];
  for (const newline of text.matchAll(/\r\n|\r|\n/g)) lineStarts.push(newline.index + newline[0].length);
  return { text, lineStarts };
}

export function verifyVerbatimExcerpt(document: ReturnType<typeof readVerbatimDocument>, location: VerbatimLocation, excerpt: string, label: string) {
  const start = document.lineStarts[location.line - 1];
  if (start === undefined) fail('Verbatim excerpt line is outside the source: ' + label);
  const end = document.lineStarts[location.line] ?? document.text.length;
  const line = document.text.slice(start, end).replace(/\r\n$|[\r\n]$/, '');
  const characters = Array.from(line);
  if (location.column > characters.length + 1) fail('Verbatim excerpt column is outside the source: ' + label);
  const offset = start + characters.slice(0, location.column - 1).join('').length;
  if (!document.text.startsWith(excerpt, offset)) fail('Verbatim excerpt does not match the source at the declared location: ' + label);
}
