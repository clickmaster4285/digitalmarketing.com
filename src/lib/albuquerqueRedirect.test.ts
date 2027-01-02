import { expect, it } from "vitest";
import { REDIRECT_SOURCES, SERVICE_REDIRECTS } from "./redirects";

const locations = "/search-engine-optimization/locations";

it("sends the old Albuquerque URL straight to the new one, without a chain or loop", () => {
  expect(SERVICE_REDIRECTS[`${locations}/albuquerque`]).toBe(
    `${locations}/seo-services-albuquerque`,
  );
  expect(REDIRECT_SOURCES.has(`${locations}/seo-services-albuquerque`)).toBe(false);
});
