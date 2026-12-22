/**
 * Lightweight browser-side PDF text extractor (zero external dependencies).
 * Supports both uncompressed PDF content streams and FlateDecode (zlib/deflate)
 * streams via the browser's built-in DecompressionStream API.
 */

function bytesToLatin1(bytes: Uint8Array): string {
  let out = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    out += String.fromCharCode(...chunk);
  }
  return out;
}

async function inflateBytes(
  compressed: Uint8Array,
  format: 'deflate' | 'deflate-raw'
): Promise<Uint8Array> {
  const ds = new DecompressionStream(format);
  const writer = ds.writable.getWriter();
  const safeCopy = new Uint8Array(compressed.length);
  safeCopy.set(compressed);
  const writeDone = writer
    .write(safeCopy)
    .then(() => writer.close())
    .catch(() => undefined);

  const reader = ds.readable.getReader();
  const chunks: Uint8Array[] = [];
  let totalLength = 0;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) {
      chunks.push(value);
      totalLength += value.length;
    }
  }

  await writeDone;

  const merged = new Uint8Array(totalLength);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.length;
  }
  return merged;
}

async function tryDecompressStream(rawBytes: Uint8Array): Promise<string> {
  // Trim trailing whitespace/newlines before checking zlib header
  let start = 0;
  while (start < rawBytes.length && (rawBytes[start] === 0x0a || rawBytes[start] === 0x0d)) {
    start += 1;
  }
  const sliced = rawBytes.subarray(start);

  if (typeof DecompressionStream !== 'undefined' && sliced.length > 2) {
    try {
      const inflated = await inflateBytes(sliced, 'deflate');
      return bytesToLatin1(inflated);
    } catch {
      try {
        const inflatedRaw = await inflateBytes(sliced, 'deflate-raw');
        return bytesToLatin1(inflatedRaw);
      } catch {
        // Fall back to plain Latin-1 text if the stream is uncompressed
      }
    }
  }

  return bytesToLatin1(sliced);
}

function decodePdfLiteralString(raw: string): string {
  const bytes: number[] = [];

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];
    if (ch !== '\\') {
      bytes.push(raw.charCodeAt(i) & 0xff);
      continue;
    }

    i += 1;
    if (i >= raw.length) break;
    const esc = raw[i];
    if (esc === 'n') bytes.push(10);
    else if (esc === 'r') bytes.push(13);
    else if (esc === 't') bytes.push(9);
    else if (esc === 'b') bytes.push(8);
    else if (esc === 'f') bytes.push(12);
    else if (esc === '(' || esc === ')' || esc === '\\') bytes.push(esc.charCodeAt(0));
    else if (esc === '\r') {
      if (raw[i + 1] === '\n') i += 1;
    } else if (esc === '\n') {
      // Escaped line continuation
    } else if (esc >= '0' && esc <= '7') {
      let oct = esc;
      for (let k = 0; k < 2 && i + 1 < raw.length; k += 1) {
        const next = raw[i + 1];
        if (next >= '0' && next <= '7') {
          oct += next;
          i += 1;
        } else {
          break;
        }
      }
      bytes.push(parseInt(oct, 8) & 0xff);
    } else {
      bytes.push(esc.charCodeAt(0) & 0xff);
    }
  }

  // Detect UTF-16BE BOM (0xFE 0xFF)
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    let out = '';
    for (let i = 2; i + 1 < bytes.length; i += 2) {
      const code = (bytes[i] << 8) | bytes[i + 1];
      if (code !== 0) out += String.fromCharCode(code);
    }
    return out;
  }

  try {
    return new TextDecoder('utf-8', { fatal: false }).decode(new Uint8Array(bytes));
  } catch {
    return String.fromCharCode(...bytes);
  }
}

