// Sample legacy module the night crew watches. It intentionally carries
// small, safe tech-debt items for the scout to find.
export function greet(name) {
  // TODO: support locales
  console.log(`greeting ${name}`);
  return `hello ${name}`;
}

export function add(a, b) {
  // FIXME: validate numeric input
  return a + b;
}
