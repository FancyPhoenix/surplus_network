export type LocationAccessContent = {
  title: string;
  description: string;
  primaryActionLabel: string;
  secondaryHint?: string;
};

/** Figma "Buyer · Allow location" copy. */
export const allowLocationContent: LocationAccessContent = {
  title: "See food near you",
  description:
    "Allow location so the nearest food shows first. We only use it to sort food by distance — never to track you.",
  primaryActionLabel: "Allow location",
};

/** Figma "Buyer · Location required (denied)" copy. */
export const locationRequiredContent: LocationAccessContent = {
  title: "Location is turned off",
  description:
    "This app shows food from shops near you, nearest first. We need your location to work — we only use it to sort food by distance.",
  primaryActionLabel: "Try again",
  secondaryHint:
    "Turn on location for this site in your browser settings, then tap Try again.",
};

// TODO: replace browser-only permission handling with persisted buyer location
// once auth/location storage is connected. These routes should also gate the
// buyer home when location permission is missing or denied.