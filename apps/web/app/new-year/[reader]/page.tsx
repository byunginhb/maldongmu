import { notFound } from "next/navigation";
import { NEW_YEAR_PATH, READERS } from "../../../lib/new-year";
import { publicPageMetadata } from "../../../lib/seo";
import Reading from "../Reading";

type Props = { params: Promise<{ reader: string }> };
export const generateStaticParams = () => READERS.map(r => ({ reader: r.id }));
async function findReader({ params }: Props) {
  const { reader } = await params;
  return READERS.find(r => r.id === reader) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const r = await findReader(props);
  return publicPageMetadata(`${NEW_YEAR_PATH}/${r.id}`, `2027년 ${r.method} — ${r.name}`, r.intro);
}
export default async function Room(props: Props) {
  const reader = await findReader(props);
  return <Reading key={reader.id} reader={reader} />;
}
