export const staffMenuGroups = [
  {
    label: "operations",
    items: [
      { label: "bookings", href: "/staff/bookings" },
      { label: "appointments", href: "/staff/appointments" },
      { label: "customers", href: "/staff/customers" },
      { label: "tracking", href: "/staff/tracking" },
      { label: "payments", href: "/staff/payments" },
    ],
  },
  {
    label: "catalogue",
    items: [
      { label: "horses", href: "/staff/horses" },
      { label: "services", href: "/staff/services" },
      { label: "prices", href: "/staff/prices" },
    ],
  },
  {
    label: "content",
    items: [
      { label: "media", href: "/staff/media" },
      { label: "news", href: "/staff/news" },
    ],
  },
  {
    label: "communications",
    items: [{ label: "notifications", href: "/staff/notifications" }],
  },
  {
    label: "administration",
    items: [{ label: "users", href: "/staff/users" }],
  },
];

export function staffSection(pathname: string) {
  return staffMenuGroups.flatMap((group) => group.items).find(
    ({ href }) => pathname === href || pathname.startsWith(`${href}/`),
  );
}
