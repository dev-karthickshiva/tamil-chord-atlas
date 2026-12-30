// The browser's print dialog lets the user choose Save as PDF or a printer.
export function printSheet(print = globalThis.window?.print?.bind(globalThis.window)) {
  if (!print) return false
  try {
    print()
    return true
  } catch {
    return false
  }
}
