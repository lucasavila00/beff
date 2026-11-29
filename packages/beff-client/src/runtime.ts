import { type BeffParser, type DecodeError, type ParseOptions, type RegularDecodeError } from "./types.js";
import { JSONSchema7, JSONSchema7Definition } from "./json-schema.js";
import { removeNullUnionBranch } from "./openapi-pp.js";
import { printErrors } from "./err.js";

const JSON_PROTO = Object.getPrototypeOf({});

function deepmergeConstructor(options: any) {
  // Define keys as own properties. Assigning to "__proto__" would set the prototype.
  function setKey(result: any, key: any, value: any) {
    if (key === "__proto__") {
      Object.defineProperty(result, key, { value, enumerable: true, writable: true, configurable: true });
    } else {
      result[key] = value;
    }
  }

  function cloneArray(value: any) {
    let i = 0;
    const il = value.length;
    const result = new Array(il);
    for (i; i < il; ++i) {
      result[i] = clone(value[i]);
    }
    return result;
  }

  function cloneObject(target: any) {
    const result = {};

    if (cloneProtoObject && Object.getPrototypeOf(target) !== JSON_PROTO) {
      return cloneProtoObject(target);
    }

    const targetKeys = getKeys(target);
    let i, il, key;
    for (i = 0, il = targetKeys.length; i < il; ++i) {
      key = targetKeys[i];
      setKey(result, key, clone(target[key]));
    }
    return result;
  }

  function concatArrays(target: any, source: any) {
    const tl = target.length;
    const sl = source.length;
    let i = 0;
    const result = new Array(tl + sl);
    for (i; i < tl; ++i) {
      result[i] = clone(target[i]);
    }
    for (i = 0; i < sl; ++i) {
      result[i + tl] = clone(source[i]);
    }
    return result;
  }

  const propertyIsEnumerable = Object.prototype.propertyIsEnumerable;
  function getSymbolsAndKeys(value: any) {
    const result = Object.keys(value);
    const keys = Object.getOwnPropertySymbols(value);
    for (let i = 0, il = keys.length; i < il; ++i) {
      //@ts-ignore
      propertyIsEnumerable.call(value, keys[i]) && result.push(keys[i]);
    }
    return result;
  }

  const getKeys = options?.symbols ? getSymbolsAndKeys : Object.keys;

  const cloneProtoObject =
    typeof options?.cloneProtoObject === "function" ? options.cloneProtoObject : undefined;

  function isMergeableObject(value: any) {
    return (
      typeof value === "object" &&
      value !== null &&
      !(value instanceof RegExp) &&
      !(value instanceof Date) &&
      !(value instanceof Map) &&
      !(value instanceof Set) &&
      !ArrayBuffer.isView(value)
    );
  }

  function isPrimitive(value: any) {
    return typeof value !== "object" || value === null;
  }

  const isPrimitiveOrBuiltIn =
    // @ts-ignore
    typeof Buffer !== "undefined"
      ? (value: any) =>
          typeof value !== "object" ||
          value === null ||
          value instanceof RegExp ||
          value instanceof Date ||
          ArrayBuffer.isView(value) ||
          // @ts-ignore
          value instanceof Buffer
      : (value: any) =>
          typeof value !== "object" ||
          value === null ||
          value instanceof RegExp ||
          value instanceof Date ||
          ArrayBuffer.isView(value);

  const mergeArray =
    options && typeof options.mergeArray === "function"
      ? options.mergeArray({ clone, deepmerge: _deepmerge, getKeys, isMergeableObject })
      : concatArrays;

  function clone(entry: any) {
    return isMergeableObject(entry) ? (Array.isArray(entry) ? cloneArray(entry) : cloneObject(entry)) : entry;
  }

  function mergeObject(target: any, source: any) {
    const result = {};
    const targetKeys = getKeys(target);
    const sourceKeys = getKeys(source);
    let i, il, key;
    for (i = 0, il = targetKeys.length; i < il; ++i) {
      key = targetKeys[i];
      sourceKeys.indexOf(key) === -1 && setKey(result, key, clone(target[key]));
    }

    for (i = 0, il = sourceKeys.length; i < il; ++i) {
      key = sourceKeys[i];

      if (targetKeys.indexOf(key) !== -1) {
        if (
          cloneProtoObject &&
          isMergeableObject(source[key]) &&
          Object.getPrototypeOf(source[key]) !== JSON_PROTO
        ) {
          setKey(result, key, cloneProtoObject(source[key]));
        } else {
          setKey(result, key, _deepmerge(target[key], source[key]));
        }
      } else {
        setKey(result, key, clone(source[key]));
      }
    }
    return result;
  }

  function _deepmerge(target: any, source: any) {
    const sourceIsArray = Array.isArray(source);
    const targetIsArray = Array.isArray(target);

    if (isPrimitive(source) || source instanceof Map || source instanceof Set) {
      return source;
    } else if (isPrimitiveOrBuiltIn(target)) {
      return clone(source);
    } else if (sourceIsArray && targetIsArray) {
      return mergeArray(target, source);
    } else if (sourceIsArray !== targetIsArray) {
      return clone(source);
    } else {
      return mergeObject(target, source);
    }
  }

  function _deepmergeAll() {
    switch (arguments.length) {
      case 0:
        return {};
      case 1:
        return clone(arguments[0]);
      case 2:
        return _deepmerge(arguments[0], arguments[1]);
    }
    let result;
    for (let i = 0, il = arguments.length; i < il; ++i) {
      result = _deepmerge(result, arguments[i]);
    }
    return result;
  }

  return _deepmergeAll;
}

function deepmergeArray(options: any) {
  const deepmerge = options.deepmerge;
  const clone = options.clone;
  return function (target: any, source: any) {
    let i = 0;
    //const tl = target.length;
    const sl = source.length;
    const il = Math.max(target.length, source.length);
    const result = new Array(il);
    for (i = 0; i < il; ++i) {
      if (i < sl) {
        result[i] = deepmerge(target[i], source[i]);
      } else {
        result[i] = clone(target[i]);
      }
    }
    return result;
  };
}

const deepmerge = deepmergeConstructor({ mergeArray: deepmergeArray }) as (...args: unknown[]) => unknown;

function maxErrorDepth(errors: DecodeError[]): number {
  let max = 0;
  for (const err of errors) {
    const depth = "isUnionError" in err ? err.path.length + maxErrorDepth(err.errors) : err.path.length;
    if (depth > max) max = depth;
  }
  return max;
}

function prependPath(parentPath: string[], err: DecodeError): DecodeError {
  if ("isUnionError" in err) {
    return { ...err, path: [...parentPath, ...err.path] };
  }
  return { ...err, path: [...parentPath, ...err.path] };
}

// JSON.stringify throws on bigint values. Write them as `123n`.
function stringifyWithBigInt(value: unknown): string {
  return JSON.stringify(value, (_key, it) => (typeof it === "bigint" ? `${it}n` : it));
}

