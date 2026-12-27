/** The same text for a city, whatever its case and the form of its accents. */
export function normalizeCity(city: string): string {
  return city.trim().toLowerCase().normalize('NFC');
}
