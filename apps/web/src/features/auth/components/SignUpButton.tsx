"use client";

import { useRouter } from "next/navigation";
import { Button } from "@design-system/Button";

export function SignUpButton() {
  const router = useRouter();
  return (
    <Button
      variant="secondary"
      size="small"
      onClick={() => {
        router.push("/signup");
      }}
    >
      Sign up
    </Button>
  );
}