function decodePdfHexString(hex: string): string {
  const cleaned = hex.replace(/[^0-9a-fA-F]/g, '');
  if (!cleaned) return '';
  const padded = cleaned.length % 2 === 1 ? `${cleaned}0` : cleaned;
  const bytes: number[] = [];
  for (let i = 0; i < padded.length; i += 2) {
    bytes.push(parseInt(padded.slice(i, i + 2), 16));
  }

  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    let out = '';
    for (let i = 2; i + 1 < bytes.length; i += 2) {
      const code = (bytes[i] << 8) | bytes[i + 1];
      if (code !== 0) out += String.fromCharCode(code);
    }
    return out;
  }

  return bytes
    .filter((b) => b >= 32 && b <= 126)
    .map((b) => String.fromCharCode(b))
    .join('');
}

function extractLinesFromContentStream(streamText: string): string[] {
  const lines: string[] = [];
  let currentLine = '';

  const flushLine = () => {
    const cleaned = currentLine.replace(/\s+/g, ' ').trim();
    if (cleaned.length > 0) {
      lines.push(cleaned);
    }
    currentLine = '';
  };

  // Scan BT ... ET text blocks
  const btRegex = /\bBT\b([\s\S]*?)\bET\b/g;
  let blockMatch: RegExpExecArray | null;

  while ((blockMatch = btRegex.exec(streamText)) !== null) {
    const block = blockMatch[1];
    let i = 0;

    while (i < block.length) {
      const ch = block[i];

      // Literal PDF string (...)
      if (ch === '(') {
        let depth = 1;
        let str = '';
        i += 1;
        while (i < block.length && depth > 0) {
          const c = block[i];
          if (c === '\\') {
            str += c;
            if (i + 1 < block.length) {
              str += block[i + 1];
              i += 2;
              continue;
            }
          } else if (c === '(') {
            depth += 1;
            str += c;
          } else if (c === ')') {
            depth -= 1;
            if (depth > 0) str += c;
          } else {
            str += c;
          }
          i += 1;
        }
        currentLine += decodePdfLiteralString(str);
        continue;
      }

      // Hex PDF string <...>
      if (ch === '<' && block[i + 1] !== '<') {
        const closeIdx = block.indexOf('>', i + 1);
        if (closeIdx !== -1) {
          const hex = block.slice(i + 1, closeIdx);
          currentLine += decodePdfHexString(hex);
          i = closeIdx + 1;
          continue;
        }
      }

      // Line positioning operators that usually denote a new line
      if (block.startsWith('T*', i) && (i === 0 || /\s/.test(block[i - 1]))) {
        flushLine();
        i += 2;
        continue;
      }
      if ((block.startsWith('Td', i) || block.startsWith('TD', i) || block.startsWith('Tm', i)) && /\s/.test(block[i - 1] || ' ')) {
        flushLine();
        i += 2;
        continue;
      }
      if (ch === '\'' || ch === '"') {
        flushLine();
      }

      i += 1;
    }

    flushLine();
  }

  return lines;
}

export async function extractTextFromPdf(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  const rawLatin1 = bytesToLatin1(bytes);

  const extractedLines: string[] = [];

  // Extract from stream ... endstream sections
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\n?endstream/g;
  let match: RegExpExecArray | null;

  while ((match = streamRegex.exec(rawLatin1)) !== null) {
    const headerLen = match[0].startsWith('stream\r\n') ? 8 : 7;
    const streamStart = match.index + headerLen;
    const streamEnd = streamStart + match[1].length;
    const streamBytes = bytes.subarray(streamStart, streamEnd);
    const decodedStream = await tryDecompressStream(streamBytes);

    if (decodedStream.includes('BT') && decodedStream.includes('ET')) {
      extractedLines.push(...extractLinesFromContentStream(decodedStream));
    }
  }

  // Fallback: check top-level raw content for uncompressed BT ... ET blocks
  if (extractedLines.length === 0 && rawLatin1.includes('BT') && rawLatin1.includes('ET')) {
    extractedLines.push(...extractLinesFromContentStream(rawLatin1));
  }

  // Filter out standalone page numbers or PDF noise
  const meaningful = extractedLines.filter((line) => {
    if (line.length < 3) return false;
    if (/^page\s+\d+(\s+of\s+\d+)?$/i.test(line)) return false;
    if (/^\d+$/.test(line)) return false;
    return /[a-zA-Z]{2,}/.test(line);
  });

  return meaningful.join('\n');
}
