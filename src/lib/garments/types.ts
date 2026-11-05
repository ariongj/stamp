/** Shirt specs for the jersey-print preview. Never logos, crests or sponsor marks — only the customer's print. */

export type GarmentType = 'jersey' | 'retroJersey' | 'polo';

/** Body pattern; `colors` gives its colours (see each kind). */
export type GarmentPattern =
  | 'solid'
  | 'stripes' // wide vertical stripes, colors [a, b] (a = centre stripe)
  | 'pinstripes' // fine vertical lines, colors [line]
  | 'hoops' // horizontal bands, colors [a, b]
  | 'band'; // central vertical band, colors [band, edge]

export type Collar = 'crew' | 'v' | 'polo';
export type Fabric = 'mesh' | 'pique' | 'knit';

export interface GarmentSpec {
  type: GarmentType;
  /** short human label (alt text) */
  label?: string;
  /** main body colour */
  color: string;
  pattern?: GarmentPattern;
  colors?: string[];
  /** stripes / hoops across the shirt */
  stripes?: number;
  /** sleeve colour (defaults to the body / first pattern colour) */
  sleeveColor?: string;
  collar?: Collar;
  /** collar & cuff colour */
  trim?: string;
  /** thin contrast stripes on collar and cuffs */
  tipping?: string[];
  fabric?: Fabric;
  /** polo placket buttons (front view) */
  buttons?: number;
  /** colour of the name/number print */
  printColor: string;
  printOutline?: string;
}

export type GarmentView = 'front' | 'back';

export interface GarmentPrint {
  /** player-style name, max 12 characters (shrinks to fit) */
  name?: string;
  /** max 2 digits */
  number?: string;
}

export interface GarmentOptions {
  view?: GarmentView;
  print?: GarmentPrint;
  /** warm studio background instead of transparent */
  background?: boolean;
}

export type GarmentInput = GarmentSpec & GarmentOptions;
