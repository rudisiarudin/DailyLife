export type PrayerMethod = "kemenag" | "mwl" | "egypt" | "isna";

export type PrayerTimesInput = {
  date: string;
  latitude: number;
  longitude: number;
  timezoneOffset: number;
  method?: PrayerMethod;
  asrFactor?: 1 | 2;
};

export type PrayerTimesResult = {
  date: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  timezone_offset: number;
  method: PrayerMethod;
  times: {
    imsak: string;
    subuh: string;
    sunrise: string;
    dzuhur: string;
    ashar: string;
    maghrib: string;
    isya: string;
  };
};

const methodConfig: Record<PrayerMethod, { fajrAngle: number; ishaAngle: number; dhuhrOffset: number }> = {
  kemenag: { fajrAngle: 20, ishaAngle: 18, dhuhrOffset: 2 },
  mwl: { fajrAngle: 18, ishaAngle: 17, dhuhrOffset: 1 },
  egypt: { fajrAngle: 19.5, ishaAngle: 17.5, dhuhrOffset: 1 },
  isna: { fajrAngle: 15, ishaAngle: 15, dhuhrOffset: 1 }
};

function toRad(value: number) {
  return (value * Math.PI) / 180;
}

function toDeg(value: number) {
  return (value * 180) / Math.PI;
}

function dayOfYear(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  const current = Date.UTC(year, month - 1, day);
  const start = Date.UTC(year, 0, 0);
  return Math.floor((current - start) / 86400000);
}

function solarPosition(day: number) {
  const gamma = (2 * Math.PI * (day - 1)) / 365;
  const equationOfTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));
  const declination =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  return { equationOfTime, declination };
}

function hourAngle(latitude: number, declination: number, zenith: number) {
  const latRad = toRad(latitude);
  const zenithRad = toRad(zenith);
  const value =
    (Math.cos(zenithRad) - Math.sin(latRad) * Math.sin(declination)) /
    (Math.cos(latRad) * Math.cos(declination));
  return toDeg(Math.acos(Math.min(1, Math.max(-1, value))));
}

function asrHourAngle(latitude: number, declination: number, factor: 1 | 2) {
  const latRad = toRad(latitude);
  const altitude = toDeg(Math.atan(1 / (factor + Math.tan(Math.abs(latRad - declination)))));
  return hourAngle(latitude, declination, 90 - altitude);
}

function formatMinutes(minutes: number) {
  const normalized = ((Math.round(minutes) % 1440) + 1440) % 1440;
  const hour = Math.floor(normalized / 60);
  const minute = normalized % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function calculatePrayerTimes(input: PrayerTimesInput): PrayerTimesResult {
  const method = input.method ?? "kemenag";
  const config = methodConfig[method];
  const day = dayOfYear(input.date);
  const { equationOfTime, declination } = solarPosition(day);
  const solarNoon = 720 - 4 * input.longitude - equationOfTime + input.timezoneOffset * 60;
  const sunriseAngle = hourAngle(input.latitude, declination, 90.833);
  const fajrAngle = hourAngle(input.latitude, declination, 90 + config.fajrAngle);
  const ishaAngle = hourAngle(input.latitude, declination, 90 + config.ishaAngle);
  const asrAngle = asrHourAngle(input.latitude, declination, input.asrFactor ?? 1);

  const subuh = solarNoon - 4 * fajrAngle;
  const sunrise = solarNoon - 4 * sunriseAngle;
  const dzuhur = solarNoon + config.dhuhrOffset;
  const ashar = solarNoon + 4 * asrAngle;
  const maghrib = solarNoon + 4 * sunriseAngle;
  const isya = solarNoon + 4 * ishaAngle;

  return {
    date: input.date,
    coordinates: {
      latitude: input.latitude,
      longitude: input.longitude
    },
    timezone_offset: input.timezoneOffset,
    method,
    times: {
      imsak: formatMinutes(subuh - 10),
      subuh: formatMinutes(subuh),
      sunrise: formatMinutes(sunrise),
      dzuhur: formatMinutes(dzuhur),
      ashar: formatMinutes(ashar),
      maghrib: formatMinutes(maghrib),
      isya: formatMinutes(isya)
    }
  };
}

export function isPrayerMethod(value: string): value is PrayerMethod {
  return value in methodConfig;
}
