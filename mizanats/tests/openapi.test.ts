import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const spec = JSON.parse(readFileSync(new URL("../docs/openapi.json", import.meta.url), "utf8")) as Record<string, any>;

function resolveRef(ref: string): unknown {
  expect(ref.startsWith("#/"), `Expected local JSON pointer, got ${ref}`).toBe(true);
  return ref.slice(2).split("/").reduce<any>((value, part) => value?.[part.replace(/~1/g, "/").replace(/~0/g, "~")], spec);
}

function assertRefsResolve(value: unknown): void {
  if (Array.isArray(value)) return value.forEach(assertRefsResolve);
  if (value && typeof value === "object") {
    const object = value as Record<string, unknown>;
    if (typeof object.$ref === "string") expect(resolveRef(object.$ref), `Unresolved ${object.$ref}`).toBeTruthy();
    Object.values(object).forEach(assertRefsResolve);
  }
}

describe("OpenAPI contract", () => {
  it("has resolvable schemas for all routes and responses", () => {
    expect(spec.openapi).toBe("3.1.0");
    expect(spec.paths["/api/v1/ats"].post.responses["200"].content["application/json"].schema.$ref).toBe("#/components/schemas/AtsSuccessResponse");
    expect(spec.paths["/api/v1/match"].post.responses["200"].content["application/json"].schema.$ref).toBe("#/components/schemas/MatchSuccessResponse");
    expect(spec.paths["/api/v1/openapi.json"].get).toBeTruthy();
    expect(spec.paths["/api/v1/ats"].post.responses["503"]).toBeTruthy();
    expect(spec.components.schemas.GeneralAtsReport.properties.kind.const).toBe("general-ats");
    expect(spec.components.schemas.GeneralAtsReport.properties.score.maximum).toBe(100);
    expect(spec.components.schemas.GeneralAtsReport.required).toContain("assessedCount");
    assertRefsResolve(spec);
  });
});
