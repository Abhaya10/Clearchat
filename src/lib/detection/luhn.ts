/**
 * Validates a sequence of digits using the Luhn (mod 10) checksum algorithm.
 * Rejects non-card lengths (< 13 or > 19 digits) and all-zero strings.
 */
export function isValidLuhn(rawInput: string): boolean {
  const digitsOnly = rawInput.replace(/\D/g, '');
  if (digitsOnly.length < 13 || digitsOnly.length > 19) {
    return false;
  }
  if (/^0+$/.test(digitsOnly)) {
    return false;
  }

  let sum = 0;
  let shouldDouble = false;

  for (let i = digitsOnly.length - 1; i >= 0; i -= 1) {
    const ch = digitsOnly.charAt(i);
    let digit = Number.parseInt(ch, 10);
    if (Number.isNaN(digit)) {
      return false;
    }

    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    shouldDouble = !shouldDouble;
  }

  return sum % 10 === 0;
}
