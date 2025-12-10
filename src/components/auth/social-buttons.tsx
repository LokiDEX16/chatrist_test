"use client";

import { type ReactNode } from "react";
import { Button } from "@/components/ui/button";

type Provider = "google" | "facebook";

type SocialButtonsProps = {
  onSelect: (provider: Provider) => void;
  disabled?: boolean;
};

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
    <path
      d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.7v3h3.8c2.2-2 3.6-5.1 3.6-8.8Z"
      fill="#4285F4"
    />
    <path
      d="M12 24c3.2 0 5.9-1.1 7.8-3l-3.8-3c-1 .7-2.2 1-3.5 1a6 6 0 0 1-5.7-4.2H2.8v3.1A12 12 0 0 0 12 24Z"
      fill="#34A853"
    />
    <path
      d="M6.3 14.8A6.8 6.8 0 0 1 5.9 12c0-1 .2-1.9.4-2.8V6H2.8A12 12 0 0 0 0 12c0 1.9.5 3.7 1.4 5.2l3.5-2.4Z"
      fill="#FBBC05"
    />
    <path
      d="M12 4.7c1.8 0 3.4.6 4.6 1.9l3.4-3.4A11.7 11.7 0 0 0 12 0 12 12 0 0 0 1.4 6.8l3.5 2.6A6 6 0 0 1 12 4.7Z"
      fill="#EA4335"
    />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
    <path
      d="M22 12A10 10 0 1 0 10.5 21.9v-7.1H7.6V12h2.9V9.7c0-2.8 1.6-4.3 4-4.3.8 0 1.7.1 2.5.2v2.8h-1.4c-1.2 0-1.6.8-1.6 1.5V12h3.1l-.5 2.8h-2.6v7A10 10 0 0 0 22 12Z"
      fill="#1877F2"
    />
  </svg>
);

const providers: Array<{
  id: Provider;
  label: string;
  Icon: () => ReactNode;
}> = [
  { id: "google", label: "Continue with Google", Icon: GoogleIcon },
  { id: "facebook", label: "Continue with Facebook", Icon: FacebookIcon },
];

export function SocialButtons({ onSelect, disabled }: SocialButtonsProps) {
  return (
    <div className="space-y-3">
      {providers.map(({ id, label, Icon }) => (
        <Button
          key={id}
          type="button"
          variant="neutral"
          className="w-full justify-center text-sm font-semibold"
          onClick={() => onSelect(id)}
          disabled={disabled}
        >
          <Icon />
          {label}
        </Button>
      ))}
    </div>
  );
}
