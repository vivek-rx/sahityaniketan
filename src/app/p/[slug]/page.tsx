import { notFound } from "next/navigation";
import { getCustomPageBySlug } from "@/lib/actions/cms";
import { CustomPageRenderer } from "./custom-page-client";

export const dynamic = "force-dynamic";

export default async function CustomPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = await getCustomPageBySlug(slug);
  if (!page) notFound();
  return <CustomPageRenderer page={page} />;
}
