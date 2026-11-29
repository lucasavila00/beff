import { describe, expect, it } from "vitest";
import { AllOfRuntype, buildParserFromRuntype, ObjectRuntype, TypeofRuntype } from "../src/runtime.js";
import { printErrors } from "../src/err.js";

const num = new TypeofRuntype(undefined, "number");
const str = new TypeofRuntype(undefined, "string");
const strict = { disallowExtraProperties: true };

const O = buildParserFromRuntype(new ObjectRuntype(undefined, { scale: num }, []), "O", false);
const Two = buildParserFromRuntype(
  new ObjectRuntype(undefined, { width: num, height: num }, []),
  "Two",
  false,
);
const Empty = buildParserFromRuntype(new ObjectRuntype(undefined, {}, []), "Empty", false);
const Both = buildParserFromRuntype(
  new AllOfRuntype(undefined, [
    new ObjectRuntype(undefined, { name: str }, []),
    new ObjectRuntype(undefined, { scale: num }, []),
  ]),
  "Both",
  false,
);

const printed = (result: { success: boolean; errors?: any }) => printErrors(result.errors);

describe("extra property errors", () => {
  it("suggest the nearest key and list the allowed keys", () => {
    expect(O.safeParse({ scal: 1 }, strict)).toEqual({
      success: false,
      errors: [
        { message: 'extra property. Did you mean "scale"? Allowed: "scale"', path: ["scal"], received: 1 },
      ],
    });
    expect(printed(O.safeParse({ scal: 1 }, strict))).toBe(
      '(scal) extra property. Did you mean "scale"? Allowed: "scale", received: 1',
    );
  });

  it("only suggest a key when it is close", () => {
    expect(printed(Two.safeParse({ width: 1, height: 1, depth: 1 }, strict))).toBe(
      '(depth) extra property. Allowed: "width", "height", received: 1',
    );
    expect(printed(Two.safeParse({ width: 1, height: 1, hieght: 1 }, strict))).toBe(
      '(hieght) extra property. Did you mean "height"? Allowed: "width", "height", received: 1',
    );
  });

  it("say when no key is allowed", () => {
    expect(printed(Empty.safeParse({ a: 1 }, strict))).toBe("(a) extra property. Allowed: none, received: 1");
  });

  it("list the keys of all members of an intersection", () => {
    expect(printed(Both.safeParse({ name: "x", scale: 1, nmae: "y" }, strict))).toBe(
      '(nmae) extra property. Did you mean "name"? Allowed: "name", "scale", received: "y"',
    );
  });
});

it("do not suggest a key that shares no character with a short extra key", () => {
  expect(printed(Both.safeParse({ name: "x", scale: 1, z: 1 }, strict))).toBe(
    '(z) extra property. Allowed: "name", "scale", received: 1',
  );
});
