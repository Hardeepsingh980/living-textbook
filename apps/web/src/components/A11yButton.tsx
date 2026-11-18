// The way into the accessibility settings from every header. For now it links to the settings page; the
// accessibility work replaces it with a panel that opens in place.
import { Link } from '../lib/nav';
import { Icon } from './Icon';

export function A11yButton() {
  return (
    <Link to="/settings/accessibility" className="round small a11y-btn" aria-label="Accessibility settings" title="Accessibility settings">
      <Icon name="access" size={22} />
    </Link>
  );
}
