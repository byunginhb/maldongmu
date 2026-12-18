import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { publicCards, sampleCard, type FortuneCard } from "../../../../lib/fortune-card";

export const dynamic = "force-static";
export const dynamicParams = false;
const campaigns = [
  { ...sampleCard("monk"), label: "신년운세", lines: ["정미년, 나에게 맞는", "신년운세를 찾아보세요"], file: "rooms-wide.jpg" },
  { ...sampleCard("tarot"), label: "새해 카드", lines: ["나의 운세 한마디를", "카카오톡으로 나눠요"], file: "cards-wide.jpg" },
];
export const generateStaticParams = () => [
  ...campaigns.map(({ file }) => ({ file })),
  ...publicCards.flatMap(c => [c.image, c.og.url].map(path => ({ file: path.split("/").pop()! }))),
];

const colors = { saju: "#213e3b", tarot: "#292145", flag: "#63232a", monk: "#364831" };
const gold = "#f4d699";

async function illustration({ id, index }: FortuneCard, width: number, height: number) {
  const tarot = id === "tarot";
  const position = tarot ? index : { saju: 0, flag: 1, monk: 3 }[id];
  const columns = tarot ? 3 : 2, w = tarot ? 418 : 768, h = tarot ? 418 : 512;
  const file = join(process.cwd(), "public/fortune", tarot ? "arcana.webp" : "rooms.webp");
  const image = await sharp(file).extract({ left: (position % columns) * w + 2, top: Math.floor(position / columns) * h + 2,
    width: w - 4, height: h - 4 }).resize(width, height, { position: tarot ? "north" : "centre" }).jpeg({ quality: 94 }).toBuffer();
  return "data:image/jpeg;base64," + image.toString("base64");
}

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const wide = file.endsWith("-wide.jpg");
  const card = campaigns.find(c => c.file === file) ?? publicCards.find(c => (wide ? c.og.url : c.image) === "/new-year/art/" + file);
  if (!card) return new Response(null, { status: 404 });
  const width = wide ? 1200 : 1080, height = wide ? 630 : 1080;
  const w = wide ? 560 : width, h = wide ? height : 570;
  const [picture, font] = await Promise.all([
    illustration(card, w, h), readFile(join(process.cwd(), "app/new-year/art/Letter.ttf")),
  ]);
  const art = new ImageResponse(
    <div style={{ display: "flex", flexDirection: wide ? "row" : "column", width, height,
      color: "#fff7e1", background: colors[card.id], fontFamily: "Letter" }}>
      <img src={picture} width={w} height={h} alt="" />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", flex: 1 }}>
        <div style={{ display: "flex", color: gold, fontSize: wide ? 30 : 37, letterSpacing: 3, marginBottom: wide ? 50 : 32 }}>
          2027　{card.label}
        </div>
        {card.lines.map(line => <div key={line} style={{ display: "flex", fontSize: wide ? 43 : 67, lineHeight: 1.42, letterSpacing: -2 }}>{line}</div>)}
        <div style={{ display: "flex", alignItems: "center", marginTop: wide ? 55 : 35, color: gold, fontSize: wide ? 24 : 29, letterSpacing: 2 }}>
          <div style={{ background: gold, height: 1, width: 46, marginRight: 20 }} />
          말동무　maldongmu.app
          <div style={{ background: gold, height: 1, width: 46, marginLeft: 20 }} />
        </div>
      </div>
      <div style={{ display: "flex", position: "absolute", top: 20, left: 20, width: width - 40, height: height - 40, border: "2px solid #e8c888", borderRadius: 18 }} />
    </div>,
    { width, height, fonts: [{ name: "Letter", data: font }] },
  );
  const jpg = await sharp(Buffer.from(await art.arrayBuffer())).jpeg({ quality: 89 }).toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400" } });
}
