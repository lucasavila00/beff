# @beff/cli

## 1.0.1

### Patch Changes

- Released with @beff/client 1.0.1, so the two packages keep the same version.

## 1.0.0

### Major Changes

- 4997bba: The default configuration file name is now `beff.json`. Before, it was `bff.json`.
- 726fac4: Beff now reports a compile error for an intersection of `Date`, `Map`, `Set` or a typed array with a different type, for example `Date & { foo: string }`.
- c59f47b: `hash()` and `hash256()` are removed from parsers. In OpenAPI and JSON Schema output, the number at the end of the names of inline discriminated union variants changes.

### Patch Changes

- 3eae117: Code generation is faster for projects with many named types.
- e2fd05f: Two parser files that use a custom format with the same name now each use their own format function.
- 497f925: A property or a discriminator value with the name `__proto__` now works in generated parsers.
- 127edf7: Generated parser files are smaller.
- 26f60b5: Code generation is faster for unions of many object types.

## 0.0.154

### Patch Changes

- 4c5dea3: Fix the CLI crashing with `ENOENT` when the parent folders of `outputDir` do not exist. The CLI now creates all missing folders.
- 5974ebc: Use type parameter defaults when a generic type alias or interface is referenced with fewer type arguments than parameters.
- 4695b6c: `Record<1 | 2, T>` and mapped types over number literal keys now produce required named properties `"1"` and `"2"`, as in TypeScript, instead of an index signature that never matched.
- c8f9a26: Fix `Record<number, T>` and number index signatures rejecting all keys. Object keys are strings, so the compiler now emits a `NumberKeyRuntype` key that accepts numeric strings such as `"1"`. The JSON Schema `propertyNames` for a number key is now a string with a numeric pattern.
- 9c37a89: Fix template literal types accepting strings that match only in part. The generated regular expression now has `^` and `$` anchors, so the full string must match.
- 1d34662: Template literal `${number}` now accepts signed, leading-dot, and exponent forms such as "-1", ".5", and "1e+21", and `${string}` now accepts line breaks.

## 0.0.153

### Patch Changes

- f74a348: Fix `typeof` inference for object literals containing `undefined` or `void 0` values.

## 0.0.152

### Patch Changes

- improve json schema format string

## 0.0.151

### Patch Changes

- improve describe 2

## 0.0.150

### Patch Changes

- improve .describe

## 0.0.149

### Patch Changes

- improve performance

## 0.0.148

### Patch Changes

- json schema comments

## 0.0.147

### Patch Changes

- merge object intersection when printing json schema

## 0.0.146

### Patch Changes

- fix import \* bug

## 0.0.145

### Patch Changes

- recognize Record<Record<... syntax

## 0.0.144

### Patch Changes

- preserve obj order

## 0.0.143

### Patch Changes

- hash 256

## 0.0.142

### Patch Changes

- fix module resolver crash

## 0.0.141

### Patch Changes

- improve json null serialization

## 0.0.140

### Patch Changes

- fix esm compat

## 0.0.139

### Patch Changes

- Improve internal representation for indexed records

## 0.0.138

### Patch Changes

- Fix Partial<Record<K, V>> with template literal keys

## 0.0.137

### Patch Changes

- more improvements to union errros

## 0.0.136

### Patch Changes

- improve union errors

## 0.0.135

### Patch Changes

- improve printing empty closed record as json type

## 0.0.134

### Patch Changes

- add namedTypeSchemaOverrides

## 0.0.133

### Patch Changes

- improve API for custom formats error messages

## 0.0.132

### Patch Changes

- add custom error message to custom formats

## 0.0.131

### Patch Changes

- improve json schema printing of object fields

## 0.0.130

### Patch Changes

- improve openapi mode

## 0.0.129

### Patch Changes

- printing schema for openapi

## 0.0.128

### Patch Changes

- stable writes

## 0.0.127

### Patch Changes

- fix keyof bug

## 0.0.126

### Patch Changes

- map and set

## 0.0.125

### Patch Changes

- Support K in String record construction

## 0.0.124

### Patch Changes

- parse tsx files

## 0.0.123

### Patch Changes

- Upgrade typescript module resolution

## 0.0.122

### Patch Changes

- typed arrays, indexed props

## 0.0.121

### Patch Changes

- add b.Date

## 0.0.120

### Patch Changes

- fix esm build

## 0.0.119

### Patch Changes

- add untyped api

## 0.0.118

### Patch Changes

- named types programatically

## 0.0.117

### Patch Changes

- improve func types

## 0.0.116

### Patch Changes

- fix hash bug

## 0.0.115

### Patch Changes

- bundle code with lib

## 0.0.114

### Patch Changes

- fix bugs

## 0.0.113

### Patch Changes

- upgrade deps

## 0.0.112

### Patch Changes

- fix v2 bugs

## 0.0.111

### Patch Changes

- new frontend

## 0.0.110

### Patch Changes

- improve semtypes of objects

## 0.0.109

### Patch Changes

- fix union paren

## 0.0.108

### Patch Changes

- describe precisel

## 0.0.107

### Patch Changes

- improve extends format types

## 0.0.106

### Patch Changes

- fix schema gen bug

## 0.0.105

### Patch Changes

- fix bugs

## 0.0.104

### Patch Changes

- fix semtypes

## 0.0.103

### Patch Changes

- optimize

## 0.0.102

### Patch Changes

- smart hoist codegen

## 0.0.101

### Patch Changes

- codegen v2

## 0.0.100

### Patch Changes

- generate fewer code for describe

## 0.0.99

### Patch Changes

- minimize refs in describe

## 0.0.98

### Patch Changes

- fix describe bug

## 0.0.97

### Patch Changes

- fix describe bug

