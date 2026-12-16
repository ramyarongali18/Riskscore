export interface CalendarExportInput {
  title: string;
  date: string; // YYYY-MM-DD
  details?: string;
  location?: string;
}

function allDayStamp(date: string): string {
  return date.replace(/-/g, '');
}

function nextDayStamp(date: string): string {
  const d = new Date(`${date}T00:00:00`);
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10).replace(/-/g, '');
}

export function googleCalendarUrl({ title, date, details, location }: CalendarExportInput): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${allDayStamp(date)}/${nextDayStamp(date)}`,
  });
  if (details) params.set('details', details);
  if (location) params.set('location', location);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function outlookCalendarUrl({ title, date, details, location }: CalendarExportInput): string {
  const params = new URLSearchParams({
    path: '/calendar/action/compose',
    rru: 'addevent',
    subject: title,
    startdt: `${date}T09:00:00`,
    enddt: `${date}T10:00:00`,
  });
  if (details) params.set('body', details);
  if (location) params.set('location', location);
  return `https://outlook.live.com/calendar/0/deeplink/compose?${params.toString()}`;
}
