import { test } from "vitest";
import assert from "node:assert/strict";
import { formatNumber } from "@/lib/i18n/number";

test("nombres : milliers séparés par « ' » dans les trois langues, décimale de la langue", () => {
    for (const loc of ["fr-FR", "en-US", "de-DE"]) {
        assert.equal(formatNumber(1000, loc), "1'000", loc);
        assert.equal(formatNumber(1234567, loc), "1'234'567", loc);
        assert.equal(formatNumber(999, loc), "999", loc);
    }
    assert.equal(formatNumber(12500.5, "fr-FR"), "12'500,5");
    assert.equal(formatNumber(12500.5, "en-US"), "12'500.5");
    assert.equal(formatNumber(12500.5, "de-DE"), "12'500,5");
    assert.equal(formatNumber(-2500, "en-US"), "-2'500");
});
