"use client";
import { FOTO_BUCKET } from "@/lib/supabase/config";
import { supabaseBrowser } from "@/lib/supabase/client";
import { mitNeuerKategorie } from "@/lib/arten";
import type { GespeichertesOutfit, Kleidungsstueck, OutfitFeedback, OutfitTeil, Profil } from "@/lib/typen";
import type { Datenspeicher } from "./index";

const sb = () => supabaseBrowser();

// Signierte Bild-Adressen eine Stunde zwischenspeichern, damit nicht bei jedem Seitenwechsel neu gefragt wird
const urlCache = new Map<string, { url: string; bis: number }>();

async function bildUrls(pfade: string[]): Promise<Map<string, string>> {
  const jetzt = Date.now();
  const offen = [...new Set(pfade)].filter((p) => (urlCache.get(p)?.bis ?? 0) <= jetzt);
  if (offen.length) {
    const { data } = await sb().storage.from(FOTO_BUCKET).createSignedUrls(offen, 3600);
    for (const e of data ?? []) {
      if (e.signedUrl && e.path) urlCache.set(e.path, { url: e.signedUrl, bis: jetzt + 50 * 60 * 1000 });
    }
  }
  return new Map(pfade.map((p) => [p, urlCache.get(p)?.url ?? ""]));
}

async function mitBildern(teile: Kleidungsstueck[]) {
  const urls = await bildUrls(teile.map((t) => t.image_path));
  return teile.map((t) => ({ ...mitNeuerKategorie(t), bild_url: urls.get(t.image_path) }));
}

function pruefe<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

async function userId() {
  const { data } = await sb().auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error("Nicht angemeldet");
  return id;
}

