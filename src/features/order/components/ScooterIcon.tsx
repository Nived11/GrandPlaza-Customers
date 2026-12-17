import React from "react";

// Delivery scooter with a food box, drawn in the same line style as the lucide icons.
export function ScooterIcon({
  size = 24,
  className,
}: {
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <rect x="3" y="14" width="14" height="13" rx="2.5" />
      <circle cx="11" cy="38" r="5.5" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <circle cx="38" cy="38" r="5.5" fill="none" stroke="currentColor" strokeWidth="3.5" />
      <path d="M5 34c0-4 3-5.500 7-5.500h9l3 5h6.500l4-16h3.500l-.500 12c-3.500.500-6 3-6.500 6.500H17c-1-5-11-5-12-2z" />
      <path d="M31 17l-1.500-4.500H38" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="7.500" r="4.500" />
      <path d="M19.500 27l.500-11c.200-2.500 2-4 4.200-3.800 2.200.200 3.600 2 3.300 4.300l-.500 4 5 3v8h-4v-5.500z" />
    </svg>
  );
}