## 0.0.96

### Patch Changes

- add .describe

## 0.0.95

### Patch Changes

- Add b.ReadOnlyArray

## 0.0.94

### Patch Changes

- fix extract union bug

## 0.0.93

### Patch Changes

- fix record keys extraction from union

## 0.0.92

### Patch Changes

- mapped recordf

## 0.0.91

### Patch Changes

- fix number types

## 0.0.90

### Patch Changes

- string format extends

## 0.0.89

### Patch Changes

- fix ts export of json schema

## 0.0.88

### Patch Changes

- change package that exports type

## 0.0.87

### Patch Changes

- fix number format json schema

## 0.0.86

### Patch Changes

- Number format

## 0.0.85

### Patch Changes

- upgrade builder code

## 0.0.84

### Patch Changes

- change customFormat to stringFormat

## 0.0.83

### Patch Changes

- fix tuple types

## 0.0.82

### Patch Changes

- fix b bug

## 0.0.81

### Patch Changes

- fix regex schema

## 0.0.80

### Patch Changes

- json schema for all parsers

## 0.0.79

### Patch Changes

- fix parse adding extra props

## 0.0.78

### Patch Changes

- fix client bug

## 0.0.77

### Patch Changes

- fix bugs

## 0.0.76

### Patch Changes

- optimize validate

## 0.0.75

### Patch Changes

- ts

## 0.0.74

### Patch Changes

- new cgen backend

## 0.0.73

### Patch Changes

- optimizations

## 0.0.72

### Patch Changes

- optimize union

## 0.0.71

### Patch Changes

- dbg

## 0.0.70

### Patch Changes

- required reimpl

## 0.0.69

### Patch Changes

- hoist arr

## 0.0.68

### Patch Changes

- hoist obj

## 0.0.67

### Patch Changes

- hoist obj

## 0.0.66

### Patch Changes

- remove null and undefined string coercion

## 0.0.64

### Patch Changes

- bump versions

## 0.0.63

### Patch Changes

- fix omit and intersection

## 0.0.62

### Patch Changes

- fix bugs never decoder

## 0.0.61

### Patch Changes

- dont bail on never

## 0.0.60

### Patch Changes

- fix bugs

## 0.0.59

### Patch Changes

- typeof enum bugs

## 0.0.58

### Patch Changes

- typeof enum

## 0.0.57

### Patch Changes

- func types

## 0.0.56

### Patch Changes

- Typeof shorthand

## 0.0.55

### Patch Changes

- Handle tpl expr as const

## 0.0.54

### Patch Changes

- Parse satisfies expr

## 0.0.53

### Patch Changes

- add name to schema

## 0.0.52

### Patch Changes

- fix b.zod

## 0.0.51

### Patch Changes

- export schema on its own

## 0.0.50

### Patch Changes

- b.void fix

## 0.0.49

### Patch Changes

- collect values fix

## 0.0.48

### Patch Changes

- enum tpl

## 0.0.47

### Patch Changes

- check github release log

## 0.0.46

### Patch Changes

- better json schema

## 0.0.45

### Patch Changes

- Flat json schema export

## 0.0.44

### Patch Changes

- fix st obj bugs

## 0.0.43

### Patch Changes

- better error reporting

## 0.0.42

### Patch Changes

- disallow extra prop

## 0.0.41

### Patch Changes

- ad-hoc b

## 0.0.40

### Patch Changes

- move types to cli

## 0.0.39

### Patch Changes

- rollback rust

## 0.0.38

### Patch Changes

- exclude and object

## 0.0.37

### Patch Changes

- exclude

## 0.0.36

### Patch Changes

- union ket bug

## 0.0.35

### Patch Changes

- record union keyed

## 0.0.34

### Patch Changes

- fix type application bug

## 0.0.33

### Patch Changes

- fix export declare bug

## 0.0.32

### Patch Changes

- fix bug

## 0.0.31

### Patch Changes

- bugfix enum import

## 0.0.30

### Patch Changes

- fix enum access

## 0.0.29

### Patch Changes

- import bug

## 0.0.28

### Patch Changes

- custom format

## 0.0.27

### Patch Changes

- namespace export bug

## 0.0.26

### Patch Changes

- array and tuple spread

## 0.0.25

### Patch Changes

- fix export value bug

## 0.0.24

### Patch Changes

- publish client

## 0.0.23

### Patch Changes

- zod

## 0.0.22

### Patch Changes

- More discriminated union optimization

## 0.0.21

### Patch Changes

- Discriminated union

## 0.0.20

### Patch Changes

- Print json schema, improve record usage

## 0.0.19

### Patch Changes

- Optimizations

## 0.0.18

### Patch Changes

- Recursive types counter

## 0.0.17

### Patch Changes

- Fix keyof intersection

## 0.0.16

### Patch Changes

- Mapped types

## 0.0.15

### Patch Changes

- Fix union bug

## 0.0.14

### Patch Changes

- Add more types

## 0.0.13

### Patch Changes

- fix record validator

## 0.0.12

### Patch Changes

- remove openapi

## 0.0.11

### Patch Changes

- 94ecc27: Handle template literal type

## 0.0.10

### Patch Changes

- Add ts nocheck to out files

## 0.0.9

### Patch Changes

- Add enum support

## 0.0.8

### Patch Changes

- Support for optional parameters

## 0.0.7

### Patch Changes

- a4e5717: Simplify build
  Add redoc OpenApi renderer
  Remove requirement for handler return type annotation
  Use workspace tsconfig.json, resolve TS paths
  Add watch mode to CLI

## 0.0.6

### Patch Changes

- build wasm in release mode

## 0.0.5

### Patch Changes

- Fix cli build

## 0.0.4

### Patch Changes

- Changeset test
