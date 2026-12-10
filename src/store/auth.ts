import { signal, useSignalEffect } from "@preact/signals";
import { authClient } from "../../lib/auth_client";

type AuthState = {
  loggedIn?: boolean;
  loading: boolean;
  user?: {
    name: string;
    email: string;
  };
};

export const authState = signal<AuthState>({ loading: true });

export async function sync() {
  const { data } = await authClient.getSession({ query: {} });
  const user = data?.user;
  if (user?.id && user.email) {
    authState.value = {
      loading: false,
      loggedIn: true,
      user: { name: user.name, email: user.email },
    };
    return;
  }
  authState.value = { loading: false, loggedIn: false };
}

export function useEnforceAuth() {
  useSignalEffect(() => {
    if (authState.value.loading) {
      sync();
      return;
    }
    if (!authState.value.loggedIn) {
      window.location.href = "/";
    }
  });

  return {
    loading: authState.value.loading,
  };
}

/**
 * This hook will redirect the user to the app page if he is already logged in
 * Note: Use with care, easy to cause a redirect loop
 */
export function useEnforceUnAuthenticated() {
  useSignalEffect(() => {
    if (authState.value.loading) {
      sync();
      return;
    }
    if (authState.value.loggedIn) {
      window.location.href = "/app";
    }
  });

  return {
    loading: authState.value.loading,
  };
}
