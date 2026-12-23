import { notFound } from "next/navigation";
import { pageMetadata } from "@/app/shell";
import { WorkPage } from "@/components/pages/work";
import { workBySlug, works } from "@/content/work";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => works.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props) {
  const work = workBySlug.get((await params).slug);
  return work ? pageMetadata("en", "work", { id: `${work.name.id}, Evans Kano`, en: `${work.name.en}, Evans Kano` }, work.line, work.slug) : {};
}

export default async function Page({ params }: Props) {
  const work = workBySlug.get((await params).slug);
  return work ? <WorkPage work={work} /> : notFound();
}
