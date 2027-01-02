import { redirect } from "next/navigation";

/**
 * The separate Parichay (/about) page was removed; /history now serves as the
 * single unified Parichay (Introduction) page. Redirect preserves old links.
 */
export default function AboutRedirectPage() {
  redirect("/history");
}
