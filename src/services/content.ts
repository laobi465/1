import type { Notice, DocPage, Banner, FriendLink } from "../types";
import { storage, KEYS } from "./storage";
import { uid, delay } from "../lib/utils";
import { seed } from "./seed";

class ContentService {
  private ensure() {
    if (!storage.has(KEYS.seeded)) seed();
  }

  // 公告
  notices(type?: Notice["type"]): Notice[] {
    this.ensure();
    let rows = storage.get<Notice[]>(KEYS.notices, []);
    if (type) rows = rows.filter((n) => n.type === type);
    return rows.filter((n) => n.status === "published").sort((a, b) => b.createdAt - a.createdAt);
  }

  allNotices(): Notice[] {
    this.ensure();
    return storage.get<Notice[]>(KEYS.notices, []).sort((a, b) => b.createdAt - a.createdAt);
  }

  saveNotice(n: Partial<Notice> & { id?: string }): Notice {
    const list = this.allNotices();
    if (n.id) {
      const updated = list.map((x) => (x.id === n.id ? { ...x, ...n } : x));
      storage.set(KEYS.notices, updated);
      return updated.find((x) => x.id === n.id)!;
    }
    const full: Notice = {
      id: uid("ntc_"),
      title: n.title || "新公告",
      content: n.content || "",
      type: n.type || "system",
      status: n.status || "draft",
      createdAt: Date.now(),
    };
    storage.set(KEYS.notices, [full, ...list]);
    return full;
  }

  removeNotice(id: string): void {
    storage.set(KEYS.notices, this.allNotices().filter((n) => n.id !== id));
  }

  // 文档
  docs(): DocPage[] {
    this.ensure();
    return storage.get<DocPage[]>(KEYS.docs, []).sort((a, b) => a.createdAt - b.createdAt);
  }

  doc(slug: string): DocPage | null {
    return this.docs().find((d) => d.slug === slug) || null;
  }

  saveDoc(d: Partial<DocPage> & { id?: string }): DocPage {
    const list = this.docs();
    if (d.id) {
      const updated = list.map((x) => (x.id === d.id ? { ...x, ...d } : x));
      storage.set(KEYS.docs, updated);
      return updated.find((x) => x.id === d.id)!;
    }
    const full: DocPage = {
      id: uid("doc_"),
      slug: d.slug || uid("slug_"),
      title: d.title || "新文档",
      content: d.content || "",
      category: d.category || "帮助",
      createdAt: Date.now(),
    };
    storage.set(KEYS.docs, [full, ...list]);
    return full;
  }

  removeDoc(id: string): void {
    storage.set(KEYS.docs, this.docs().filter((d) => d.id !== id));
  }

  // Banner
  banners(): Banner[] {
    this.ensure();
    return storage.get<Banner[]>(KEYS.banners, []).filter((b) => b.enabled).sort((a, b) => a.sort - b.sort);
  }

  allBanners(): Banner[] {
    this.ensure();
    return storage.get<Banner[]>(KEYS.banners, []).sort((a, b) => a.sort - b.sort);
  }

  saveBanner(b: Partial<Banner> & { id?: string }): Banner {
    const list = this.allBanners();
    if (b.id) {
      const updated = list.map((x) => (x.id === b.id ? { ...x, ...b } : x));
      storage.set(KEYS.banners, updated);
      return updated.find((x) => x.id === b.id)!;
    }
    const full: Banner = { id: uid("bn_"), title: b.title || "新Banner", image: b.image || "", link: b.link || "/", sort: b.sort || 0, enabled: b.enabled ?? true };
    storage.set(KEYS.banners, [full, ...list]);
    return full;
  }

  removeBanner(id: string): void {
    storage.set(KEYS.banners, this.allBanners().filter((b) => b.id !== id));
  }

  // 友链
  links(): FriendLink[] {
    this.ensure();
    return storage.get<FriendLink[]>(KEYS.links, []).sort((a, b) => a.sort - b.sort);
  }

  saveLink(l: Partial<FriendLink> & { id?: string }): FriendLink {
    const list = this.links();
    if (l.id) {
      const updated = list.map((x) => (x.id === l.id ? { ...x, ...l } : x));
      storage.set(KEYS.links, updated);
      return updated.find((x) => x.id === l.id)!;
    }
    const full: FriendLink = { id: uid("lnk_"), name: l.name || "新链接", url: l.url || "#", sort: l.sort || 0 };
    storage.set(KEYS.links, [full, ...list]);
    return full;
  }

  removeLink(id: string): void {
    storage.set(KEYS.links, this.links().filter((l) => l.id !== id));
  }
}

export const contentService = new ContentService();
