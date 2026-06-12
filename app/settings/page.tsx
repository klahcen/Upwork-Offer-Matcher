import { SettingsClient } from "@/components/settings/SettingsClient";
import { getApiStatus, getImportRuns } from "@/lib/actions/import";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [api, runs] = await Promise.all([getApiStatus(), getImportRuns()]);
  return (
    <SettingsClient
      hasApifyToken={api.hasApifyToken}
      hasAnthropicKey={api.hasAnthropicKey}
      anthropicHealth={api.anthropic}
      initialRuns={runs}
    />
  );
}
