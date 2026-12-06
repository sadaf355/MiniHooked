import React, { useEffect, useState } from "react";
import { API_URL } from "../config/api";

/**
 * Free hosting plans put the backend to sleep when nobody has visited for a while.
 * This pings the server once on load and, only if it is slow to answer, shows a
 * friendly note instead of leaving visitors staring at an empty page.
 */
export const ServerWakeNotice = () => {
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    let done = false;
    const timer = setTimeout(() => {
      if (!done) setWaking(true);
    }, 3500);

    fetch(`${API_URL}/health`)
      .catch(() => null)
      .finally(() => {
        done = true;
        clearTimeout(timer);
        setWaking(false);
      });

    return () => {
      done = true;
      clearTimeout(timer);
    };
  }, []);

  if (!waking) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[calc(5rem+env(safe-area-inset-bottom))] md:bottom-6 [@media(max-height:480px)]:bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-sm w-[calc(100%-2rem)] rounded-full bg-walnut text-ivory px-5 py-3 text-sm shadow-lg text-center pointer-events-none"
    >
      Waking up the shop… the first visit can take up to a minute. Thanks for waiting!
    </div>
  );
};

export default ServerWakeNotice;
