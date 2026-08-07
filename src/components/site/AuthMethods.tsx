import { useState } from "react";
import { Loader2, Phone } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { track } from "@/lib/analytics";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.4a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9H1.4v3.1A12 12 0 0 0 12 24Z"
      />
      <path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.6V6.7H1.4a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path
        fill="#EA4335"
        d="M12 4.7c1.8 0 3.4.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0A12 12 0 0 0 1.4 6.7l4 3.1C6.3 6.9 8.9 4.7 12 4.7Z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
      <path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.9-1.4-.1-2.8.9-3.5.9-.7 0-1.9-.8-3.1-.8-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.6.8 1.2 1.7 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.1.8 1.3 0 2.1-1.2 2.9-2.3.9-1.3 1.3-2.6 1.3-2.7 0 0-2.5-1-2.7-4.1ZM14.2 4.8c.7-.8 1.1-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4Z" />
    </svg>
  );
}

/** Google + Apple sign-in, plus phone (SMS one-time code) sign-in. */
export function AuthMethods({ redirectPath = "/dashboard" }: { redirectPath?: string }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState<"google" | "apple" | null>(null);
  const [showPhone, setShowPhone] = useState(false);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [phonePending, setPhonePending] = useState(false);

  async function oauth(provider: "google" | "apple") {
    setBusy(provider);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast.error("Could not sign in", { description: result.error.message });
        return;
      }
      if (result.redirected) return;
      track("sign_in", { method: provider });
      void navigate({ to: redirectPath });
    } finally {
      setBusy(null);
    }
  }

  async function sendCode() {
    setPhonePending(true);
    const { error } = await supabase.auth.signInWithOtp({ phone });
    setPhonePending(false);
    if (error) {
      toast.error("Could not send the code", { description: error.message });
      return;
    }
    setCodeSent(true);
    toast.success("Code sent", { description: "Enter the 6-digit code we texted you." });
  }

  async function verifyCode() {
    setPhonePending(true);
    const { error } = await supabase.auth.verifyOtp({ phone, token: code, type: "sms" });
    setPhonePending(false);
    if (error) {
      toast.error("Could not verify the code", { description: error.message });
      return;
    }
    track("sign_in", { method: "phone" });
    void navigate({ to: redirectPath });
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-border" />
        <span className="text-xs uppercase tracking-wide text-muted-foreground">or continue with</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <div className="grid gap-2.5">
        <Button
          type="button"
          variant="outline"
          className="w-full rounded-xl"
          disabled={busy !== null}
          onClick={() => void oauth("google")}
        >
          {busy === "google" ? (
            <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <GoogleIcon />
          )}
          Continue with Google
        </Button>

        <Button
          type="button"
          variant="outline"
          className="w-full rounded-xl"
          disabled={busy !== null}
          onClick={() => void oauth("apple")}
        >
          {busy === "apple" ? (
            <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
          ) : (
            <AppleIcon />
          )}
          Continue with Apple
        </Button>

        <Button
          type="button"
          variant="outline"
          className="w-full rounded-xl"
          aria-expanded={showPhone}
          onClick={() => setShowPhone((v) => !v)}
        >
          <Phone className="size-4" aria-hidden="true" />
          Continue with phone
        </Button>
      </div>

      {showPhone ? (
        <div className="space-y-3 rounded-2xl border border-border bg-muted/40 p-4">
          <div className="grid gap-2">
            <Label htmlFor="auth-phone">Phone number</Label>
            <Input
              id="auth-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+15551234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={codeSent}
            />
          </div>

          {codeSent ? (
            <div className="grid gap-2">
              <Label htmlFor="auth-phone-code">6-digit code</Label>
              <Input
                id="auth-phone-code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>
          ) : null}

          <Button
            type="button"
            className="w-full rounded-xl"
            disabled={phonePending || (codeSent ? code.length < 6 : phone.trim().length < 8)}
            onClick={() => void (codeSent ? verifyCode() : sendCode())}
          >
            {phonePending ? (
              <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
            ) : null}
            {codeSent ? "Verify and sign in" : "Text me a code"}
          </Button>

          {codeSent ? (
            <button
              type="button"
              className="w-full rounded-md text-xs text-muted-foreground hover:underline"
              onClick={() => {
                setCodeSent(false);
                setCode("");
              }}
            >
              Use a different number
            </button>
          ) : (
            <p className="text-xs leading-relaxed text-muted-foreground">
              Include your country code, e.g. +1 for the US.
            </p>
          )}
        </div>
      ) : null}
    </div>
  );
}