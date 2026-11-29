import flagsmith from 'flagsmith';

const ENV_ID = import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_ID;
const FLAG = 'onboarding_variant';
const VARIANTS = ['quiz', 'dashboard'];

// ?variant= works for local previews; ignored once a key is set in a production build.
export const overrideAllowed = !ENV_ID || !import.meta.env.PROD;

function stableId() {
  try {
    let id = localStorage.getItem('ssa_id');
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem('ssa_id', id);
    }
    return id;
  } catch {
    return undefined; // storage blocked: Flagsmith falls back to a non-sticky user
  }
}

export async function getVariant() {
  const q = new URLSearchParams(location.search).get('variant');
  if (overrideAllowed && VARIANTS.includes(q)) return { variant: q, source: 'override' };
  if (!ENV_ID) return { variant: 'quiz', source: 'default' };
  try {
    await flagsmith.init({ environmentID: ENV_ID, identity: stableId() });
    const v = flagsmith.getValue(FLAG);
    if (VARIANTS.includes(v)) return { variant: v, source: 'flagsmith' };
  } catch (e) {
    console.warn('Flagsmith unavailable, using default variant', e);
  }
  return { variant: 'quiz', source: 'default' };
}

// Primary experiment goal. VERIFY against the Flagsmith docs for your SDK version:
// the method name differs between versions, so this uses what exists and falls back to a trait.
export function trackStartLearning(variant) {
  if (!ENV_ID) return console.info('[dev] start_learning_click', variant);
  try {
    if (typeof flagsmith.trackEvent === 'function') flagsmith.trackEvent('start_learning_click');
    else flagsmith.setTrait('start_learning_click', true);
  } catch (e) {
    console.warn('Event tracking failed', e);
  }
}
