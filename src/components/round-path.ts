const PATH_NUMBER = /-?\d*\.?\d+/g;

export const roundPathCoordinates = (path: string): string =>
  path.replace(PATH_NUMBER, (coordinate) => String(Math.round(Number(coordinate)) || 0));