function deduplicateErrors(errors: DecodeError[]): DecodeError[] {
  const seen = new Set<string>();
  return errors.filter((err) => {
    const key = stringifyWithBigInt(err);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function buildUnionError(ctx: { path: string[] }, errors: DecodeError[], received: unknown): DecodeError[] {
  const deduplicated = deduplicateErrors(errors);
  // Single branch survived filtering — flatten instead of wrapping
  if (deduplicated.length === 1) {
    return [prependPath(ctx.path, deduplicated[0])];
  }
  return [
    {
      path: [...ctx.path],
      received,
      errors: deduplicated,
      isUnionError: true,
    },
  ];
}
function buildError(ctx: { path: string[] }, message: string, received: unknown): RegularDecodeError[] {
  return [
    {
      message,
      path: [...ctx.path],
      received,
    },
  ];
}
// Edit distance where swapping two adjacent characters counts as one edit.
function editDistance(a: string, b: string): number {
  const d: number[][] = [];
  for (let i = 0; i <= a.length; i++) {
    d.push([i]);
    for (let j = 1; j <= b.length; j++) {
      d[i][j] =
        i === 0
          ? j
          : Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}
// `allowed` is null when the keys are not a fixed list, for example with an index signature.
function extraPropertyError(
  ctx: { path: string[] },
  key: string,
  allowed: string[] | null,
  received: unknown,
): DecodeError[] {
  if (allowed == null) {
    pushPath(ctx, key);
    const err = buildError(ctx, "extra property", received);
    popPath(ctx);
    return err;
  }
  let nearest: string | null = null;
  let best = Math.max(1, Math.floor(key.length / 3));
  for (const k of allowed) {
    const distance = editDistance(key, k);
    if (distance <= best && distance < key.length && (nearest == null || distance < best)) {
      nearest = k;
      best = distance;
    }
  }
  const suggestion = nearest == null ? "" : ` Did you mean ${JSON.stringify(nearest)}?`;
  const list = allowed.length === 0 ? "none" : allowed.map((k) => JSON.stringify(k)).join(", ");
  pushPath(ctx, key);
  const err = buildError(ctx, `extra property.${suggestion} Allowed: ${list}`, received);
  popPath(ctx);
  return err;
}
// Reports the errors of the child value at `key`, if it is invalid.
function reportAtPath(
  ctx: ReportContext,
  acc: DecodeError[],
  key: string,
  runtype: Runtype,
  input: unknown,
): void {
  if (!runtype.validate(ctx, input)) {
    pushPath(ctx, key);
    acc.push(...runtype.reportDecodeError(ctx, input));
    popPath(ctx);
  }
}
function pushPath(ctx: { path: string[] }, key: string) {
  ctx.path.push(key);
}
function popPath(ctx: { path: string[] }) {
  ctx.path.pop();
}
function printPath(ctx: { path: string[] }) {
  return ctx.path.join(".");
}
function buildSchemaErrorMessage(ctx: { path: string[] }, message: string) {
  return `Failed to print schema. At ${printPath(ctx)}: ${message}`;
}
const limitedCommaJoinJson = (arr: unknown[]) => {
  const limit = 3;
  if (arr.length < limit) {
    return arr.map((it) => JSON.stringify(it)).join(", ");
  }
  return (
    arr
      .slice(0, limit)
      .map((it) => JSON.stringify(it))
      .join(", ") + `...`
  );
};
type UserProvidedStringValidatorFn = (input: string) => boolean;
type UserProvidedStringErrorMessageFn = (input: string) => string;
type UserProvidedStringFormat =
  | UserProvidedStringValidatorFn
  | {
      validator: UserProvidedStringValidatorFn;
      errorMessage?: UserProvidedStringErrorMessageFn;
      jsonSchemaFormat?: string;
    };
export type RegisteredStringFormat = {
  validator: UserProvidedStringValidatorFn;
  errorMessage?: UserProvidedStringErrorMessageFn;
  jsonSchemaFormat?: string;
};
export function registerStringFormatter(
  stringFormatters: Record<string, RegisteredStringFormat>,
  name: string,
  value: UserProvidedStringFormat,
) {
  if (typeof value === "function") {
    stringFormatters[name] = {
      validator: value,
    };
    return;
  }
  stringFormatters[name] = value;
}

type UserProvidedNumberValidatorFn = (input: number) => boolean;
type UserProvidedNumberErrorMessageFn = (input: number) => string;
type UserProvidedNumberFormat =
  | UserProvidedNumberValidatorFn
  | {
      validator: UserProvidedNumberValidatorFn;
      errorMessage?: UserProvidedNumberErrorMessageFn;
      jsonSchemaFormat?: string;
    };
export type RegisteredNumberFormat = {
  validator: UserProvidedNumberValidatorFn;
  errorMessage?: UserProvidedNumberErrorMessageFn;
  jsonSchemaFormat?: string;
};
export function registerNumberFormatter(
  numberFormatters: Record<string, RegisteredNumberFormat>,
  name: string,
  value: UserProvidedNumberFormat,
) {
  if (typeof value === "function") {
    numberFormatters[name] = {
      validator: value,
    };
    return;
  }
  numberFormatters[name] = value;
}

function resolveFormatErrorMessage<T>(
  formatters: Record<string, { errorMessage?: (input: T) => string }>,
  formats: string[],
  input: T,
): string | undefined {
  for (const f of [...formats].reverse()) {
    const formatter = formatters[f];
    const errorMessage = formatter?.errorMessage;
    if (errorMessage != null) {
      return errorMessage(input);
    }
  }
  return undefined;
}

function describeFormats(typeName: "String" | "Number", formats: string[]): string {
  if (formats.length === 0) {
    throw new Error("INTERNAL ERROR: No formats provided");
  }
  const [first, ...rest] = formats;
  let acc = `${typeName}Format<"${first}">`;
  for (const r of rest) {
    acc = `${typeName}FormatExtends<${acc}, "${r}">`;
  }
  return acc;
}

type TypeDescription = {
  typeExpr: string;
  docText?: string;
};

type DescribeContext = {
  activeRefs: Set<string>;
  definitions: Record<string, TypeDescription>;
  refCounts: Record<string, number>;
  visitedRefs: Set<string>;
};

export type SchemaPrintingMode = "flat" | "contextual";

export type SchemaPrintingContextOptions = {
  refPathTemplate: string;
  definitionContainerKey: string | null;
  namedTypeSchemaOverrides?: Record<string, BeffParser<unknown>>;
};

export class SchemaPrintingContext {
  private readonly refPathTemplate: string;
  readonly definitionContainerKey: string | null;
  private readonly collectedDefinitions: Record<string, JSONSchema7Definition>;
  private readonly inProgressDefinitions: Record<string, boolean>;
  private readonly namedTypeSchemaOverrides: Record<string, Runtype>;

  constructor(options: SchemaPrintingContextOptions) {
    this.refPathTemplate = options.refPathTemplate;
    this.definitionContainerKey = options.definitionContainerKey;
    this.collectedDefinitions = {};
    this.inProgressDefinitions = {};
    this.namedTypeSchemaOverrides = Object.fromEntries(
      Object.entries(options.namedTypeSchemaOverrides ?? {}).map(([name, parser]) => [
        name,
        (parser as ParserFromRuntype)._runtype,
      ]),
    );
  }

  get refTemplate(): string {
    return this.refPathTemplate;
  }

  getRef(name: string): string {
    return this.refPathTemplate.replace("{name}", name);
  }

  hasDefinition(name: string): boolean {
    return name in this.collectedDefinitions;
  }

  isDefinitionInProgress(name: string): boolean {
    return this.inProgressDefinitions[name] === true;
  }

  getNamedTypeSchemaOverride(name: string): Runtype | undefined {
    return this.namedTypeSchemaOverrides[name];
  }

  markDefinitionInProgress(name: string): void {
    this.inProgressDefinitions[name] = true;
  }

  storeDefinition(name: string, schema: JSONSchema7Definition): void {
    this.collectedDefinitions[name] = schema;
    delete this.inProgressDefinitions[name];
  }

  exportDefinitions():
    | Record<string, JSONSchema7Definition>
    | Record<string, Record<string, JSONSchema7Definition>> {
    const definitions = { ...this.collectedDefinitions };
    if (this.definitionContainerKey == null) {
      return definitions;
    }
    return {
      [this.definitionContainerKey]: definitions,
    };
  }
}

type SchemaContext = {
  path: string[];
  seen: Record<string, boolean>;
  mode: SchemaPrintingMode;
  printingContext?: SchemaPrintingContext;
};

type ValidateContext = {
  disallowExtraProperties: boolean;
  // The input an intersection is checking. Its members leave the keys of this input they do not know to the
  // intersection: another member may know them.
  intersectionInput?: unknown;
};

type ParseContext = ValidateContext & {
  objectKeyOrder: "input" | "sorted";
};

type ReportContext = ValidateContext & {
  path: string[];
};

// Should an intersection check the extra properties of this input against the keys of all its members?
function intersectionChecksExtraProperties(ctx: ValidateContext, input: unknown): boolean {
  return (
    ctx.disallowExtraProperties &&
    typeof input === "object" &&
    input !== null &&
    ctx.intersectionInput !== input
  );
}

// Run the members of an intersection on its input.
function withIntersectionInput<T>(ctx: ValidateContext, input: unknown, f: () => T): T {
  const old = ctx.intersectionInput;
  ctx.intersectionInput = input;
  const result = f();
  ctx.intersectionInput = old;
  return result;
}

export interface Runtype {
  describe(ctx: DescribeContext): TypeDescription;
  describeChildren(): Runtype[];
  schema(ctx: SchemaContext): JSONSchema7;
  validate(ctx: ValidateContext, input: unknown): boolean;
  parseAfterValidation(ctx: ParseContext, input: any): unknown;
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[];
}

export type RuntypeMetadata = {
  description?: string;
};

function annotateSchema<T extends JSONSchema7>(metadata: RuntypeMetadata | undefined, schema: T): T {
  if (metadata?.description == null) {
    return schema;
  }
  return {
    ...schema,
    description: metadata.description,
  };
}

function jsdocDescription(description: string): string {
  const sanitized = description.replace(/\*\//g, "* /");
  const lines = sanitized.split("\n");
  if (lines.length === 1) {
    return `/** ${lines[0]} */`;
  }
  return ["/**", ...lines.map((line) => ` * ${line}`), " */"].join("\n");
}

function typeDescription(typeExpr: string, docText?: string): TypeDescription {
  if (docText == null) {
    return { typeExpr };
  }
  return { typeExpr, docText };
}

abstract class BaseRuntype implements Runtype {
  protected metadata: RuntypeMetadata | undefined;

  constructor(metadata: RuntypeMetadata | undefined) {
    this.metadata = metadata;
  }

  describe(ctx: DescribeContext): TypeDescription {
    return typeDescription(this.describeTypeExpr(ctx), this.metadata?.description);
  }

  describeChildren(): Runtype[] {
    return [];
  }

  protected abstract describeTypeExpr(ctx: DescribeContext): string;

  abstract schema(ctx: SchemaContext): JSONSchema7;
  abstract validate(ctx: ValidateContext, input: unknown): boolean;
  abstract parseAfterValidation(ctx: ParseContext, input: any): unknown;
  abstract reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[];
}

function describeTypeExpr(ctx: DescribeContext, runtype: Runtype): string {
  return runtype.describe(ctx).typeExpr;
}

function renderTypeDescription(description: TypeDescription): string {
  return description.docText == null
    ? description.typeExpr
    : `${jsdocDescription(description.docText)}\n${description.typeExpr}`;
}

function renderTypeAlias(name: string, description: TypeDescription): string {
  const declaration = `type ${name} = ${description.typeExpr};`;
  return description.docText == null
    ? declaration
    : `${jsdocDescription(description.docText)}\n${declaration}`;
}

// Quote a property name if it is not a valid identifier or a plain number.
function describePropertyKey(key: string): string {
  if (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) || /^(0|[1-9][0-9]*)$/.test(key)) {
    return key;
  }
  return JSON.stringify(key);
}

function describeObjectMember(
  ctx: DescribeContext,
  key: string,
  value: Runtype,
): { docText?: string; member: string } {
  const optionalMark = value instanceof OptionalFieldRuntype ? "?" : "";
  const description = value.describe(ctx);

  return {
    docText: description.docText,
    member: `${key}${optionalMark}: ${description.typeExpr}`,
  };
}

function describeIndexObjectMember(
  ctx: DescribeContext,
  key: Runtype,
  value: Runtype,
): { docText?: string; member: string } {
  return describeObjectMember(ctx, `[K in ${describeTypeExpr(ctx, key)}]`, value);
}

function renderObjectMember(member: { docText?: string; member: string }): string {
  const renderedMember = `${member.member};`;
  return member.docText == null ? renderedMember : `${jsdocDescription(member.docText)}\n${renderedMember}`;
}

function collectDescribeRefs(runtype: Runtype, ctx: DescribeContext): void {
  if (runtype instanceof RefRuntype) {
    runtype.collectDescribeRefs(ctx);
    return;
  }

  for (const child of runtype.describeChildren()) {
    collectDescribeRefs(child, ctx);
  }
}

type TypeOfSupported = "string" | "number" | "boolean";
export class TypeofRuntype extends BaseRuntype {
  private typeName: TypeOfSupported;

  constructor(metadata: RuntypeMetadata | undefined, typeName: TypeOfSupported) {
    super(metadata);
    this.typeName = typeName;
  }

  protected describeTypeExpr(_ctx: DescribeContext): string {
    return this.typeName;
  }
  schema(_ctx: SchemaContext): JSONSchema7 {
    return annotateSchema(this.metadata, { type: this.typeName });
  }
  validate(_ctx: ValidateContext, input: unknown): boolean {
    return typeof input === this.typeName;
  }
  parseAfterValidation(_ctx: ParseContext, input: unknown): unknown {
    return input;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(ctx, "expected " + this.typeName, input);
  }
}

// The key of a number index signature, such as Record<number, T>.
// Object keys are always strings, so the key must be a numeric string.
const NUMBER_KEY_PATTERN = "^-?(0|[1-9][0-9]*)(\\.[0-9]+)?([eE][+-]?[0-9]+)?$";
const NUMBER_KEY_REGEX = new RegExp(NUMBER_KEY_PATTERN);
export class NumberKeyRuntype extends BaseRuntype {
  protected describeTypeExpr(_ctx: DescribeContext): string {
    return "number";
  }
  schema(_ctx: SchemaContext): JSONSchema7 {
    return annotateSchema(this.metadata, { type: "string", pattern: NUMBER_KEY_PATTERN });
  }
  validate(_ctx: ValidateContext, input: unknown): boolean {
    return typeof input === "string" && NUMBER_KEY_REGEX.test(input);
  }
  parseAfterValidation(_ctx: ParseContext, input: unknown): unknown {
    return input;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(ctx, "expected number key", input);
  }
}

export class AnyRuntype extends BaseRuntype {
  constructor(metadata: RuntypeMetadata | undefined) {
    super(metadata);
  }

  protected describeTypeExpr(_ctx: DescribeContext): string {
    return "any";
  }
  schema(_ctx: SchemaContext): JSONSchema7 {
    return annotateSchema(this.metadata, {});
  }
  validate(_ctx: ValidateContext, _input: unknown): boolean {
    return true;
  }
  parseAfterValidation(_ctx: ParseContext, input: unknown): unknown {
    return input;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(ctx, "expected any", input);
  }
}

export class NullishRuntype extends BaseRuntype {
  description: string;
  constructor(metadata: RuntypeMetadata | undefined, description: "undefined" | "null" | "void") {
    super(metadata);
    this.description = description;
  }

  protected describeTypeExpr(_ctx: DescribeContext): string {
    return this.description;
  }
  schema(_ctx: SchemaContext): JSONSchema7 {
    return annotateSchema(this.metadata, { type: "null" });
  }
  validate(_ctx: ValidateContext, input: unknown): boolean {
    return input == null;
  }
  parseAfterValidation(_ctx: ParseContext, input: unknown): unknown {
    return input;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(ctx, "expected nullish value", input);
  }
}

export class NeverRuntype extends BaseRuntype {
  constructor(metadata: RuntypeMetadata | undefined) {
    super(metadata);
  }

  protected describeTypeExpr(_ctx: DescribeContext): string {
    return "never";
  }
  schema(_ctx: SchemaContext): JSONSchema7 {
    return annotateSchema(this.metadata, { anyOf: [] });
  }
  validate(_ctx: ValidateContext, _input: unknown): boolean {
    return false;
  }
  parseAfterValidation(_ctx: ParseContext, _input: unknown): unknown {
    throw new Error("unreachable");
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(ctx, "expected never", input);
  }
}

type Const = string | number | boolean | null;

export class ConstRuntype extends BaseRuntype {
  private value: Const;
  constructor(metadata: RuntypeMetadata | undefined, value: Const) {
    super(metadata);
    this.value = value ?? null;
  }
  protected describeTypeExpr(_ctx: DescribeContext): string {
    return JSON.stringify(this.value);
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    if (ctx.mode == "contextual") {
      const tp = typeof this.value;
      if (tp === "string" || tp === "number" || tp === "boolean") {
        // OpenAPI mode prefers a type + enum for constant values
        return annotateSchema(this.metadata, {
          type: tp,
          enum: [this.value],
        });
      }
    }

    return annotateSchema(this.metadata, { const: this.value });
  }
  validate(_ctx: ValidateContext, input: unknown): boolean {
    if (this.value == null) {
      return input == this.value;
    }
    return input === this.value;
  }
  parseAfterValidation(_ctx: ParseContext, input: unknown): unknown {
    return input;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(ctx, `expected ${JSON.stringify(this.value)}`, input);
  }
}

export class RegexRuntype extends BaseRuntype {
  private regex: RegExp;
  private description: string;

  constructor(metadata: RuntypeMetadata | undefined, regex: RegExp, description: string) {
    super(metadata);
    this.regex = regex;
    this.description = description;
  }

  protected describeTypeExpr(_ctx: DescribeContext): string {
    return this.description;
  }
  schema(_ctx: SchemaContext): JSONSchema7 {
    return annotateSchema(this.metadata, { type: "string", pattern: this.regex.source });
  }
  validate(_ctx: ValidateContext, input: unknown): boolean {
    if (typeof input === "string") {
      return this.regex.test(input);
    }
    return false;
  }
  parseAfterValidation(_ctx: ParseContext, input: unknown): unknown {
    return input;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(ctx, `expected string matching ${this.description}`, input);
  }
}

export class DateRuntype extends BaseRuntype {
  constructor(metadata: RuntypeMetadata | undefined) {
    super(metadata);
  }

  protected describeTypeExpr(_ctx: DescribeContext): string {
    return "Date";
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    throw new Error(buildSchemaErrorMessage(ctx, "Cannot generate JSON Schema for Date"));
  }
  validate(_ctx: ValidateContext, input: unknown): boolean {
    return input instanceof Date;
  }
  parseAfterValidation(_ctx: ParseContext, input: unknown): unknown {
    return input;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(ctx, `expected Date`, input);
  }
}

export class BigIntRuntype extends BaseRuntype {
  constructor(metadata: RuntypeMetadata | undefined) {
    super(metadata);
  }

  protected describeTypeExpr(_ctx: DescribeContext): string {
    return "BigInt";
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    throw new Error(buildSchemaErrorMessage(ctx, "Cannot generate JSON Schema for BigInt"));
  }
  validate(_ctx: ValidateContext, input: unknown): boolean {
    return typeof input === "bigint";
  }
  parseAfterValidation(_ctx: ParseContext, input: unknown): unknown {
    return input;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(ctx, `expected BigInt`, input);
  }
}

export class TypedArrayRuntype extends BaseRuntype {
  private ctorName: string;

  constructor(metadata: RuntypeMetadata | undefined, ctorName: string) {
    super(metadata);
    this.ctorName = ctorName;
  }
  private getCtor(): (new (...args: any[]) => ArrayBufferView) | undefined {
    return (globalThis as any)[this.ctorName];
  }
  protected describeTypeExpr(_ctx: DescribeContext): string {
    return this.ctorName;
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    throw new Error(buildSchemaErrorMessage(ctx, `Cannot generate JSON Schema for ${this.ctorName}`));
  }
  validate(_ctx: ValidateContext, input: unknown): boolean {
    const ctor = this.getCtor();
    if (ctor == null) return false;
    return input instanceof ctor;
  }
  parseAfterValidation(_ctx: ParseContext, input: unknown): unknown {
    return input;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(ctx, `expected ${this.ctorName}`, input);
  }
}

export class StringWithFormatRuntype extends BaseRuntype {
  private formats: string[];
  private stringFormatters: Record<string, RegisteredStringFormat>;

  constructor(
    metadata: RuntypeMetadata | undefined,
    formats: string[],
    stringFormatters: Record<string, RegisteredStringFormat>,
  ) {
    super(metadata);
    this.formats = formats;
    this.stringFormatters = stringFormatters;
  }
  protected describeTypeExpr(_ctx: DescribeContext): string {
    return describeFormats("String", this.formats);
  }
  getStringFormatters(): Record<string, RegisteredStringFormat> {
    return this.stringFormatters;
  }
  schema(_ctx: SchemaContext): JSONSchema7 {
    const finalFormat = this.formats[this.formats.length - 1];
    return annotateSchema(this.metadata, {
      type: "string",
      format: this.getStringFormatters()[finalFormat]?.jsonSchemaFormat ?? this.formats.join(" and "),
    });
  }
  validate(_ctx: ValidateContext, input: unknown): boolean {
    if (typeof input !== "string") {
      return false;
    }

    for (const f of this.formats) {
      const formatter = this.getStringFormatters()[f];
      const validator = formatter?.validator;

      if (validator == null) {
        return false;
      }

      if (!validator(input)) {
        return false;
      }
    }

    return true;
  }
  parseAfterValidation(_ctx: ParseContext, input: unknown): unknown {
    return input;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(
      ctx,
      typeof input === "string"
        ? (resolveFormatErrorMessage(this.getStringFormatters(), this.formats, input) ??
            `expected string with format "${this.formats.join(" and ")}"`)
        : `expected string with format "${this.formats.join(" and ")}"`,
      input,
    );
  }
}

export class NumberWithFormatRuntype extends BaseRuntype {
  private formats: string[];
  private numberFormatters: Record<string, RegisteredNumberFormat>;
  constructor(
    metadata: RuntypeMetadata | undefined,
    formats: string[],
    numberFormatters: Record<string, RegisteredNumberFormat>,
  ) {
    super(metadata);
    this.formats = formats;
    this.numberFormatters = numberFormatters;
  }
  protected describeTypeExpr(_ctx: DescribeContext): string {
    return describeFormats("Number", this.formats);
  }
  getNumberFormatters(): Record<string, RegisteredNumberFormat> {
    return this.numberFormatters;
  }
  schema(_ctx: SchemaContext): JSONSchema7 {
    const finalFormat = this.formats[this.formats.length - 1];
    return annotateSchema(this.metadata, {
      type: "number",
      format: this.getNumberFormatters()[finalFormat]?.jsonSchemaFormat ?? this.formats.join(" and "),
    });
  }
  validate(_ctx: ValidateContext, input: unknown): boolean {
    if (typeof input !== "number") {
      return false;
    }

    for (const f of this.formats) {
      const formatter = this.getNumberFormatters()[f];
      const validator = formatter?.validator;

      if (validator == null) {
        return false;
      }

      if (!validator(input)) {
        return false;
      }
    }

    return true;
  }
  parseAfterValidation(_ctx: ParseContext, input: unknown): unknown {
    return input;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(
      ctx,
      typeof input === "number"
        ? (resolveFormatErrorMessage(this.getNumberFormatters(), this.formats, input) ??
            `expected number with format "${this.formats.join(" and ")}"`)
        : `expected number with format "${this.formats.join(" and ")}"`,
      input,
    );
  }
}

export class AnyOfConstsRuntype extends BaseRuntype {
  private values: Const[];
  constructor(metadata: RuntypeMetadata | undefined, values: Const[]) {
    super(metadata);
    this.values = values;
  }
  protected describeTypeExpr(_ctx: DescribeContext): string {
    const parts = this.values.map((it) => JSON.stringify(it));
    const inner = parts.join(" | ");
    return `(${inner})`;
  }
  schema(_ctx: SchemaContext): JSONSchema7 {
    const isSingleTypeof =
      this.values.length > 0 && this.values.every((v) => typeof v === typeof this.values[0]);
    if (isSingleTypeof) {
      const tp = typeof this.values[0];
      if (tp == "string" || tp === "number" || tp === "boolean") {
        return annotateSchema(this.metadata, {
          type: tp,
          enum: this.values,
        });
      }
    }

    return annotateSchema(this.metadata, {
      enum: this.values,
    });
  }
  validate(_ctx: ValidateContext, input: unknown): boolean {
    if (input == null) {
      if (this.values.includes(null)) {
        return true;
      }
    }
    return this.values.includes(input as any);
  }
  parseAfterValidation(_ctx: ParseContext, input: unknown): unknown {
    return input;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return buildError(ctx, `expected one of ${limitedCommaJoinJson(this.values)}`, input);
  }
}

export class TupleRuntype extends BaseRuntype {
  private prefix: Runtype[];
  private rest: Runtype | null;
  constructor(metadata: RuntypeMetadata | undefined, prefix: Runtype[], rest: Runtype | null) {
    super(metadata);
    this.prefix = prefix;
    this.rest = rest;
  }
  protected describeTypeExpr(ctx: DescribeContext): string {
    const prefix = this.prefix.map((it) => describeTypeExpr(ctx, it)).join(", ");
    const rest = this.rest != null ? `...Array<${describeTypeExpr(ctx, this.rest)}>` : null;

    const inner = [prefix, rest].filter((it) => it != null && it.length > 0).join(", ");
    return `[${inner}]`;
  }
  override describeChildren(): Runtype[] {
    return [...this.prefix, ...(this.rest == null ? [] : [this.rest])];
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    pushPath(ctx, "[]");
    const prefixItems = this.prefix.map((it) => it.schema(ctx));
    const items = this.rest != null ? this.rest.schema(ctx) : false;
    popPath(ctx);
    return annotateSchema(this.metadata, {
      type: "array",
      prefixItems,
      items,
    } as any);
  }
  validate(ctx: ValidateContext, input: unknown): boolean {
    if (Array.isArray(input)) {
      let idx = 0;
      for (const prefixItem of this.prefix) {
        if (!prefixItem.validate(ctx, input[idx])) {
          return false;
        }
        idx++;
      }
      if (this.rest != null) {
        for (let i = idx; i < input.length; i++) {
          if (!this.rest.validate(ctx, input[i])) {
            return false;
          }
        }
      } else {
        if (input.length > idx) {
          return false;
        }
      }
      return true;
    }
    return false;
  }
  parseAfterValidation(ctx: ParseContext, input: any): unknown {
    let idx = 0;
    let acc = [];
    for (const prefixItem of this.prefix) {
      acc.push(prefixItem.parseAfterValidation(ctx, input[idx]));
      idx++;
    }
    if (this.rest != null) {
      for (let i = idx; i < input.length; i++) {
        acc.push(this.rest.parseAfterValidation(ctx, input[i]));
      }
    }
    return acc;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    if (!Array.isArray(input)) {
      return buildError(ctx, "expected tuple", input);
    }

    let idx = 0;

    let acc: DecodeError[] = [];

    for (const prefixItem of this.prefix) {
      reportAtPath(ctx, acc, `[${idx}]`, prefixItem, input[idx]);
      idx++;
    }

    if (this.rest != null) {
      for (let i = idx; i < input.length; i++) {
        reportAtPath(ctx, acc, `[${i}]`, this.rest, input[i]);
      }
    } else if (input.length > idx) {
      acc.push(...buildError(ctx, `expected tuple with ${idx} items, got ${input.length}`, input));
    }

    return acc;
  }
}

export class AllOfRuntype extends BaseRuntype {
  private schemas: Runtype[];
  constructor(metadata: RuntypeMetadata | undefined, schemas: Runtype[]) {
    super(metadata);
    this.schemas = schemas;
  }
  protected describeTypeExpr(ctx: DescribeContext): string {
    return `(${this.schemas.map((it) => describeTypeExpr(ctx, it)).join(" & ")})`;
  }
  override describeChildren(): Runtype[] {
    return this.schemas;
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    const schemas = this.schemas.map((it) => it.schema(ctx));
    const merged = tryMergeAllOfObjectSchemas(schemas);
    if (merged != null) {
      return annotateSchema(this.metadata, merged);
    }

    return annotateSchema(this.metadata, {
      allOf: schemas,
    });
  }
  validate(ctx: ValidateContext, input: unknown): boolean {
    const checksExtraProperties = intersectionChecksExtraProperties(ctx, input);
    const ok = withIntersectionInput(ctx, input, () => this.validateMembers(ctx, input));
    return ok && !(checksExtraProperties && this.extraKeys(input as object).length > 0);
  }
  private validateMembers(ctx: ValidateContext, input: unknown): boolean {
    for (const it of this.schemas) {
      const isObj = typeof input === "object";
      if (!isObj) {
        return false;
      }
      if (!it.validate(ctx, input)) {
        return false;
      }
    }
    return true;
  }
  // Keys of a valid input that no member of the intersection knows about.
  private extraKeys(input: object): string[] {
    const known = this.parseMembers(
      { disallowExtraProperties: true, objectKeyOrder: "input", intersectionInput: input },
      input,
    );
    return Object.keys(input).filter((k) => !hasOwn.call(known, k));
  }
  parseAfterValidation(ctx: ParseContext, input: any): unknown {
    return withIntersectionInput(ctx, input, () => this.parseMembers(ctx, input));
  }
  private parseMembers(ctx: ParseContext, input: any): object {
    let acc = {};
    for (const it of this.schemas) {
      const parsed = it.parseAfterValidation(ctx, input);
      if (typeof parsed !== "object") {
        throw new Error("INTERNAL ERROR: AllOfParser: Expected object");
      }
      acc = { ...acc, ...parsed };
    }
    if (ctx.objectKeyOrder === "sorted") {
      // Each member sorts only its own keys. Sort the keys of all members together.
      const sorted: Record<string, unknown> = {};
      for (const k of Object.keys(acc).sort()) {
        setOwnProperty(sorted, k, (acc as Record<string, unknown>)[k]);
      }
      return sorted;
    }
    return acc;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    const checksExtraProperties = intersectionChecksExtraProperties(ctx, input);
    const errors = withIntersectionInput(ctx, input, () => this.reportMembers(ctx, input));
    if (errors.length > 0 || !checksExtraProperties) {
      return errors;
    }
    const acc: DecodeError[] = [];
    const allowed = allowedKeys(this);
    for (const k of this.extraKeys(input as object)) {
      acc.push(...extraPropertyError(ctx, k, allowed, (input as any)[k]));
    }
    return acc;
  }
  private reportMembers(ctx: ReportContext, input: unknown): DecodeError[] {
    const acc = [];
    for (const v of this.schemas) {
      const errors = v.reportDecodeError(ctx, input);
      acc.push(...errors);
    }
    return acc;
  }
}

// The fixed list of keys an object type allows, or null if the keys are not a fixed list.
function allowedKeys(runtype: Runtype): string[] | null {
  if (runtype instanceof RefRuntype) {
    return allowedKeys(runtype.getNamedRuntypes()[runtype.refName]);
  }
  if (runtype instanceof ObjectRuntype) {
    return runtype.allowedKeys();
  }
  if (runtype instanceof AllOfRuntype) {
    const keys = new Set<string>();
    for (const member of runtype.describeChildren()) {
      const memberKeys = allowedKeys(member);
      if (memberKeys == null) {
        return null;
      }
      memberKeys.forEach((k) => keys.add(k));
    }
    return [...keys];
  }
  return null;
}

const MERGEABLE_OBJECT_SCHEMA_KEYS = new Set(["type", "properties", "required", "additionalProperties"]);

function tryMergeAllOfObjectSchemas(schemas: JSONSchema7[]): JSONSchema7 | null {
  const properties: Record<string, JSONSchema7Definition> = {};
  const required = new Set<string>();

  for (const schema of schemas) {
    if (!isMergeableClosedObjectSchema(schema)) {
      return null;
    }

    for (const key of schema.required ?? []) {
      required.add(key);
    }

    for (const [key, value] of Object.entries(schema.properties ?? {})) {
      const existing = properties[key];
      if (existing != null && !jsonSchemaDefinitionEquals(existing, value)) {
        return null;
      }
      properties[key] = value;
    }
  }

  return {
    type: "object",
    ...(Object.keys(properties).length > 0 ? { properties } : {}),
    ...(required.size > 0 ? { required: [...required] } : {}),
    additionalProperties: false,
  };
}

function isMergeableClosedObjectSchema(schema: JSONSchema7): boolean {
  if (schema.type !== "object" || schema.additionalProperties !== false) {
    return false;
  }

  for (const key of Object.keys(schema)) {
    if (!MERGEABLE_OBJECT_SCHEMA_KEYS.has(key)) {
      return false;
    }
  }

  if (schema.properties != null && typeof schema.properties !== "object") {
    return false;
  }

  return schema.required == null || schema.required.every((it) => typeof it === "string");
}

function jsonSchemaDefinitionEquals(a: JSONSchema7Definition, b: JSONSchema7Definition): boolean {
  return stableJsonSchemaDefinitionString(a) === stableJsonSchemaDefinitionString(b);
}

function stableJsonSchemaDefinitionString(value: JSONSchema7Definition): string {
  if (value == null || typeof value !== "object") {
    return JSON.stringify(value);
  }

  if (Array.isArray(value)) {
    return `[${value.map(stableJsonSchemaDefinitionString).join(",")}]`;
  }

  const entries = Object.entries(value).sort(([a], [b]) => a.localeCompare(b));
  return `{${entries
    .map(
      ([key, inner]) =>
        `${JSON.stringify(key)}:${stableJsonSchemaDefinitionString(inner as JSONSchema7Definition)}`,
    )
    .join(",")}}`;
}

export class AnyOfRuntype extends BaseRuntype {
  private schemas: Runtype[];
  constructor(metadata: RuntypeMetadata | undefined, schemas: Runtype[]) {
    super(metadata);
    this.schemas = schemas;
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    return annotateSchema(this.metadata, {
      anyOf: this.schemas.map((it) => it.schema(ctx)),
    });
  }
  validate(ctx: ValidateContext, input: unknown): boolean {
    for (const it of this.schemas) {
      if (it.validate(ctx, input)) {
        return true;
      }
    }
    return false;
  }
  parseAfterValidation(ctx: ParseContext, input: any): unknown {
    const items = [];
    for (const it of this.schemas) {
      if (it.validate(ctx, input)) {
        items.push(it.parseAfterValidation(ctx, input));
      }
    }
    if (items.length === 1) {
      return items[0];
    }
    return deepmerge(...items);
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    const branchErrors: DecodeError[][] = [];
    const oldPaths = ctx.path;
    ctx.path = [];
    for (const v of this.schemas) {
      branchErrors.push(v.reportDecodeError(ctx, input));
    }
    ctx.path = oldPaths;

    // Filter to closest-matching branches by max error depth
    const depths = branchErrors.map((errors) => maxErrorDepth(errors));
    const bestDepth = Math.max(...depths);
    const filtered =
      bestDepth > 0 ? branchErrors.filter((_, i) => depths[i] === bestDepth).flat() : branchErrors.flat();

    return buildUnionError(ctx, filtered, input);
  }
  protected describeTypeExpr(ctx: DescribeContext): string {
    return `(${this.schemas.map((it) => describeTypeExpr(ctx, it)).join(" | ")})`;
  }
  override describeChildren(): Runtype[] {
    return this.schemas;
  }
}

export class ArrayRuntype extends BaseRuntype {
  private itemParser: Runtype;
  constructor(metadata: RuntypeMetadata | undefined, itemParser: Runtype) {
    super(metadata);
    this.itemParser = itemParser;
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    pushPath(ctx, "[]");
    const items = this.itemParser.schema(ctx);
    popPath(ctx);
    return annotateSchema(this.metadata, {
      type: "array",
      items,
    });
  }
  validate(ctx: ValidateContext, input: unknown): boolean {
    if (Array.isArray(input)) {
      for (let i = 0; i < input.length; i++) {
        const v = input[i];
        const ok = this.itemParser.validate(ctx, v);
        if (!ok) {
          return false;
        }
      }
      return true;
    }
    return false;
  }
  parseAfterValidation(ctx: ParseContext, input: any): unknown {
    return (input as any[]).map((v) => this.itemParser.parseAfterValidation(ctx, v));
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    if (!Array.isArray(input)) {
      return buildError(ctx, "expected array", input);
    }

    let acc: DecodeError[] = [];
    for (let i = 0; i < input.length; i++) {
      reportAtPath(ctx, acc, `[${i}]`, this.itemParser, input[i]);
    }

    return acc;
  }
  protected describeTypeExpr(ctx: DescribeContext): string {
    return `Array<${describeTypeExpr(ctx, this.itemParser)}>`;
  }
  override describeChildren(): Runtype[] {
    return [this.itemParser];
  }
}

export class MapRuntype extends BaseRuntype {
  private keyParser: Runtype;
  private valueParser: Runtype;
  constructor(metadata: RuntypeMetadata | undefined, keyParser: Runtype, valueParser: Runtype) {
    super(metadata);
    this.keyParser = keyParser;
    this.valueParser = valueParser;
  }
  protected describeTypeExpr(ctx: DescribeContext): string {
    return `Map<${describeTypeExpr(ctx, this.keyParser)}, ${describeTypeExpr(ctx, this.valueParser)}>`;
  }
  override describeChildren(): Runtype[] {
    return [this.keyParser, this.valueParser];
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    throw new Error(buildSchemaErrorMessage(ctx, "Cannot generate JSON Schema for Map"));
  }
  validate(ctx: ValidateContext, input: unknown): boolean {
    if (input instanceof Map) {
      for (const [k, v] of input) {
        if (!this.keyParser.validate(ctx, k) || !this.valueParser.validate(ctx, v)) {
          return false;
        }
      }
      return true;
    }
    return false;
  }
  parseAfterValidation(ctx: ParseContext, input: any): unknown {
    const res = new Map();
    for (const [k, v] of input as Map<any, any>) {
      res.set(this.keyParser.parseAfterValidation(ctx, k), this.valueParser.parseAfterValidation(ctx, v));
    }
    return res;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    if (!(input instanceof Map)) {
      return buildError(ctx, "expected Map", input);
    }
    const acc: DecodeError[] = [];
    for (const [k, v] of input) {
      reportAtPath(ctx, acc, `key(${stringifyWithBigInt(k)})`, this.keyParser, k);
      reportAtPath(ctx, acc, `value(${stringifyWithBigInt(k)})`, this.valueParser, v);
    }
    return acc;
  }
}

export class SetRuntype extends BaseRuntype {
  private itemParser: Runtype;
  constructor(metadata: RuntypeMetadata | undefined, itemParser: Runtype) {
    super(metadata);
    this.itemParser = itemParser;
  }
  protected describeTypeExpr(ctx: DescribeContext): string {
    return `Set<${describeTypeExpr(ctx, this.itemParser)}>`;
  }
  override describeChildren(): Runtype[] {
    return [this.itemParser];
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    throw new Error(buildSchemaErrorMessage(ctx, "Cannot generate JSON Schema for Set"));
  }
  validate(ctx: ValidateContext, input: unknown): boolean {
    if (input instanceof Set) {
      for (const v of input) {
        if (!this.itemParser.validate(ctx, v)) {
          return false;
        }
      }
      return true;
    }
    return false;
  }
  parseAfterValidation(ctx: ParseContext, input: any): unknown {
    const res = new Set();
    for (const v of input as Set<any>) {
      res.add(this.itemParser.parseAfterValidation(ctx, v));
    }
    return res;
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    if (!(input instanceof Set)) {
      return buildError(ctx, "expected Set", input);
    }
    const acc: DecodeError[] = [];
    for (const v of input) {
      reportAtPath(ctx, acc, `item(${stringifyWithBigInt(v)})`, this.itemParser, v);
    }
    return acc;
  }
}

// Make a 32-bit number from a string. The same string always gives the same number.
function stringToNumber(value: string): number {
  let result = 0;
  for (let i = 0; i < value.length; i++) {
    result = (result * 31 + value.charCodeAt(i)) | 0;
  }
  return result;
}

export class AnyOfDiscriminatedRuntype extends BaseRuntype {
  private schemas: Runtype[];
  private discriminator: string;
  private mapping: Record<string, Runtype>;
  private schemaMapping: Record<string, Runtype>;
  constructor(
    metadata: RuntypeMetadata | undefined,
    schemas: Runtype[],
    discriminator: string,
    mapping: Record<string, Runtype>,
    schemaMapping: Record<string, Runtype>,
  ) {
    super(metadata);
    this.schemas = schemas;
    this.discriminator = discriminator;
    this.mapping = mapping;
    this.schemaMapping = schemaMapping;
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    if (ctx.mode === "contextual" && ctx.printingContext != null) {
      const variantRefs = this.getSchemaVariantRefs(ctx);

      return annotateSchema(this.metadata, {
        type: "object",
        discriminator: {
          propertyName: this.discriminator,
          mapping: Object.fromEntries(variantRefs.map(({ key, ref }) => [key, ref])),
        },
        oneOf: variantRefs.map(({ ref }) => ({ $ref: ref })),
      });
    }

    return annotateSchema(this.metadata, {
      type: "object",
      discriminator: {
        propertyName: this.discriminator,
      },
      anyOf: this.schemas.map((it) => it.schema(ctx)),
    });
  }
  private getSchemaVariantRefs(ctx: SchemaContext): Array<{ key: string; ref: string }> {
    // The flat schema of the union gives the number in the names of its variants.
    // Two unions with the same schema get the same names.
    const flatSchema = this.schema({ path: ctx.path, seen: {}, mode: "flat" });
    const unionHash = stringToNumber(JSON.stringify(flatSchema));
    return Object.entries(this.schemaMapping).map(([key, schema]) => ({
      key,
      ref: this.ensureSchemaVariantRef(schema, key, unionHash, ctx),
    }));
  }

  private getPrintingContext(ctx: SchemaContext): SchemaPrintingContext {
    const printingContext = ctx.printingContext;
    if (printingContext == null) {
      throw new Error("INTERNAL ERROR: Missing SchemaPrintingContext");
    }
    return printingContext;
  }

  private getRefTarget(runtype: Runtype): { name: string; target: Runtype } | null {
    if (!(runtype instanceof RefRuntype)) {
      return null;
    }

    const name = runtype.refName;
    return {
      name,
      target: runtype.getNamedRuntypes()[name],
    };
  }

  private static sanitizeComponentNamePart(value: string): string {
    const cleaned = value.replace(/[^a-zA-Z0-9]+/g, " ").trim();
    if (cleaned.length === 0) {
      return "Variant";
    }
    return cleaned
      .split(/\s+/)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join("");
  }

  private static getSyntheticRefName(discriminator: string, key: string, unionHash: number): string {
    const discriminatorPart = AnyOfDiscriminatedRuntype.sanitizeComponentNamePart(discriminator);
    const keyPart = AnyOfDiscriminatedRuntype.sanitizeComponentNamePart(key);
    return `Discriminated${discriminatorPart}${keyPart}${Math.abs(unionHash)}`;
  }

  private ensureContextualDefinition(name: string, target: Runtype, ctx: SchemaContext): void {
    const printingContext = this.getPrintingContext(ctx);
    if (printingContext.hasDefinition(name) || printingContext.isDefinitionInProgress(name)) {
      return;
    }
    printingContext.markDefinitionInProgress(name);
    const body = target.schema(ctx);
    printingContext.storeDefinition(name, body);
  }

  private ensureSchemaVariantRef(
    runtype: Runtype,
    key: string,
    unionHash: number,
    ctx: SchemaContext,
  ): string {
    const printingContext = this.getPrintingContext(ctx);
    const refTarget = this.getRefTarget(runtype);
    if (refTarget != null) {
      this.ensureContextualDefinition(refTarget.name, refTarget.target, ctx);
      return printingContext.getRef(refTarget.name);
    }

    const syntheticRefName = AnyOfDiscriminatedRuntype.getSyntheticRefName(
      this.discriminator,
      key,
      unionHash,
    );
    this.ensureContextualDefinition(syntheticRefName, runtype, ctx);
    return printingContext.getRef(syntheticRefName);
  }
  private getVariant(d: unknown): Runtype | undefined {
    const key = String(d);
    return Object.prototype.hasOwnProperty.call(this.mapping, key) ? this.mapping[key] : undefined;
  }
  validate(ctx: ValidateContext, input: unknown): boolean {
    if (typeof input !== "object" || input == null) {
      return false;
    }
    const d = (input as any)[this.discriminator];
    if (d == null) {
      return false;
    }
    const v = this.getVariant(d);
    if (v == null) {
      return false;
    }

    return v.validate(ctx, input);
  }
  parseAfterValidation(ctx: ParseContext, input: any): unknown {
    const parser = this.getVariant(input[this.discriminator]);
    if (parser == null) {
      throw new Error(
        "INTERNAL ERROR: Missing parser for discriminator " + JSON.stringify(input[this.discriminator]),
      );
    }
    return {
      ...(parser.parseAfterValidation(ctx, input) as object),
      [this.discriminator]: input[this.discriminator],
    };
  }
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    if (input == null || typeof input !== "object") {
      return buildError(ctx, "expected object", input);
    }

    const d = (input as any)[this.discriminator];
    if (d == null) {
      return buildError(ctx, "expected discriminator key " + JSON.stringify(this.discriminator), input);
    }
    const v = this.getVariant(d);
    if (v == null) {
      pushPath(ctx, this.discriminator);
      const errs = buildError(
        ctx,
        "expected one of " +
          Object.keys(this.mapping)
            .map((it) => JSON.stringify(it))
            .join(", "),
        d,
      );
      popPath(ctx);
      return errs;
    }
    return v.reportDecodeError(ctx, input);
  }
  protected describeTypeExpr(ctx: DescribeContext): string {
    return `(${this.schemas.map((it) => describeTypeExpr(ctx, it)).join(" | ")})`;
  }
  override describeChildren(): Runtype[] {
    return this.schemas;
  }
}

export class OptionalFieldRuntype implements Runtype {
  readonly t: Runtype;

  constructor(t: Runtype) {
    this.t = t;
  }

  schema(ctx: SchemaContext): JSONSchema7 {
    const inner = this.t.schema(ctx);
    return {
      anyOf: [inner, { type: "null" }],
    };
  }
  validate(ctx: ValidateContext, input: unknown): boolean {
    if (input == null) {
      return true;
    }
    return this.t.validate(ctx, input);
  }
  parseAfterValidation(ctx: ParseContext, input: any): unknown {
    if (input == null) {
      return input;
    }
    return this.t.parseAfterValidation(ctx, input);
  }
  // validate() returns true for null/undefined, so reportDecodeError is only
  // called when input is non-null. Reporting "expected nullish value" here
  // would be noise — only the inner type's errors are relevant.
  reportDecodeError(ctx: ReportContext, input: unknown): DecodeError[] {
    return this.t.reportDecodeError(ctx, input);
  }
  describe(ctx: DescribeContext): TypeDescription {
    return this.t.describe(ctx);
  }
  describeChildren(): Runtype[] {
    return [this.t];
  }
}

const hasOwn = Object.prototype.hasOwnProperty;

// Assigning to "__proto__" sets the prototype instead of creating a property.
function setOwnProperty(target: Record<string, unknown>, key: string, value: unknown): void {
  if (key === "__proto__") {
    Object.defineProperty(target, key, { value, enumerable: true, writable: true, configurable: true });
    return;
  }
  target[key] = value;
}

export class ObjectRuntype extends BaseRuntype {
  private properties: Record<string, Runtype>;
  private indexedPropertiesParser: Array<{
    key: Runtype;
    value: Runtype;
  }>;
  constructor(
    metadata: RuntypeMetadata | undefined,
    properties: Record<string, Runtype>,
    indexedPropertiesParser: Array<{
      key: Runtype;
      value: Runtype;
    }>,
  ) {
    super(metadata);
    this.properties = properties;
    this.indexedPropertiesParser = indexedPropertiesParser;
  }
  protected describeTypeExpr(ctx: DescribeContext): string {
    const sortedKeys = Object.keys(this.properties).sort();
    const props = sortedKeys.map((k) => {
      const it = this.properties[k];
      return describeObjectMember(ctx, describePropertyKey(k), it);
    });

    const indexProps = this.indexedPropertiesParser.map(({ key, value }) =>
      describeIndexObjectMember(ctx, key, value),
    );

    const members = [...props, ...indexProps];
    const hasMemberDescriptions = members.some((it) => it.docText != null);
    if (hasMemberDescriptions) {
      if (members.length === 0) {
        return "{}";
      }
      const content = members.map(renderObjectMember).join("\n");
      return `{\n${content}\n}`;
    }

    const content = members.map((it) => it.member).join(", ");
    return `{ ${content} }`;
  }
  override describeChildren(): Runtype[] {
    return [
      ...Object.values(this.properties),
      ...this.indexedPropertiesParser.flatMap(({ key, value }) => [key, value]),
    ];
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    const properties: Record<string, JSONSchema7Definition> = {};
    const optionalized = new Set<string>();
    for (const k in this.properties) {
      pushPath(ctx, k);
      const item = this.properties[k];
      const raw = item.schema(ctx);
      const rewrite = removeNullUnionBranch(raw);
      if (rewrite != null) {
        properties[k] = rewrite;
        optionalized.add(k);
      } else {
        properties[k] = raw;
      }
      popPath(ctx);
    }

    const required = Object.keys(this.properties).filter((k) => !optionalized.has(k));
    const base: JSONSchema7 = {
      type: "object",
      properties,
      ...(required.length > 0 ? { required } : {}),
    };

    const indexSchemas = this.indexedPropertiesParser.map(({ key, value }): JSONSchema7 => {
      pushPath(ctx, "[key]");
      const keySchema = key.schema(ctx);
      popPath(ctx);
      pushPath(ctx, "[value]");
      const valueSchema = value.schema(ctx);
      popPath(ctx);

      return {
        type: "object",
        additionalProperties: valueSchema,
        propertyNames: keySchema,
      };
    });

    if (indexSchemas.length === 0) {
      return annotateSchema(this.metadata, { ...base, additionalProperties: false });
    }

    // special case for Record<string, T> with no named properties
    if (Object.keys(properties).length === 0 && indexSchemas.length === 1) {
      const valueRuntype = this.indexedPropertiesParser[0].value;

      // Record<string, never> -> empty closed object (keys don't matter)
      if (valueRuntype instanceof NeverRuntype) {
        return annotateSchema(this.metadata, { type: "object", additionalProperties: false });
      }

      // Record<string, unknown> -> simplify additionalProperties to true
      if (valueRuntype instanceof AnyRuntype) {
        return annotateSchema(this.metadata, { ...indexSchemas[0], additionalProperties: true });
      }

      return annotateSchema(this.metadata, indexSchemas[0]);
    }

    return annotateSchema(this.metadata, {
      allOf: [base, ...indexSchemas],
    });
  }
  validate(ctx: ValidateContext, input: any): boolean {
    if (typeof input === "object" && !Array.isArray(input) && input !== null) {
      const configKeys = Object.keys(this.properties);
      for (const k of configKeys) {
        const validator = this.properties[k];
        if (!validator.validate(ctx, input[k])) {
          return false;
        }
      }

      if (this.indexedPropertiesParser.length > 0) {
        const inputKeys = Object.keys(input);
        const extraKeys = inputKeys.filter((k) => !hasOwn.call(this.properties, k));
        for (const k of extraKeys) {
          let isValid = false;
          for (const p of this.indexedPropertiesParser) {
            if (!p.key.validate(ctx, k)) {
              continue;
            }
            const v = input[k];
            if (!p.value.validate(ctx, v)) {
              continue;
            }
            isValid = true;
            break;
          }
          if (!isValid && !this.leavesKeyToIntersection(ctx, input, k)) {
            return false;
          }
        }
      } else {
        if (ctx.disallowExtraProperties && ctx.intersectionInput !== input) {
          const inputKeys = Object.keys(input);
          const extraKeys = inputKeys.filter((k) => !hasOwn.call(this.properties, k));

          if (extraKeys.length > 0) {
            return false;
          }
        }
      }

      return true;
    }
    return false;
  }
  parseAfterValidation(ctx: ParseContext, input: any): unknown {
    let acc: any = {};

    const inputKeys = Object.keys(input);

    if (ctx.objectKeyOrder === "input") {
      for (const k of inputKeys) {
        if (hasOwn.call(this.properties, k)) {
          setOwnProperty(acc, k, this.properties[k].parseAfterValidation(ctx, input[k]));
          continue;
        }

        for (const p of this.indexedPropertiesParser) {
          const v = input[k];
          const isValid = p.key.validate(ctx, k) && p.value.validate(ctx, v);
          if (isValid) {
            const itemParsed = p.value.parseAfterValidation(ctx, v);
            const keyParsed = p.key.parseAfterValidation(ctx, k);
            setOwnProperty(acc, keyParsed as string, itemParsed);
          }
        }
      }
    } else {
      const configKeys = Object.keys(this.properties).sort();

      for (const k of configKeys) {
        if (!hasOwn.call(input, k)) {
          continue;
        }
        const v = input[k];
        const itemParsed = this.properties[k].parseAfterValidation(ctx, v);
        setOwnProperty(acc, k, itemParsed);
      }

      if (this.indexedPropertiesParser.length > 0) {
        const extraKeys = inputKeys.filter((k) => !hasOwn.call(this.properties, k)).sort();
        for (const k of extraKeys) {
          const v = input[k];
          for (const p of this.indexedPropertiesParser) {
            const isValid = p.key.validate(ctx, k) && p.value.validate(ctx, v);
            if (isValid) {
              const itemParsed = p.value.parseAfterValidation(ctx, v);
              const keyParsed = p.key.parseAfterValidation(ctx, k);
              setOwnProperty(acc, keyParsed as string, itemParsed);
            }
          }
        }
      }
    }

    return acc;
  }
  reportDecodeError(ctx: ReportContext, input: any): DecodeError[] {
    if (typeof input !== "object" || Array.isArray(input) || input === null) {
      return buildError(ctx, "expected object", input);
    }

    let acc: DecodeError[] = [];

    const configKeys = Object.keys(this.properties);

    for (const k of configKeys) {
      reportAtPath(ctx, acc, k, this.properties[k], input[k]);
    }

    if (this.indexedPropertiesParser.length > 0) {
      const inputKeys = Object.keys(input);
      const extraKeys = inputKeys.filter((k) => !hasOwn.call(this.properties, k));
      for (const k of extraKeys) {
        if (this.leavesKeyToIntersection(ctx, input, k)) {
          continue;
        }
        for (const p of this.indexedPropertiesParser) {
          const keyOk = p.key.validate(ctx, k);
          const valueOk = p.value.validate(ctx, input[k]);
          const ok = keyOk && valueOk;
          if (!ok) {
            pushPath(ctx, k);
            if (!keyOk) {
              const keyReported = p.key.reportDecodeError(ctx, k);
              acc.push(...keyReported);
            }
            if (!valueOk) {
              const valueReported = p.value.reportDecodeError(ctx, input[k]);
              acc.push(...valueReported);
            }
            popPath(ctx);
          }
        }
      }
    } else {
      if (ctx.disallowExtraProperties && ctx.intersectionInput !== input) {
        const inputKeys = Object.keys(input);
        const extraKeys = inputKeys.filter((k) => !hasOwn.call(this.properties, k));
        if (extraKeys.length > 0) {
          return extraKeys.flatMap((k) => extraPropertyError(ctx, k, configKeys, input[k]));
        }
      }
    }

    return acc;
  }
  allowedKeys(): string[] | null {
    return this.indexedPropertiesParser.length > 0 ? null : Object.keys(this.properties);
  }
  // In an intersection, an index signature only constrains the keys it matches: another member may know the rest.
  private leavesKeyToIntersection(ctx: ValidateContext, input: object, k: string): boolean {
    return (
      ctx.intersectionInput === input && !this.indexedPropertiesParser.some((p) => p.key.validate(ctx, k))
    );
  }
}
export class RefRuntype extends BaseRuntype {
  refName: string;
  private namedRuntypes: Record<string, Runtype>;
  constructor(
    metadata: RuntypeMetadata | undefined,
    refName: string,
    namedRuntypes: Record<string, Runtype>,
  ) {
    super(metadata);
    this.refName = refName;
    this.namedRuntypes = namedRuntypes;
  }
  getNamedRuntypes(): Record<string, Runtype> {
    return this.namedRuntypes;
  }
  protected describeTypeExpr(_ctx: DescribeContext): string {
    return this.refName;
  }
  collectDescribeRefs(ctx: DescribeContext): void {
    const name = this.refName;
    ctx.refCounts[name] = (ctx.refCounts[name] || 0) + 1;
    if (ctx.activeRefs.has(name)) {
      return;
    }
    if (ctx.visitedRefs.has(name)) {
      return;
    }

    ctx.visitedRefs.add(name);
    ctx.activeRefs.add(name);
    collectDescribeRefs(this.getNamedRuntypes()[name], ctx);
    ctx.activeRefs.delete(name);
  }
  override describe(ctx: DescribeContext): TypeDescription {
    const name = this.refName;
    const to = this.getNamedRuntypes()[this.refName];
    const refDescription = () => typeDescription(name, this.metadata?.description);
    if (ctx.refCounts[name] > 1) {
      if (ctx.activeRefs.has(name)) {
        return refDescription();
      }
      if (ctx.definitions[name] == null) {
        ctx.activeRefs.add(name);
        ctx.definitions[name] = to.describe(ctx);
        ctx.activeRefs.delete(name);
      }
      return refDescription();
    }
    const target = to.describe(ctx);
    return this.metadata?.description == null
      ? target
      : typeDescription(target.typeExpr, this.metadata.description);
  }
  schema(ctx: SchemaContext): JSONSchema7 {
    const name = this.refName;
    const to = this.getNamedRuntypes()[this.refName];
    if (ctx.mode === "contextual") {
      const printingContext = ctx.printingContext;
      if (printingContext == null) {
        throw new Error("INTERNAL ERROR: Missing SchemaPrintingContext");
      }
      if (!printingContext.hasDefinition(name) && !printingContext.isDefinitionInProgress(name)) {
        printingContext.markDefinitionInProgress(name);
        const schemaTarget = printingContext.getNamedTypeSchemaOverride(name) ?? to;
        const body = schemaTarget.schema(ctx);
        printingContext.storeDefinition(name, body);
      }
      return annotateSchema(this.metadata, { $ref: printingContext.getRef(name) });
    }
    if (ctx.seen[name]) {
      return annotateSchema(this.metadata, {});
    }
    ctx.seen[name] = true;
    var tmp = to.schema(ctx);
    delete ctx.seen[name];
    return annotateSchema(this.metadata, tmp);
  }
  validate(ctx: ValidateContext, input: any): boolean {
    const to = this.getNamedRuntypes()[this.refName];
    return to.validate(ctx, input);
  }
  parseAfterValidation(ctx: ParseContext, input: any): any {
    const to = this.getNamedRuntypes()[this.refName];
    return to.parseAfterValidation(ctx, input);
  }
  reportDecodeError(ctx: ReportContext, input: any): DecodeError[] {
    const to = this.getNamedRuntypes()[this.refName];
    return to.reportDecodeError(ctx, input);
  }
}

const namedRuntypes: Record<string, Runtype> = {};

const createNamedTypeImpl = (name: string, runtype: Runtype) => {
  if (name in namedRuntypes) {
    throw new Error(`Named type ${name} already exists`);
  }
  namedRuntypes[name] = runtype;
  return buildParserFromRuntype(new RefRuntype(undefined, name, namedRuntypes), name, false);
};
export const createNamedType = <T>(name: string, p: BeffParser<T>): BeffParser<T> => {
  return createNamedTypeImpl(name, (p as ParserFromRuntype)._runtype);
};
export const overrideNamedType = (name: string, runtype: BeffParser<any>): void => {
  if (!(name in namedRuntypes)) {
    throw new Error(`Named type ${name} does not exist`);
  }
  namedRuntypes[name] = (runtype as ParserFromRuntype)._runtype;
};

class ParserFromRuntype implements BeffParser<any> {
  _runtype: Runtype;
  name: string;
  private hideTypeNameInDescribe: boolean;
  constructor(runtype: Runtype, name: string, hideTypeNameInDescribe: boolean) {
    this._runtype = runtype;
    this.name = name;
    this.hideTypeNameInDescribe = hideTypeNameInDescribe;
  }
  parse(input: any, options?: ParseOptions): any {
    const safe = this.safeParse(input, options);
    if (safe.success) {
      return safe.data;
    }
    const explained = printErrors(safe.errors, []);
    throw new Error(`Failed to parse ${this.name} - ${explained}`);
  }
  safeParse(
    input: any,
    options?: ParseOptions,
  ): { success: false; errors: DecodeError[] } | { success: true; data: any } {
    const disallowExtraProperties = options?.disallowExtraProperties ?? false;
    const objectKeyOrder = options?.objectKeyOrder ?? "input";
    const ok = this.validate(input, options);
    if (ok) {
      let ctx = { disallowExtraProperties, objectKeyOrder };
      const parsed = this._runtype.parseAfterValidation(ctx, input);
      return { success: true, data: parsed };
    }
    let ctx = { path: [], disallowExtraProperties };
    return {
      success: false,
      errors: this._runtype.reportDecodeError(ctx, input).slice(0, 10),
    };
  }
  validate(input: any, options?: ParseOptions): input is any {
    const disallowExtraProperties = options?.disallowExtraProperties ?? false;
    const ctx = { disallowExtraProperties };
    const ok = this._runtype.validate(ctx, input);
    if (typeof ok !== "boolean") {
      throw new Error("INTERNAL ERROR: Expected boolean");
    }
    return ok;
  }
  schema(): JSONSchema7 {
    const ctx = {
      path: [],
      seen: {},
      mode: "flat" as const,
    };
    return this._runtype.schema(ctx);
  }
  schemaWithContext(schemaPrintingContext: SchemaPrintingContext): JSONSchema7 {
    const ctx = {
      path: [],
      seen: {},
      mode: "contextual" as const,
      printingContext: schemaPrintingContext,
    };
    return this._runtype.schema(ctx);
  }
  describe(): string {
    const ctx: DescribeContext = {
      activeRefs: new Set(),
      definitions: {},
      refCounts: {},
      visitedRefs: new Set(),
    };
    collectDescribeRefs(this._runtype, ctx);
    const out = this._runtype.describe(ctx);
    let sortedDepsKeys = Object.keys(ctx.definitions).sort();
    const depsPart = sortedDepsKeys
      .map((key): [string, TypeDescription] => [key, ctx.definitions[key]])
      .map(([key, description]) => renderTypeAlias(key, description))
      .join("\n\n");

    if (this.hideTypeNameInDescribe) {
      return [depsPart, renderTypeDescription(out)].filter((it) => it != null && it.length > 0).join("\n\n");
    }
    const outPart = renderTypeAlias(`Codec${this.name}`, out);
    return [depsPart, outPart].filter((it) => it != null && it.length > 0).join("\n\n");
  }
}

export const buildParserFromRuntype = (
  runtype: Runtype,
  name: string,
  hideTypeNameInDescribe: boolean,
): BeffParser<any> => new ParserFromRuntype(runtype, name, hideTypeNameInDescribe);

// The generated parser.js calls this with its own runtypes, format tables and required format names.
export const buildParsers = (
  generated: {
    parsers: Record<string, Runtype>;
    stringFormatters: Record<string, RegisteredStringFormat>;
    numberFormatters: Record<string, RegisteredNumberFormat>;
    requiredStringFormats: string[];
    requiredNumberFormats: string[];
  },
  args?: {
    stringFormats?: Record<string, UserProvidedStringFormat>;
    numberFormats?: Record<string, UserProvidedNumberFormat>;
  },
): Record<string, BeffParser<any>> => {
  const stringFormats = args?.stringFormats ?? {};
  for (const k of generated.requiredStringFormats) {
    if (stringFormats[k] == null) {
      throw new Error(`Missing custom format ${k}`);
    }
  }
  Object.keys(stringFormats).forEach((k) => {
    const v = stringFormats[k];
    registerStringFormatter(generated.stringFormatters, k, v);
  });
  const numberFormats = args?.numberFormats ?? {};
  for (const k of generated.requiredNumberFormats) {
    if (numberFormats[k] == null) {
      throw new Error(`Missing custom format ${k}`);
    }
  }
  Object.keys(numberFormats).forEach((k) => {
    const v = numberFormats[k];
    registerNumberFormatter(generated.numberFormatters, k, v);
  });
  let acc: Record<string, BeffParser<any>> = {};
  for (const k of Object.keys(generated.parsers)) {
    const it = buildParserFromRuntype(generated.parsers[k], k, false);
    acc[k] = it;
  }
  return acc;
};
