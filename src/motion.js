// Explicit URL and saved choices take precedence over the system setting.
const KEY = 'apex-motion';
const systemReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function readChoice() {
  const fromUrl = new URLSearchParams(window.location.search).get('motion');
  if (fromUrl === 'full' || fromUrl === 'reduced') return fromUrl;
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null; // storage blocked (private mode etc.)
  }
}

// Returns false when storage is blocked (private mode, some sandboxed embeds)
function saveChoice(value) {
  try {
    localStorage.setItem(KEY, value);
    return true;
  } catch {
    return false;
  }
}

// Save the choice and reload. If storage is blocked, the choice rides in the URL instead.
// The URL's ?motion= is removed when saving works, otherwise it would beat the saved choice.
// (replaceState + reload, because a URL that only differs by #hash would not reload)
function applyChoice(value) {
  const url = new URL(window.location.href);
  if (saveChoice(value)) url.searchParams.delete('motion');
  else url.searchParams.set('motion', value);
  try {
    history.replaceState(null, '', url);
    window.location.reload();
  } catch {
    window.location.href = url.href;
  }
}

const choice = readChoice();
export const reducedMotion = choice === 'reduced' || (choice !== 'full' && systemReduced);

// CSS uses this class instead of the media query, so the visitor's choice wins
document.documentElement.classList.toggle('reduce-motion', reducedMotion);

export function motionControls() {
  const toggle = document.getElementById('motion-toggle');
  toggle.textContent = reducedMotion ? 'Turn on full motion' : 'Reduce motion';
  toggle.addEventListener('click', () => applyChoice(reducedMotion ? 'full' : 'reduced'));
}
