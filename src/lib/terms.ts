/**
 * Terms & privacy text shown to buyers (/terms) and sellers (seller profile).
 * Change TERMS_UPDATED whenever the text changes.
 */
export const TERMS_UPDATED = "25 December 2026";

export const termsSections: { title: string; body: string }[] = [
  {
    title: "Using the app",
    body: "Shops post food; buyers collect and pay at the shop. We don't sell food or take payments.",
  },
  {
    title: "Food safety",
    body: "Shops are responsible for the food they post, including allergen notes and the safety of free food. If you have an allergy, ask at the counter before eating.",
  },
  {
    title: "Your account data",
    body: "We store your email, your display name, the shops you save and the reports you send. Shops also give us a name, address, phone number, photo and location; we show buyers the shop's name, address, photo and distance.",
  },
  {
    title: "Your location",
    body: "If you allow it, we save your location to your account to sort food by distance and show your area name. To find the area name, we send approximate coordinates (to about 10 metres), without your name or email, to OpenStreetMap. You can use the app without sharing your location.",
  },
  {
    title: "Reports",
    body: "Our team reads the reports you send. A post reported by 3 different buyers is hidden until we check it. The shop can see that a post was reported and the reason, but not who reported it. False or abusive reports may lead to your account being limited.",
  },
];
