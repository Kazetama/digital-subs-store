"use client";

import * as React from "react";

import { AUTH_CHANGE_EVENT, getAuthSessionSnapshot } from "@/lib/auth";
import type { AuthSession } from "@/types";

function subscribeToAuthChanges(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleChange = () => callback();
  window.addEventListener("storage", handleChange);
  window.addEventListener(AUTH_CHANGE_EVENT, handleChange);

  return () => {
    window.removeEventListener("storage", handleChange);
    window.removeEventListener(AUTH_CHANGE_EVENT, handleChange);
  };
}

export function useAuthSession(): AuthSession | null {
  return React.useSyncExternalStore(
    subscribeToAuthChanges,
    getAuthSessionSnapshot,
    () => null
  );
}
