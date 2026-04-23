export function normalizeMobile(value: string | number) {
  return String(value).replace(/\D/g, "");
}

export function normalizeMobileNumber(value: string | number) {
  const digits = normalizeMobile(value);
  return digits ? Number(digits) : NaN;
}

export function validateSriLankanMobile9(value: string | number) {
  const digits = normalizeMobile(value);
  if (digits.length > 0 && digits[0] === "0") {
    return "Number cannot start with 0. Use format 7xxxxxxx";
  }
  if (digits.length !== 9) {
    return "Enter valid Sri Lankan number (9 digits, starts with 7)";
  }
  if (digits[0] !== "7") {
    return "Number must start with 7";
  }
  return "";
}

