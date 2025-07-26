export const formatDate = (date: Date) => {
  const day = new Date(date).getDate().toString().padStart(2, "0"); // Ensures two-digit day
  const month = new Date(date)
    .toLocaleString("en-US", {
      month: "short",
    })
    .toUpperCase(); // Converts month to uppercase
  const year = new Date(date).getFullYear();
  return `${day} ${month} ${year}`; // Combines them in "DD MMM YYYY" format
};

export function getFinancialYearOptions(yearsBack: number = 2): string[] {
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth(); // 0 = Jan, 3 = April

  // Financial year starts in April, so if current month < April, we're still in last FY
  const fyEndYear = currentMonth < 3 ? currentYear : currentYear + 1;

  const options: string[] = [];

  for (let i = yearsBack; i >= 0; i--) {
    const endYear = fyEndYear - i;
    const startYear = endYear - 1;
    options.push(`${startYear}-${endYear}`);
  }

  return options.reverse();
}

export function getFinancialYearRange(financialYear?: string): {
  startOfFY: Date;
  endOfFY: Date;
} {
  let startYear: number;
  let endYear: number;

  if (financialYear) {
    const [start, end] = financialYear.split("-").map(Number);
    startYear = start;
    endYear = end;
  } else {
    const today = new Date();
    const currentYear = today.getFullYear();
    const month = today.getMonth();
    startYear = month < 3 ? currentYear - 1 : currentYear;
    endYear = startYear + 1;
  }

  const startOfFY = new Date(`${startYear}-04-01T00:00:00.000Z`);
  const endOfFY = new Date(`${endYear}-03-31T23:59:59.999Z`);

  return { startOfFY, endOfFY };
}
