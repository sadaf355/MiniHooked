import { useEffect } from "react";
import { useSettings } from "../contexts/SettingsContext";

/**
 * Sets the browser tab title and meta description for the current page.
 * The store name always comes from Admin → Settings.
 *   usePageTitle("Shop", "Browse all our handmade pieces")
 *   usePageTitle("")  -> just the store name
 */
export const usePageTitle = (title, description) => {
  const { settings } = useSettings();
  const storeName = settings?.storeName || "";

  useEffect(() => {
    const parts = [title, storeName].filter(Boolean);
    document.title = parts.length ? parts.join(" | ") : "Handmade crochet";

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", "description");
        document.head.appendChild(meta);
      }
      meta.setAttribute("content", description);
    }
  }, [title, description, storeName]);
};

export default usePageTitle;
