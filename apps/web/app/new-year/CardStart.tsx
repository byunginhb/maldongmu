"use client";

import Link from "next/link";
import { useEffect } from "react";
import { track } from "../../lib/api";
import type { Reader } from "../../lib/new-year";
import s from "./cards.module.css";

export default function CardStart({ id }: { id: Reader["id"] }) {
  useEffect(() => { track("new_year_card_view", { reader: id }); }, [id]);
  return <Link className={s.start} href={"/new-year/" + id}
    onClick={() => track("new_year_card_start", { reader: id })}>나도 2027년 운세 보기 →</Link>;
}
