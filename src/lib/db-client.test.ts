import { describe, expect, it } from "vitest";
import { mariadbConfig } from "./db-client";

describe("mariadbConfig", () => {
  it("reads host, port, user, password and database", () => {
    expect(mariadbConfig("mysql://u123_dev:secret@srv1.example.net:3307/u123_site", 5)).toEqual({
      host: "srv1.example.net",
      port: 3307,
      user: "u123_dev",
      password: "secret",
      database: "u123_site",
      connectionLimit: 5,
    });
  });

  it("decodes %-escaped passwords and defaults the port", () => {
    const c = mariadbConfig("mariadb://root:p%40ss%3Aw%2Fd@127.0.0.1/nocode_dev", 5);
    expect(c.password).toBe("p@ss:w/d");
    expect(c.port).toBe(3306);
  });

  it("keeps the connection limit in range", () => {
    expect(mariadbConfig("mysql://a:b@h/d", 0).connectionLimit).toBe(1);
    expect(mariadbConfig("mysql://a:b@h/d", 500).connectionLimit).toBe(50);
  });

  it("rejects old SQLite URLs, other databases and incomplete URLs", () => {
    expect(() => mariadbConfig("file:./prisma/dev.db")).toThrow(/mysql:\/\//);
    expect(() => mariadbConfig("postgres://a:b@h/d")).toThrow(/mysql:\/\//);
    expect(() => mariadbConfig("mysql://h/d")).toThrow(/user/);
    expect(() => mariadbConfig("not a url")).toThrow(/valid URL/);
  });
});
