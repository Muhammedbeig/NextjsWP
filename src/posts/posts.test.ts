import { describe, expect, it } from "vitest";
import { canDeletePost, canEditAuthor, canEditPost, canPublish, canViewPost, type Actor, type PostAccess } from "./permissions";
import { effectiveStatus, isPostPublic } from "./status";

const admin: Actor = { id: "u1", role: "ADMIN", authorId: null };
const editor: Actor = { id: "u2", role: "EDITOR", authorId: null };
const author: Actor = { id: "u3", role: "AUTHOR", authorId: "a3" };
const post = (over: Partial<PostAccess> = {}): PostAccess => ({ createdById: "u9", status: "DRAFT", authorIds: [], ...over });

describe("post permissions", () => {
  it("lets staff do everything", () => {
    for (const actor of [admin, editor]) {
      expect(canEditPost(actor, post({ status: "PUBLISHED" }))).toBe(true);
      expect(canDeletePost(actor, post({ status: "PUBLISHED" }))).toBe(true);
      expect(canPublish(actor)).toBe(true);
    }
  });

  it("limits authors to their own unpublished posts", () => {
    expect(canViewPost(author, post())).toBe(false);
    expect(canEditPost(author, post())).toBe(false);
    expect(canEditPost(author, post({ createdById: "u3" }))).toBe(true);
    expect(canEditPost(author, post({ authorIds: ["a3"], status: "REVIEW" }))).toBe(true);
    expect(canEditPost(author, post({ createdById: "u3", status: "PUBLISHED" }))).toBe(false);
    expect(canViewPost(author, post({ createdById: "u3", status: "PUBLISHED" }))).toBe(true);
    expect(canDeletePost(author, post({ createdById: "u3", status: "REVIEW" }))).toBe(false);
    expect(canDeletePost(author, post({ createdById: "u3" }))).toBe(true);
    expect(canPublish(author)).toBe(false);
  });

  it("lets authors edit only their own profile", () => {
    expect(canEditAuthor(author, "a3")).toBe(true);
    expect(canEditAuthor(author, "a4")).toBe(false);
    expect(canEditAuthor(editor, "a4")).toBe(true);
  });
});

describe("public visibility", () => {
  const now = new Date("2026-11-12T12:00:00Z");
  const past = new Date("2026-11-12T11:00:00Z");
  const future = new Date("2026-11-12T13:00:00Z");

  it("shows published posts and scheduled ones whose time has come", () => {
    expect(isPostPublic({ status: "PUBLISHED", publishedAt: past }, now)).toBe(true);
    expect(isPostPublic({ status: "SCHEDULED", publishedAt: past }, now)).toBe(true);
    expect(isPostPublic({ status: "SCHEDULED", publishedAt: future }, now)).toBe(false);
    expect(isPostPublic({ status: "DRAFT", publishedAt: past }, now)).toBe(false);
    expect(isPostPublic({ status: "REVIEW", publishedAt: null }, now)).toBe(false);
    expect(isPostPublic({ status: "ARCHIVED", publishedAt: past }, now)).toBe(false);
    expect(isPostPublic({ status: "PUBLISHED", publishedAt: null }, now)).toBe(false);
  });

  it("reports due scheduled posts as published", () => {
    expect(effectiveStatus({ status: "SCHEDULED", publishedAt: past }, now)).toBe("PUBLISHED");
    expect(effectiveStatus({ status: "SCHEDULED", publishedAt: future }, now)).toBe("SCHEDULED");
  });
});
