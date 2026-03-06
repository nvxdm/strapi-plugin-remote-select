/**
 * Fetches preset names from the server synchronously during plugin registration.
 * Uses XMLHttpRequest in sync mode because Strapi's register() is synchronous
 * and custom field options must be known at registration time.
 */
export function fetchPresetNames(): string[] {
  try {
    const xhr = new XMLHttpRequest();
    xhr.open('GET', '/remote-select/presets', false);
    xhr.send();
    if (xhr.status === 200) {
      return JSON.parse(xhr.responseText);
    }
  } catch (_) {
    // Silently fail — presets dropdown will just show "Custom" only
  }
  return [];
}
