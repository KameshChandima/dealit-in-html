export type DataCategory =
  | "Account Information"
  | "Transaction History"
  | "Communication Records"
  | "Activity Logs"
  | "Payment Information"
  | "Preference Settings";

export function buildDataPackage(categories: DataCategory[], format: "CSV" | "JSON" | "XML") {
  const payload = { generatedAt: new Date().toISOString(), categories };
  if (format === "JSON") return JSON.stringify(payload, null, 2);
  if (format === "XML") {
    return `<package><generatedAt>${payload.generatedAt}</generatedAt>${categories.map((c) => `<category>${c}</category>`).join("")}</package>`;
  }
  return ["category", ...categories].join("\n");
}

export function canDeleteData(hasActiveLegalHold: boolean) {
  return !hasActiveLegalHold;
}

export function anonymizeUserRecord(record: Record<string, string>) {
  return Object.fromEntries(
    Object.entries(record).map(([key, value]) => {
      if (key.includes("email")) return [key, "anonymized@dealit.io"];
      if (key.includes("name")) return [key, "Anonymized User"];
      return [key, value];
    }),
  );
}
