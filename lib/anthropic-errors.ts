import { APIError } from "@anthropic-ai/sdk";

type AnthropicErrorBody = {
  error?: {
    message?: string;
    type?: string;
  };
};

function isCreditBalanceMessage(message: string): boolean {
  const lower = message.toLowerCase();
  return lower.includes("credit balance") || lower.includes("billing");
}

export function formatAnthropicError(err: unknown, context = "AI request"): string {
  if (err instanceof APIError) {
    const body = err.error as AnthropicErrorBody | undefined;
    const nestedMessage = body?.error?.message;
    const nestedType = body?.error?.type ?? err.type ?? undefined;
    const message = nestedMessage ?? err.message;

    if (nestedType === "authentication_error" || err.status === 401) {
      return "ANTHROPIC_API_KEY is invalid. Check your .env file.";
    }

    if (nestedType === "rate_limit_error" || err.status === 429) {
      return "Anthropic rate limit reached. Wait a moment and try again.";
    }

    if (
      nestedType === "billing_error" ||
      (typeof message === "string" && isCreditBalanceMessage(message))
    ) {
      return "Anthropic reports no API credits for this key. If your console shows a balance, the ANTHROPIC_API_KEY in .env may belong to a different organization — create a new key at console.anthropic.com/settings/keys under the account with credits.";
    }

    if (typeof message === "string" && message.length > 0 && !message.trim().startsWith("{")) {
      return message;
    }
  }

  if (err instanceof Error) {
    if (err.name === "AbortError") {
      return `${context} timed out. Try again.`;
    }

    const parsed = parseStatusPrefixedJsonError(err.message);
    if (parsed) return parsed;
  }

  return `${context} failed. Please try again.`;
}

function parseStatusPrefixedJsonError(message: string): string | null {
  const match = message.match(/^\d{3}\s+(\{[\s\S]+\})$/);
  if (!match) return null;

  try {
    const body = JSON.parse(match[1]) as AnthropicErrorBody;
    const nestedMessage = body.error?.message;
    if (typeof nestedMessage !== "string" || nestedMessage.length === 0) {
      return null;
    }

    if (isCreditBalanceMessage(nestedMessage)) {
      return "Anthropic reports no API credits for this key. If your console shows a balance, the ANTHROPIC_API_KEY in .env may belong to a different organization — create a new key at console.anthropic.com/settings/keys under the account with credits.";
    }

    return nestedMessage;
  } catch {
    return null;
  }
}
