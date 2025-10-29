import { parsePhoneNumber } from 'libphonenumber-js';

export function getCurrencyFromPhone(phone: string): string {
  try {
    const phoneNumber = parsePhoneNumber(phone);
    const country = phoneNumber.country;

    // Map country codes to currencies
    const currencyMap: { [key: string]: string } = {
      KE: 'KES', // Kenya Shilling
      US: 'USD', // US Dollar
      GB: 'GBP', // British Pound
      EU: 'EUR', // Euro (for European countries)
      // Add more mappings as needed
      NG: 'NGN', // Nigerian Naira
      ZA: 'ZAR', // South African Rand
      TZ: 'TZS', // Tanzanian Shilling
      UG: 'UGX', // Ugandan Shilling
      RW: 'RWF', // Rwandan Franc
      // Default to USD if not found
    };

    return currencyMap[country || 'US'] || 'USD';
  } catch (error) {
    // Default to USD if parsing fails
    return 'USD';
  }
}

export function formatCurrency(amount: number, currency: string, locale: string = 'en-US'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currency,
  }).format(amount);
}
