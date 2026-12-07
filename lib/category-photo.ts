const PHOTOS: [RegExp, string][] = [
  [/whisk|bourbon|scotch/i, "/mockup/cat-whisky.jpg"],
  [/wine|champagne|prosecco/i, "/mockup/cat-wine.jpg"],
  [/rum/i, "/mockup/cat-rum.jpg"],
  [/tequila/i, "/mockup/cat-tequila.jpg"],
  [/vodka/i, "/mockup/cat-vodka.jpg"],
];

/** The stock photo the shop shows for a category that has no uploaded picture. */
export function defaultCategoryPhoto(name: string): string {
  return PHOTOS.find(([pattern]) => pattern.test(name))?.[1] ?? "/mockup/cat-others.jpg";
}
