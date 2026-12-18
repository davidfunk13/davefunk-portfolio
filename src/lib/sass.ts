type SassValue = string | number;
type SassValues = Readonly<Record<string, SassValue>>;

export const toSassMap = (values: SassValues, unit = ''): string =>
  `(${Object.entries(values)
    .map(([name, value]) => `'${name}': ${value}${unit}`)
    .join(', ')})`;

export const toSassStringMap = (values: SassValues): string =>
  toSassMap(
    Object.fromEntries(Object.entries(values).map(([name, value]) => [name, `'${value}'`])),
  );

export const toSassVariables = (values: SassValues): string =>
  Object.entries(values)
    .map(([name, value]) => `$${name}: ${value};`)
    .join('\n');
