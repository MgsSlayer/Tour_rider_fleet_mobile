// port of frontend/js/dates.js: dates and times in the admin format chosen in Settings
export type DateFormat = { date?: string; time?: string };

const DEFAULT = { date: "MM/DD/YYYY", time: "12" };
const DATES = ["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD", "MMM D, YYYY", "dddd, MMMM D, YYYY"];
const TIMES = ["12", "24"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const pad = (n: number) => String(n).padStart(2, "0");

function dayText(year: number, month: number, day: number, format: string) {
  switch (format) {
    case "DD/MM/YYYY":
      return `${pad(day)}/${pad(month)}/${year}`;
    case "YYYY-MM-DD":
      return `${year}-${pad(month)}-${pad(day)}`;
    case "MMM D, YYYY":
      return `${MONTHS[month - 1].slice(0, 3)} ${day}, ${year}`;
    case "dddd, MMMM D, YYYY":
      return `${WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]}, ${MONTHS[month - 1]} ${day}, ${year}`;
    default:
      return `${pad(month)}/${pad(day)}/${year}`;
  }
}

// a stored day such as "2027-01-04"; anything else comes back as it was
function day(iso: string | undefined, format: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso ?? ""));
  return m ? dayText(Number(m[1]), Number(m[2]), Number(m[3]), format) : String(iso ?? "");
}

// a wall-clock time such as "18:00", as 6:00 PM or 18:00
function clock(hhmm: string | undefined, time: string) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm ?? ""));
  if (!m) return String(hhmm ?? "");
  const hour = Number(m[1]);
  return time === "24" ? `${pad(hour)}:${m[2]}` : `${hour % 12 || 12}:${m[2]} ${hour < 12 ? "AM" : "PM"}`;
}

export function dateTexts(raw?: DateFormat) {
  const date = DATES.includes(raw?.date ?? "") ? raw!.date! : DEFAULT.date;
  const time = TIMES.includes(raw?.time ?? "") ? raw!.time! : DEFAULT.time;
  const instant = (x: string) => {
    const d = new Date(x);
    return dayText(d.getFullYear(), d.getMonth() + 1, d.getDate(), date);
  };
  return {
    day: (iso?: string) => day(iso, date),
    clock: (hhmm?: string) => clock(hhmm, time),
    instant,
    moment: (x: string) => {
      const d = new Date(x);
      return `${instant(x)}, ${clock(`${d.getHours()}:${pad(d.getMinutes())}`, time)}`;
    },
    when: (trip: { date: string; pickupTime: string }) => `${day(trip.date, date)} at ${clock(trip.pickupTime, time)}`,
  };
}

export type DateTexts = ReturnType<typeof dateTexts>;
