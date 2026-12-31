import { useEffect, useState } from "react";
export function useRequestLoading() {
  const [isRequestLoading, setIsRequestLoading] = useState(false);
  // 🌐 loading global de requests
  useEffect(() => {
    const handleRequestChange = (e: Event) => {
      if (!(e instanceof CustomEvent) || typeof e.detail !== "number") return;
      setIsRequestLoading(e.detail > 0);
    };

    window.addEventListener("request-change", handleRequestChange);

    return () => {
      window.removeEventListener("request-change", handleRequestChange);
    };
  }, []);

  return isRequestLoading;
}
