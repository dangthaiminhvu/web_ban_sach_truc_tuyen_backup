import { useMemo } from "react";
import type { Account } from "../types/Account";

type Action = "create" | "read" | "update" | "delete";

export function usePermissions(user?: Account) {
  const permMap = useMemo(() => {
    const map = new Map<string, any>();
    user?.role?.permissions?.forEach((p) =>
      map.set(p.resource.toLowerCase(), p)
    );
    return map;
  }, [user]);

  function can(resource: string, action: Action): boolean {
    const perm = permMap.get(resource.toLowerCase());
    return !!perm?.[action];
  }

  return { can };
}
