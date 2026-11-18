// Settings for the reader on this device. Routed here: /settings and /settings/accessibility.
// Placeholder until the accessibility work lands.
import { SiteShell } from '../components/SiteShell';

export function SettingsView({ path }: { path: string }) {
  return (
    <SiteShell place="settings">
      <div className="site-page">
        <h1>Accessibility</h1>
        <p className="note">These settings are being built. ({path})</p>
      </div>
    </SiteShell>
  );
}
