import { notFound } from "next/navigation";
import { NEW_YEAR_PATH, READERS } from "../../../lib/new-year";
import { roomGuide } from "../../../lib/fortune-guide";
import { sampleCard } from "../../../lib/fortune-card";
import { publicPageMetadata, SITE_URL, WEBSITE_ID } from "../../../lib/seo";
import Reading from "../Reading";

type Props = { params: Promise<{ reader: string }> };
export const generateStaticParams = () => READERS.map(r => ({ reader: r.id }));
async function findReader({ params }: Props) {
  const { reader } = await params;
  return READERS.find(r => r.id === reader) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const r = await findReader(props);
  const guide = roomGuide[r.id];
  return publicPageMetadata(`${NEW_YEAR_PATH}/${r.id}`, guide.title + " · " + r.name,
    guide.intro + " 풀이 후 새해 운세 카드를 만들어 카카오톡으로 공유해 보세요.", sampleCard(r.id).og);
}
export default async function Room(props: Props) {
  const reader = await findReader(props);
  const guide = roomGuide[reader.id];
  const schema = {
    "@context": "https://schema.org", "@type": "WebPage", name: guide.title, description: guide.intro,
    url: SITE_URL + NEW_YEAR_PATH + "/" + reader.id, inLanguage: "ko", isPartOf: { "@id": WEBSITE_ID },
    image: SITE_URL + sampleCard(reader.id).image,
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <Reading key={reader.id} reader={reader} />
  </>;
}
