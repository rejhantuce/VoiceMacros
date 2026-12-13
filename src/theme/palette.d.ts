type Shade = Record<50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900, string>;
type AccentShade = Record<50 | 100 | 200 | 500 | 600 | 700, string>;

export declare const colors: {
  readonly brand: Shade;
  readonly accent: AccentShade;
  readonly ink: string;
  readonly muted: string;
  readonly line: string;
  readonly track: string;
  readonly canvas: string;
  readonly surface: string;
  readonly protein: string;
  readonly calories: string;
  readonly carbs: string;
  readonly fat: string;
};

export declare const fonts: {
  readonly regular: string;
  readonly medium: string;
  readonly semibold: string;
  readonly bold: string;
  readonly extrabold: string;
};
