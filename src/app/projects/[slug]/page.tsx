import { notFound } from "next/navigation";
import { engineeringStudies } from "@/data/engineering";
import { ProjectCaseStudyShell } from "@/components/projects/ProjectCaseStudyShell";
import { StudyDemo } from "@/components/projects/StudyDemo";

export const dynamicParams = false;
export function generateStaticParams() {
  return engineeringStudies.map(({slug}) => ({slug}));
}

type Props = { params: Promise<{slug: string}> };

async function study({params}: Props) {
  const {slug} = await params;
  return engineeringStudies.find(p => p.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const project = await study(props);
  return { title: project.title, description: project.tagline };
}

export default async function StudyPage(props: Props) {
  const project = await study(props);
  return <ProjectCaseStudyShell project={project} interactiveStage={<StudyDemo slug={project.slug} />} />;
}
