// De-Lovable'd: previously this wrapped @lovable.dev/cloud-auth-js, which
// brokered OAuth through Lovable-hosted endpoints (oauth.lovable.app) and
// handed back Supabase tokens. It now calls Supabase Auth directly — the
// same Supabase project issues the session either way.
// Requires the Google / Apple providers to be enabled in the Supabase
// project's Auth settings (with this site's origin as a redirect URL).

import { supabase } from "../supabase/client";

type SignInOptions = {
  redirect_uri?: string;
  extraParams?: Record<string, string>;
};

type SignInResult =
  | { redirected: true; error: null }
  | { redirected: false; error: Error };

const PROVIDER_MAP = {
  google: "google",
  apple: "apple",
  microsoft: "azure",
} as const;

export const lovable = {
  auth: {
    signInWithOAuth: async (
      provider: "google" | "apple" | "microsoft" | "lovable",
      opts?: SignInOptions,
    ): Promise<SignInResult> => {
      if (provider === "lovable") {
        return {
          redirected: false,
          error: new Error("The 'lovable' OAuth provider is no longer available."),
        };
      }

      const { error } = await supabase.auth.signInWithOAuth({
        provider: PROVIDER_MAP[provider],
        options: {
          redirectTo: opts?.redirect_uri ?? window.location.origin,
          ...(opts?.extraParams ? { queryParams: opts.extraParams } : {}),
        },
      });

      if (error) {
        return { redirected: false, error };
      }
      // Supabase navigates the browser to the provider itself.
      return { redirected: true, error: null };
    },
  },
};
