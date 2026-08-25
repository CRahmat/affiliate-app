"use client";

import { useActionState } from "react";
import { platformLoginAction, type PlatformLoginState } from "@/app/platform/actions";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Button } from "@/components/ui/Button";

const initialState: PlatformLoginState = {};

export function PlatformLoginForm({ next }: { next: string }) {
  const [state, formAction, pending] = useActionState(platformLoginAction, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next} />

      <FormField label="Email">
        <Input id="email" name="email" type="email" required autoFocus autoComplete="email" placeholder="you@platform.com" />
      </FormField>

      <FormField label="Password">
        <PasswordInput
          id="password"
          name="password"
          required
          autoComplete="current-password"
          placeholder="••••••••"
        />
      </FormField>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">
          {state.error}
        </p>
      )}

      <Button type="submit" variant="platform" disabled={pending} className="mt-1 w-full">
        {pending ? "Memeriksa..." : "Masuk"}
      </Button>
    </form>
  );
}
