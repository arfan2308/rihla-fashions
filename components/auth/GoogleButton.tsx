"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/features/auth/useAuth";

interface GoogleButtonProps {
  redirectTo?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            auto_select?: boolean;
            cancel_on_tap_outside?: boolean;
          }) => void;
          prompt: (callback?: (notification: { isNotDisplayed: () => boolean; isSkippedMoment: () => boolean; getNotDisplayedReason: () => string; getSkippedReason: () => string }) => void) => void;
          cancel: () => void;
        };
      };
    };
  }
}

const GOOGLE_SCRIPT_SRC = "https://accounts.google.com/gsi/client";

function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

export default function GoogleButton({ redirectTo = "/" }: GoogleButtonProps) {
  const { loginWithGoogle, isLoading } = useAuth();
  const [error, setError] = useState("");
  const [gisReady, setGisReady] = useState(false);
  const scriptLoaded = useRef(false);

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      setError("Google sign-in is not configured");
      return;
    }

    function handleCredentialResponse(response: { credential: string }) {
      setError("");
      loginWithGoogle(response.credential, redirectTo).catch((err) => {
        setError(err instanceof Error ? err.message : "Google sign-in failed");
      });
    }

    function initGoogle() {
      if (!window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: clientId!,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: true,
      });
      setGisReady(true);
    }

    if (scriptLoaded.current && window.google?.accounts?.id) {
      initGoogle();
      return;
    }

    const existingScript = document.querySelector(`script[src="${GOOGLE_SCRIPT_SRC}"]`);
    if (existingScript) {
      if (window.google?.accounts?.id) {
        scriptLoaded.current = true;
        initGoogle();
      } else {
        existingScript.addEventListener("load", () => {
          scriptLoaded.current = true;
          initGoogle();
        });
      }
      return;
    }

    const script = document.createElement("script");
    script.src = GOOGLE_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      scriptLoaded.current = true;
      initGoogle();
    };
    script.onerror = () => setError("Failed to load Google sign-in");
    document.head.appendChild(script);
  }, [loginWithGoogle, redirectTo]);

  function handleClick() {
    if (!gisReady || !window.google?.accounts?.id) {
      setError("Google sign-in is still loading. Please try again.");
      return;
    }
    setError("");
    window.google.accounts.id.prompt((notification) => {
      if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
        setError("Google sign-in was cancelled. Please try again.");
      }
    });
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={handleClick}
        disabled={isLoading || !gisReady}
        className="flex h-12 w-full items-center justify-center gap-3 rounded-md border border-border bg-white px-4 text-sm font-medium text-foreground shadow-sm transition-all duration-200 hover:bg-muted/50 hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        aria-label="Continue with Google"
      >
        <GoogleLogo size={20} />
        <span>Continue with Google</span>
      </button>
      {error && (
        <p className="mt-2 text-center text-xs text-destructive">{error}</p>
      )}
    </div>
  );
}