export const supabaseDaten: Datenspeicher = {
  modus: "supabase",

  async person() {
    const { data } = await sb().auth.getUser();
    return data.user ? { id: data.user.id, email: data.user.email ?? null } : null;
  },

  async profil() {
    const id = await userId();
    const profil = pruefe(await sb().from("profiles").select("*").eq("id", id).maybeSingle()) as Profil | null;
    if (profil) return profil;
    // Sicherheitsnetz: Fehlt das Profil (z. B. Konto vor der Datenbank angelegt), jetzt anlegen
    return pruefe(await sb().from("profiles").upsert({ id }).select("*").single()) as Profil;
  },

  async profilSpeichern(aenderung) {
    const id = await userId();
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _ignorieren, ...rest } = aenderung;
    pruefe(await sb().from("profiles").upsert({ id, ...rest }));
  },

  async teile() {
    const rows = pruefe(await sb().from("clothing_items").select("*").order("created_at", { ascending: false }));
    return mitBildern((rows ?? []) as Kleidungsstueck[]);
  },

  async teil(id) {
    const row = pruefe(await sb().from("clothing_items").select("*").eq("id", id).maybeSingle());
    if (!row) return null;
    return (await mitBildern([row as Kleidungsstueck]))[0];
  },

  async teilAnlegen(teil, foto) {
    const uid = await userId();
    const id = crypto.randomUUID();
    const pfad = `${uid}/${id}.jpg`;
    const up = await sb().storage.from(FOTO_BUCKET).upload(pfad, foto, { contentType: "image/jpeg", upsert: false });
    if (up.error) throw new Error(up.error.message);
    const res = await sb()
      .from("clothing_items")
      .insert({ id, image_path: pfad, ...teil })
      .select("*")
      .single();
    if (res.error) {
      await sb().storage.from(FOTO_BUCKET).remove([pfad]); // kein verwaistes Foto zurücklassen
      throw new Error(res.error.message);
    }
    return (await mitBildern([res.data as Kleidungsstueck]))[0];
  },

  async teilAendern(id, aenderung) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { bild_url, id: _id, user_id, image_path, created_at, ...rest } = aenderung;
    pruefe(await sb().from("clothing_items").update(rest).eq("id", id));
  },

  async teilLoeschen(id) {
    const row = pruefe(await sb().from("clothing_items").select("image_path").eq("id", id).maybeSingle()) as
      | { image_path: string }
      | null;
    pruefe(await sb().from("clothing_items").delete().eq("id", id));
    if (row?.image_path) await sb().storage.from(FOTO_BUCKET).remove([row.image_path]);
  },

  async outfits() {
    const rows = pruefe(
      await sb().from("outfits").select("*, outfit_items(item_id, slot)").order("created_at", { ascending: false }),
    ) as (Omit<GespeichertesOutfit, "teile"> & { outfit_items: OutfitTeil[] })[];
    return (rows ?? []).map(({ outfit_items, ...o }) => ({ ...o, teile: outfit_items ?? [] }));
  },

  async outfitSpeichern(vorschlag, meta, favorit) {
    const o = pruefe(
      await sb()
        .from("outfits")
        .insert({ name: vorschlag.name, reasoning: vorschlag.reasoning, is_favorite: favorit, ...meta })
        .select("id")
        .single(),
    ) as { id: string };
    const res = await sb()
      .from("outfit_items")
      .insert(vorschlag.teile.map((t) => ({ outfit_id: o.id, item_id: t.item_id, slot: t.slot })));
    if (res.error) {
      await sb().from("outfits").delete().eq("id", o.id);
      throw new Error(res.error.message);
    }
    return o.id;
  },

  async outfitAendern(id, aenderung) {
    pruefe(await sb().from("outfits").update(aenderung).eq("id", id));
  },

  async outfitLoeschen(id) {
    pruefe(await sb().from("outfits").delete().eq("id", id));
  },

  async outfitGetragen(id, tag) {
    pruefe(await sb().rpc("outfit_getragen", tag ? { p_outfit_id: id, p_tag: tag } : { p_outfit_id: id }));
  },

  async feedbackGeben(fb) {
    pruefe(await sb().from("outfit_feedback").insert({ item_ids: fb.item_ids, rating: fb.rating, occasion: fb.occasion ?? null, style: fb.style ?? null }));
  },

  async feedbackListe() {
    const rows = pruefe(
      await sb().from("outfit_feedback").select("item_ids, rating, occasion, style, created_at").order("created_at", { ascending: false }).limit(100),
    );
    return (rows ?? []) as OutfitFeedback[];
  },

  async profilbildSpeichern(foto) {
    const uid = await userId();
    const alt = (pruefe(await sb().from("profiles").select("avatar_path").eq("id", uid).maybeSingle()) as { avatar_path?: string | null } | null)?.avatar_path;
    const pfad = `${uid}/profilbild-${Date.now()}.jpg`;
    const up = await sb().storage.from(FOTO_BUCKET).upload(pfad, foto, { contentType: "image/jpeg", upsert: false });
    if (up.error) throw new Error(up.error.message);
    const res = await sb().from("profiles").update({ avatar_path: pfad }).eq("id", uid);
    if (res.error) {
      await sb().storage.from(FOTO_BUCKET).remove([pfad]);
      throw new Error(res.error.message);
    }
    if (alt) await sb().storage.from(FOTO_BUCKET).remove([alt]);
    return (await bildUrls([pfad])).get(pfad) ?? "";
  },

  async profilbildUrl(pfad) {
    if (!pfad) return null;
    return (await bildUrls([pfad])).get(pfad) || null;
  },

  async abmelden() {
    await sb().auth.signOut();
    urlCache.clear();
  },

  async kontoLoeschen() {
    const uid = await userId();
    // 1. Alle Fotos aus dem eigenen Ordner löschen
    for (;;) {
      const { data } = await sb().storage.from(FOTO_BUCKET).list(uid, { limit: 100 });
      if (!data?.length) break;
      const res = await sb().storage.from(FOTO_BUCKET).remove(data.map((f) => `${uid}/${f.name}`));
      if (res.error) throw new Error(res.error.message);
    }
    // 2. Konto löschen, alle Tabellen-Einträge werden automatisch mitgelöscht
    const { error } = await sb().rpc("delete_my_account");
    if (error) throw new Error(error.message);
    await sb().auth.signOut();
    urlCache.clear();
  },
};
