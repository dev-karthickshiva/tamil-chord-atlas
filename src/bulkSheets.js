import schema from './song-sheet.schema.json' with { type: 'json' }
import { makeSheet } from './songSheet.js'
import { detectKey } from './detectKey.js'

export function parseSongJson(source) {
  let sheet
  try { sheet = JSON.parse(source.replace(/^\uFEFF/, '')) }
  catch { throw new Error('Invalid JSON file.') }
  if (!sheet || typeof sheet !== 'object' || Array.isArray(sheet) ||
      Object.keys(sheet).some(name => !Object.hasOwn(schema.properties, name)) ||
      !schema.required.every(name => {
        if (name === 'key' && !Object.hasOwn(sheet, name)) return true
        const rule = schema.properties[name]
        const value = sheet[name]
        return 'const' in rule ? value === rule.const : typeof value === 'string' &&
          [...value].length <= rule.maxLength && (!rule.pattern || new RegExp(rule.pattern, 'u').test(value))
      })) throw new Error('Expected a version 1 Atlas song sheet with all required fields.')
  if (sheet.footnote !== undefined && (typeof sheet.footnote !== 'string' || [...sheet.footnote].length > schema.properties.footnote.maxLength)) throw new Error('Invalid footnote.')
  return { ...sheet, key: sheet.key ?? '', footnote: sheet.footnote ?? '' }
}

export function parseBulkSheet(source) {
  const sheet = parseSongJson(source)
  const normalized = makeSheet(sheet, sheet.content)
  return { ...normalized, key: normalized.key || detectKey(normalized.content) }
}
