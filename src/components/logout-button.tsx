"use client";

import { Button } from "@/components/ui/button";

export function LogoutButton() {
  return (
    <Button
      type="button"
      onClick={() => {
        // Auth is not configured.
      }}
    >
      Logout
    </Button>
  );
}
