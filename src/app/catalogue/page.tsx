import { CatalogueClient } from "./catalogue-client";

interface CataloguePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/**
 * Catalogue route.
 *
 * The `filter` query parameter is read on the server so the first HTML response
 * already carries the right page header for `/catalogue?filter=authors`; the
 * client component then takes over for live query-string changes.
 */
export default async function CataloguePage({ searchParams }: CataloguePageProps) {
  const params = await searchParams;
  const filter = params.filter;
  const initialFilter = Array.isArray(filter) ? (filter[0] ?? "") : (filter ?? "");
  return <CatalogueClient initialFilter={initialFilter} />;
}
