/**
 * christmas.js - the Christmas season event. Three independent switches:
 *
 * decorations - while true the site shows:
 *   - light snowfall over every page (components/christmas/Snowfall.astro)
 *   - decorated trees in the homepage hero and the footer
 *     (components/christmas/ChristmasTrees.astro)
 *   - a snowflake button next to the theme toggle that pauses all of it
 *     (components/christmas/ChristmasMotionToggle.astro)
 *   Visitors who ask their system for reduced motion never see the falling
 *   snow, and the trees stand still for them.
 *
 * voucherPopup - while true, every page offers the tandem gift-voucher popup
 *   once per visit (components/christmas/VoucherPopup.astro). The poster is
 *   src/assets/img/christmas/tandem-gift-voucher.webp; voucherPrice must match
 *   the price printed on it, because screen readers get the offer as text.
 *
 * logo - while true, the header logo wears a Santa hat (Nav.astro):
 *   src/assets/img/christmas/skydive-logo-black.png for the light theme and
 *   skydive-logo-white.png for the dark theme. The footer keeps the plain logo.
 *
 * After the season, set a switch to false: the next deploy takes that part
 * and its scripts off every page (unused CSS stays in the bundle). To remove
 * the code entirely, delete components/christmas/, src/assets/img/christmas/,
 * this file and the imports in Layout.astro, Nav.astro, Footer.astro and
 * sections/Hero.astro.
 */
export const CHRISTMAS = {
  decorations: true,
  voucherPopup: false,
  voucherPrice: '329 €',
  logo: true,
};
