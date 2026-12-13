// Hero recipe family compiler: fixture object -> scoped CSS custom properties (development time).
//
// Public through tools/plugin-api.mjs as `compileHeroRecipe`. Synchronous, pure and deterministic:
// the same fixture always yields the same string, with no clock, randomness, file or network access.
// Each recipe version is an immutable module that owns its layout rules and input bounds; this file
// only validates the envelope and inputs against that module and formats its output.
// No node:* imports: this module stays usable in any ESM runtime.
import portraitDiagonal100 from './portrait-diagonal/1.0.0.mjs';

const RECIPES = new Map([portraitDiagonal100].map(r => [`${r.recipe}@${r.version}`, r]));
const ENVELOPE_KEYS = ['family', 'recipe', 'version', 'artwork', 'design'];

const isPlainObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)
  && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const join = (path, key) => (path ? `${path}.${key}` : key);

function heroError(errors) {
  const err = new Error(`compileHeroRecipe: invalid fixture\n${errors.map(e => `- ${e.path || '(fixture)'} ${e.message}`).join('\n')}`);
  err.name = 'HeroRecipeError';
  err.errors = errors;
  return err;
}

// Walks a recipe's input spec. Unknown keys, missing required values and anything other than an
// in-range integer are errors; omitted optional values take the recipe default.
function readFields(fields, input, path, errors) {
  const out = {};
  for (const key of Object.keys(input)) {
    if (!Object.hasOwn(fields, key)) errors.push({ path: join(path, key), message: 'is not a supported input' });
  }
  for (const [key, spec] of Object.entries(fields)) {
    const p = join(path, key);
    const value = Object.hasOwn(input, key) ? input[key] : undefined;
    if (spec.fields) {
      if (value === undefined && !spec.optional) errors.push({ path: p, message: 'is required' });
      else if (value !== undefined && !isPlainObject(value)) errors.push({ path: p, message: 'must be an object' });
      else out[key] = readFields(spec.fields, value ?? {}, p, errors);
    } else if (value === undefined) {
      if (Object.hasOwn(spec, 'default')) out[key] = spec.default;
      else errors.push({ path: p, message: 'is required' });
    } else if (!Number.isInteger(value) || value < spec.min || value > spec.max) {
      errors.push({ path: p, message: `must be an integer from ${spec.min} to ${spec.max}` });
    } else {
      out[key] = value;
    }
  }
  return out;
}

export function compileHeroRecipe(fixture) {
  if (!isPlainObject(fixture)) throw heroError([{ path: '', message: 'must be a plain object' }]);
  const errors = [];
  for (const key of Object.keys(fixture)) {
    if (!ENVELOPE_KEYS.includes(key)) errors.push({ path: key, message: 'is not a supported input' });
  }
  if (fixture.family !== 'hero') errors.push({ path: 'family', message: 'must be "hero"' });
  const names = [...new Set([...RECIPES.values()].map(r => r.recipe))];
  const versions = [...RECIPES.values()].filter(r => r.recipe === fixture.recipe).map(r => r.version);
  if (!names.includes(fixture.recipe)) {
    errors.push({ path: 'recipe', message: `must be one of: ${names.join(', ')}` });
  } else if (!versions.includes(fixture.version)) {
    errors.push({ path: 'version', message: `must be one of: ${versions.join(', ')} (exact version string)` });
  }
  if (errors.length) throw heroError(errors);

  const def = RECIPES.get(`${fixture.recipe}@${fixture.version}`);
  const inputs = readFields(def.inputs, { artwork: fixture.artwork, design: fixture.design }, '', errors);
  if (!errors.length) errors.push(...def.check(inputs));
  if (errors.length) throw heroError(errors);

  const body = def.properties(inputs).map(([name, value]) => `  ${name}: ${value};`).join('\n');
  return {
    family: def.family,
    recipe: def.recipe,
    version: def.version,
    splitAt: def.splitAt,
    previewWidths: { ...def.previewWidths },
    css: `${def.selector} {\n${body}\n}\n`,
  };
}
