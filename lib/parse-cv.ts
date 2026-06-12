import mammoth from "mammoth";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
const MIN_TEXT_LENGTH = 100;

export type SupportedCvType = "pdf" | "docx" | "txt";

const MIME_MAP: Record<string, SupportedCvType> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "text/plain": "txt",
};

const EXT_MAP: Record<string, SupportedCvType> = {
  pdf: "pdf",
  docx: "docx",
  txt: "txt",
};

export function detectCvType(file: File): SupportedCvType | null {
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext && ext in EXT_MAP) return EXT_MAP[ext];
  if (file.type && file.type in MIME_MAP) return MIME_MAP[file.type];
  return null;
}

export function validateCvFile(file: File): { valid: boolean; error?: string } {
  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: "File too large. Maximum size is 5 MB." };
  }
  if (!detectCvType(file)) {
    return { valid: false, error: "Unsupported format. Upload PDF, DOCX, or TXT." };
  }
  return { valid: true };
}

function cleanExtractedText(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[^\S\n]+/g, " ")
    .trim()
    .slice(0, 30_000);
}

async function parsePdf(buffer: Buffer): Promise<string> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: buffer });
  try {
    const result = await parser.getText();
    return result.text ?? "";
  } finally {
    await parser.destroy();
  }
}

async function parseDocx(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  return result.value ?? "";
}

function parseTxt(buffer: Buffer): string {
  return buffer.toString("utf-8");
}

export async function extractTextFromCv(
  buffer: Buffer,
  type: SupportedCvType
): Promise<{ text: string; warning?: string }> {
  let raw: string;

  switch (type) {
    case "pdf":
      raw = await parsePdf(buffer);
      break;
    case "docx":
      raw = await parseDocx(buffer);
      break;
    case "txt":
      raw = parseTxt(buffer);
      break;
    default:
      throw new Error("Unsupported file type");
  }

  const text = cleanExtractedText(raw);

  if (text.length < MIN_TEXT_LENGTH) {
    throw new Error(
      "Could not extract enough text from this file. Try a text-based PDF or DOCX."
    );
  }

  const warning =
    text.length < 500
      ? "Limited text extracted — review imported fields carefully."
      : undefined;

  return { text, warning };
}

export async function parseCvFile(
  file: File
): Promise<{ text: string; type: SupportedCvType; warning?: string }> {
  const validation = validateCvFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const type = detectCvType(file)!;
  const buffer = Buffer.from(await file.arrayBuffer());
  const { text, warning } = await extractTextFromCv(buffer, type);

  return { text, type, warning };
}
