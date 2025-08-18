import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M15 6.343a4 4 0 0 1 0 5.314" />
      <path d="M18.657 3a8 8 0 0 1 0 12.714" />
      <path d="M18 8a4 4 0 0 0-4-4h-2a4 4 0 0 0-4 4v8a4 4 0 0 0 4 4h2a4 4 0 0 0 4-4Z" />
      <path d="M8 12h4" />
    </svg>
  );
}
