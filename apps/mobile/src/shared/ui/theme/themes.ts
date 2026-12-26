import { amber, blood, ink, neutral, pomegranate } from "./primitives";

// Tier 2: meaning. Components use ONLY these names, never a raw hex and never a primitive.
// Light and dark are two objects of the same type, so a missing or misspelled token in one
// theme is a compile error. Dark mode redefines this tier only (CLAUDE.md design rules).
export type Theme = {
  color: {
    bg: {
      page: string; // behind everything
      surface: string; // cards and grouped lists
      bar: string; // tab bar and header
      fill: string; // segmented control track
      accentSoft: string; // benefit chip background
      dangerSoft: string; // error banner background
      sample: string; // "sample data" tag background
      scrim: string; // the dimming layer behind a dialog (drawn at `scrimOpacity`)
    };
    text: {
      primary: string;
      muted: string;
      accent: string; // accent-coloured text, e.g. the benefit chip
      onAccent: string; // text on a solid accent fill, e.g. the active segment
      link: string;
      danger: string;
      sample: string;
    };
    border: {
      hairline: string; // decorative separators
      strong: string; // radio edges and other control edges
    };
    accent: string; // icons, focus ring, solid fills
    danger: string; // error icon
  };
};

export const lightTheme: Theme = {
  color: {
    bg: {
      page: neutral[100],
      surface: neutral[0],
      bar: neutral[50],
      fill: neutral[200],
      accentSoft: pomegranate[50],
      dangerSoft: blood[50],
      sample: amber[100],
      scrim: ink[950],
    },
    text: {
      primary: neutral[900],
      muted: neutral[600],
      accent: pomegranate[700],
      onAccent: neutral[0],
      link: pomegranate[700],
      danger: blood[600],
      sample: amber[900],
    },
    border: { hairline: neutral[150], strong: neutral[400] },
    accent: pomegranate[700],
    danger: blood[600],
  },
};

export const darkTheme: Theme = {
  color: {
    bg: {
      page: ink[950],
      surface: ink[850],
      bar: ink[900],
      fill: ink[800],
      accentSoft: pomegranate[950],
      dangerSoft: blood[950],
      sample: amber[950],
      scrim: ink[950],
    },
    text: {
      primary: ink[100],
      muted: ink[300],
      accent: pomegranate[300],
      onAccent: pomegranate.onDark,
      link: pomegranate[200],
      danger: blood[300],
      sample: amber[300],
    },
    border: { hairline: ink[750], strong: ink[500] },
    accent: pomegranate[300],
    danger: blood[300],
  },
};
