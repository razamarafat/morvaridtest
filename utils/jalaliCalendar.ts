
/**
 * تبدیل تاریخ میلادی به شمسی
 */
export function gregorianToJalali(gDate: Date): {
  year: number;
  month: number;
  day: number;
} {
  // Fix for: Cannot assign to 'gy' because it is a constant.
  let gy = gDate.getFullYear();
  const gm = gDate.getMonth() + 1;
  const gd = gDate.getDate();

  let jy: number, jm: number, jd: number;

  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  
  if (gy > 1600) {
    jy = 979;
    gy -= 1600;
  } else {
    jy = 0;
    gy -= 621;
  }

  const gy2 = gm > 2 ? gy + 1 : gy;
  let days =
    365 * gy +
    Math.floor((gy2 + 3) / 4) -
    Math.floor((gy2 + 99) / 100) +
    Math.floor((gy2 + 399) / 400) -
    80 +
    gd +
    g_d_m[gm - 1];

  jy += 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;

  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }

  jd = days + 1;
  if (days < 186) {
    jm = 1 + Math.floor(days / 31);
    jd = 1 + (days % 31);
  } else {
    jm = 7 + Math.floor((days - 186) / 30);
    jd = 1 + ((days - 186) % 30);
  }

  return { year: jy, month: jm, day: jd };
}

/**
 * تبدیل تاریخ شمسی به میلادی
 */
export function jalaliToGregorian(
  jy: number,
  jm: number,
  jd: number
): Date {
  let gy: number;

  if (jy > 979) {
    gy = 1600;
    jy -= 979;
  } else {
    gy = 621;
  }

  const days =
    365 * jy +
    Math.floor(jy / 33) * 8 +
    Math.floor(((jy % 33) + 3) / 4) +
    78 +
    jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);

  gy += 400 * Math.floor(days / 146097);
  let d = days % 146097;

  if (d > 36524) {
    d--;
    gy += 100 * Math.floor(d / 36524);
    d = d % 36524;
    if (d >= 365) d++;
  }

  gy += 4 * Math.floor(d / 1461);
  d %= 1461;

  gy += Math.floor((d - 1) / 365);
  d = (d - 1) % 365;
  
  const gd = d + 1;
  const sal_a = [0, 31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if ((gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0) sal_a[2] = 29;

  let gm = 0;
  while (gm < 13 && gd > sal_a[gm]) {
    d -= sal_a[gm];
    gm++;
  }

  return new Date(gy, gm - 1, gd);
}

/**
 * فرمت کردن تاریخ شمسی
 */
export function formatJalali(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    if(isNaN(d.getTime())) return "تاریخ نامعتبر";
    const jalali = gregorianToJalali(d);
    return `${jalali.year}/${String(jalali.month).padStart(2, '0')}/${String(jalali.day).padStart(2, '0')}`;
}

/**
 * نام ماه‌های شمسی
 */
export const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

/**
 * نام روزهای هفته (شنبه اول هفته)
 */
export const JALALI_WEEKDAYS = [
  'ش', 'ی', 'د', 'س', 'چ', 'پ', 'ج',
];