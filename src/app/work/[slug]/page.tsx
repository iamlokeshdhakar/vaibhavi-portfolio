import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CasePage } from "@/components/case-page";
import { projectBySlug, projects } from "@/content/work";

export const dynamicParams = false;
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = projectBySlug((await params).slug);
  return p ? { title: p.title, description: p.hook, robots: p.kind === "real" ? undefined : { index: false } } : {};
}

export default async function Page({ params }: Props) {
  const p = projectBySlug((await params).slug);
  if (!p) notFound();
  return <CasePage p={p} />;
}
