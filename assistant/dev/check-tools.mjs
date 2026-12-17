// The page works from file://, so it embeds its validators instead of fetching tools.json.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const { tools } = JSON.parse(read('../tools.json'));
const script = read('../../Jobex-prototype.html').split('<script id="assistant">')[1].split('</script>')[0];
const literal = script.match(/var TOOLS = (\{[\s\S]*?\n  \});/);
assert.ok(literal, 'Could not locate the inline Larper validators');
const browser = JSON.parse(runInNewContext('JSON.stringify(' + literal[1] + ')', {}, { timeout: 1000 }));

function property(schema) {
  if (schema.enum) return { t: 'enum', v: schema.enum };
  if (schema.type === 'array') return { t: property(schema.items).t + 'Array' };
  const result = { t: schema.type === 'integer' ? 'int' : schema.type };
  if (schema.minimum != null) result.min = schema.minimum;
  if (schema.maximum != null) result.max = schema.maximum;
  if (schema.maxLength != null) result.maxLength = schema.maxLength;
  return result;
}

const names = tools.map(tool => tool.function.name).sort();
assert.deepEqual(Object.keys(browser).sort(), names, 'Tool names');
const dispatch = script.split('function runTool(name, a) {')[1].split('default:')[0];
assert.deepEqual([...dispatch.matchAll(/case '([^']+)':/g)].map(match => match[1]).sort(), names, 'Browser handlers');
for (const { function: { name, parameters }, x_jobex } of tools) {
  const { confirm, role } = x_jobex;
  const props = Object.fromEntries(Object.entries(parameters.properties).map(([key, spec]) => [key, property(spec)]));
  const { label, ...validator } = browser[name];
  assert.ok(label, name + ' needs a progress label');
  assert.deepEqual(validator, { confirm, role, required: parameters.required || [], props }, name);
}
console.log('Browser handlers and validators match all ' + names.length + ' Larper tools.');
