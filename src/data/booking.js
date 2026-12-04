/**
 * booking.js - links into the club's dz-cloud booking system.
 * dz-cloud has an English, French and German interface; Luxembourgish pages
 * use the German one.
 */
export function bookingUrls(lang = 'en') {
  const bookingLang = lang === 'lu' ? 'de' : lang;
  const base = `https://cpl.dz-cloud.com/${bookingLang}/Booking`;
  return {
    book: `${base}/s2_ProductsDates?DoingWhat=1`, // buy + pick a date now
    gift: `${base}/s2_ProductsDates?DoingWhat=2`, // gift card, date chosen later
    redeem: `${base}/s1_Options?Redeem=1`, // book a date with an existing gift card
  };
}
