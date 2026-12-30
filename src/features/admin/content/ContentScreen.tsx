"use client";

import { useState } from "react";
import { useSession } from "@/components/admin/AdminShell";
import { Card, ErrorNote, Loading, PageTitle } from "@/components/admin/primitives";
import { Notice } from "@/components/admin/ui";
import { useLoad } from "@/hooks/useLoad";
import { adminApi } from "@/services/api";
import { GalleryPanel } from "./GalleryPanel";
import { HallsPanel } from "./HallsPanel";
import { OffersPanel } from "./OffersPanel";

const COPY = {
  offers: { title: "Offers", sub: "Special offers shown on the Offers page and the homepage. Changes appear on the website within a minute." },
  halls: { title: "Banquet halls", sub: "Halls shown on the Banquets page, the homepage and the enquiry form. Changes appear on the website within a minute." },
  gallery: { title: "Gallery", sub: "Pictures shown on the Gallery page and the homepage strip. Changes appear on the website within a minute." },
} as const;

/** One staff-editable part of the website. Each admin menu item (Offers, Banquet halls, Gallery) is a thin page around this. */
export function ContentScreen({ kind }: { kind: keyof typeof COPY }) {
  const user = useSession();
  const canEdit = ["owner", "manager"].includes(user.role);
  const { data, error, loading, reload } = useLoad(() => adminApi.content());
  const [msg, setMsg] = useState<{ ok?: string; err?: string }>({});
  const panel = { canEdit, reload, say: setMsg };

  return (
    <>
      <PageTitle title={COPY[kind].title} sub={COPY[kind].sub} />
      {!canEdit && <div className="mb-4"><Notice tone="info">You can view this page, but only owners and managers can change it.</Notice></div>}
      <ErrorNote message={msg.err ?? error} />
      {msg.ok && <div className="mb-4"><Notice tone="success">{msg.ok}</Notice></div>}
      <Card>
        {loading && !data ? <Loading /> : data && (
          <>
            {kind === "gallery" && <GalleryPanel items={data.gallery} {...panel} />}
            {kind === "halls" && <HallsPanel items={data.halls} {...panel} />}
            {kind === "offers" && <OffersPanel items={data.offers} promoCodes={data.promoCodes} {...panel} />}
          </>
        )}
      </Card>
    </>
  );
}
