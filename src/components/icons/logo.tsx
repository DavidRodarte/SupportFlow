import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12c0 1.954.566 3.775 1.535 5.34" />
      <path d="m5 18 3-3" />
      <path d="M15.5 6.5c-1.5 1.5-2.2 3.5-2.5 5.5" />
      <path d="M18.5 3.5c-1 2-1.2 4.5-1.5 6.5" />
      <path d="m14 11 3-3" />
      <path d="m2 12 5-5" />
    </svg>
  );
}
