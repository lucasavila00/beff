# @beff/client

## 1.0.1

### Patch Changes

- 09ae5dc: With `disallowExtraProperties`, the extra property error now lists the allowed keys and names the nearest one when it is close, for example `extra property. Did you mean "scale"? Allowed: "scale"`.
- 99a52fb: With `objectKeyOrder: "sorted"`, `parse` sorts all keys of an intersection together. Before, each member of the intersection sorted only its own keys.
- Updated dependencies
  - @beff/cli@1.0.1

## 1.0.0

### Major Changes

- c59f47b: `hash()` and `hash256()` are removed from parsers. In OpenAPI and JSON Schema output, the number at the end of the names of inline discriminated union variants changes.
- 637f463: `zod()` is removed from parsers. `@beff/client` does not have a peer dependency on `zod` now.

### Patch Changes

- 36a5fd4: Bundlers can now remove the parts of `@beff/client` that your code does not use.
- 255787c: `disallowExtraProperties` no longer rejects valid values of intersection types.
- 255787c: An index signature in an intersection now checks only the keys that it matches.
- d763302: Validation is faster for objects that have an index signature, and with `disallowExtraProperties`.
- e2fd05f: Two parser files that use a custom format with the same name now each use their own format function.
- 127edf7: Generated parser files are smaller.
- Updated dependencies [4997bba]
- Updated dependencies [3eae117]
- Updated dependencies [e2fd05f]
- Updated dependencies [497f925]
- Updated dependencies [726fac4]
- Updated dependencies [c59f47b]
- Updated dependencies [127edf7]
- Updated dependencies [26f60b5]
  - @beff/cli@1.0.0

## 0.0.154

### Patch Changes

- 8affb35: Fix `parse`, `safeParse` and `printErrors` throwing `TypeError: Do not know how to serialize a BigInt` when the input has a `bigint` value. Errors now show the value as `10n`.
- 016ee7f: Fix `describe()` printing property names such as `my-key` without quotes. Names that are not identifiers or plain numbers are now quoted, so the output is valid TypeScript.
- 50da924: Fix discriminated unions throwing a `TypeError` when the discriminator value is an `Object.prototype` member name, such as `"toString"` or `"constructor"`. The validator now rejects these values with the usual error.
- 949d1aa: Fix the return type of `b.Null()`. It is now `BeffParser<null>` instead of `BeffParser<undefined>`.
- c8f9a26: Fix `Record<number, T>` and number index signatures rejecting all keys. Object keys are strings, so the compiler now emits a `NumberKeyRuntype` key that accepts numeric strings such as `"1"`. The JSON Schema `propertyNames` for a number key is now a string with a numeric pattern.
- 0c81cf5: Fix `parse` changing the prototype of the result when an object input has an own `"__proto__"` key, for example from `JSON.parse`. The key is now kept as an own property.
- 20e8f53: Fix `objectKeyOrder: "sorted"` removing index signature keys such as `constructor` and `toString`.
- 6e718de: Fix the JSON Schema `pattern` of template literal types. It is now the regular expression that the validator uses, not the TypeScript text of the type.
- c4f5953: Fix a tuple with too many items failing with an empty error list. The error is now `expected tuple with 2 items, got 3`.
- b182e9d: Fix `parse` of a union type changing `Map` and `Set` values to `{}` and removing keys such as `constructor` and `prototype`.
- Updated dependencies [4c5dea3]
- Updated dependencies [5974ebc]
- Updated dependencies [4695b6c]
- Updated dependencies [c8f9a26]
- Updated dependencies [9c37a89]
- Updated dependencies [1d34662]
  - @beff/cli@0.0.154

## 0.0.153

### Patch Changes

- Updated dependencies [f74a348]
  - @beff/cli@0.0.153

## 0.0.152

### Patch Changes

- improve json schema format string
- Updated dependencies
  - @beff/cli@0.0.152

## 0.0.151

### Patch Changes

- improve describe 2
- Updated dependencies
  - @beff/cli@0.0.151

## 0.0.150

### Patch Changes

- improve .describe
- Updated dependencies
  - @beff/cli@0.0.150

## 0.0.149

### Patch Changes

- improve performance
- Updated dependencies
  - @beff/cli@0.0.149

## 0.0.148

### Patch Changes

- json schema comments
- Updated dependencies
  - @beff/cli@0.0.148

## 0.0.147

### Patch Changes

- merge object intersection when printing json schema
- Updated dependencies
  - @beff/cli@0.0.147

## 0.0.146

### Patch Changes

- fix import \* bug
- Updated dependencies
  - @beff/cli@0.0.146

## 0.0.145

### Patch Changes

- recognize Record<Record<... syntax
- Updated dependencies
  - @beff/cli@0.0.145

## 0.0.144

### Patch Changes

- preserve obj order
- Updated dependencies
  - @beff/cli@0.0.144

## 0.0.143

### Patch Changes

- hash 256
- Updated dependencies
  - @beff/cli@0.0.143

## 0.0.142

### Patch Changes

- fix module resolver crash
- Updated dependencies
  - @beff/cli@0.0.142

## 0.0.141

### Patch Changes

- improve json null serialization
- Updated dependencies
  - @beff/cli@0.0.141

## 0.0.140

### Patch Changes

- fix esm compat
- Updated dependencies
  - @beff/cli@0.0.140

## 0.0.139

### Patch Changes

- Improve internal representation for indexed records
- Updated dependencies
  - @beff/cli@0.0.139

## 0.0.138

### Patch Changes

- Fix Partial<Record<K, V>> with template literal keys
- Updated dependencies
  - @beff/cli@0.0.138

## 0.0.137

### Patch Changes

- more improvements to union errros
- Updated dependencies
  - @beff/cli@0.0.137

## 0.0.136

### Patch Changes

- improve union errors
- Updated dependencies
  - @beff/cli@0.0.136

## 0.0.135

### Patch Changes

- improve printing empty closed record as json type
- Updated dependencies
  - @beff/cli@0.0.135

## 0.0.134

### Patch Changes

- add namedTypeSchemaOverrides
- Updated dependencies
  - @beff/cli@0.0.134

## 0.0.133

### Patch Changes

- improve API for custom formats error messages
- Updated dependencies
  - @beff/cli@0.0.133

## 0.0.132

### Patch Changes

- add custom error message to custom formats
- Updated dependencies
  - @beff/cli@0.0.132

## 0.0.131

### Patch Changes

- improve json schema printing of object fields
- Updated dependencies
  - @beff/cli@0.0.131

## 0.0.130

### Patch Changes

- improve openapi mode
- Updated dependencies
  - @beff/cli@0.0.130

## 0.0.129

### Patch Changes

- printing schema for openapi
- Updated dependencies
  - @beff/cli@0.0.129

## 0.0.128

### Patch Changes

- stable writes
- Updated dependencies
  - @beff/cli@0.0.128

## 0.0.127

### Patch Changes

- fix keyof bug
- Updated dependencies
  - @beff/cli@0.0.127

## 0.0.126

### Patch Changes

- map and set
- Updated dependencies
  - @beff/cli@0.0.126

## 0.0.125

### Patch Changes

- Support K in String record construction
- Updated dependencies
  - @beff/cli@0.0.125

## 0.0.124

### Patch Changes

- parse tsx files
- Updated dependencies
  - @beff/cli@0.0.124

## 0.0.123

### Patch Changes

- Upgrade typescript module resolution
- Updated dependencies
  - @beff/cli@0.0.123

## 0.0.122

### Patch Changes

- typed arrays, indexed props
- Updated dependencies
  - @beff/cli@0.0.122

## 0.0.121

### Patch Changes

- add b.Date
- Updated dependencies
  - @beff/cli@0.0.121

## 0.0.120

### Patch Changes

- fix esm build
- Updated dependencies
  - @beff/cli@0.0.120

## 0.0.119

### Patch Changes

- add untyped api
- Updated dependencies
  - @beff/cli@0.0.119

## 0.0.118

### Patch Changes

- named types programatically
- Updated dependencies
  - @beff/cli@0.0.118

## 0.0.117

### Patch Changes

- improve func types
- Updated dependencies
  - @beff/cli@0.0.117

## 0.0.116

### Patch Changes

- fix hash bug
- Updated dependencies
  - @beff/cli@0.0.116

## 0.0.115

### Patch Changes

- bundle code with lib
- Updated dependencies
  - @beff/cli@0.0.115

## 0.0.114

### Patch Changes

- fix bugs
- Updated dependencies
  - @beff/cli@0.0.114

## 0.0.113

### Patch Changes

- upgrade deps
- Updated dependencies
  - @beff/cli@0.0.113

## 0.0.112

### Patch Changes

- fix v2 bugs
- Updated dependencies
  - @beff/cli@0.0.112

## 0.0.111

### Patch Changes

- new frontend
- Updated dependencies
  - @beff/cli@0.0.111

## 0.0.110

### Patch Changes

- improve semtypes of objects
- Updated dependencies
  - @beff/cli@0.0.110

## 0.0.109

### Patch Changes

- fix union paren
- Updated dependencies
  - @beff/cli@0.0.109

## 0.0.108

### Patch Changes

- describe precisel
- Updated dependencies
  - @beff/cli@0.0.108

## 0.0.107

### Patch Changes

- improve extends format types
- Updated dependencies
  - @beff/cli@0.0.107

## 0.0.106

### Patch Changes

- fix schema gen bug
- Updated dependencies
  - @beff/cli@0.0.106

## 0.0.105

### Patch Changes

- fix bugs
- Updated dependencies
  - @beff/cli@0.0.105

## 0.0.104

### Patch Changes

- fix semtypes
- Updated dependencies
  - @beff/cli@0.0.104

## 0.0.103

### Patch Changes

- optimize
- Updated dependencies
  - @beff/cli@0.0.103

## 0.0.102

### Patch Changes

- smart hoist codegen
- Updated dependencies
  - @beff/cli@0.0.102

## 0.0.101

### Patch Changes

- codegen v2
- Updated dependencies
  - @beff/cli@0.0.101

## 0.0.100

### Patch Changes

- generate fewer code for describe
- Updated dependencies
  - @beff/cli@0.0.100

## 0.0.99

### Patch Changes

- minimize refs in describe
- Updated dependencies
  - @beff/cli@0.0.99

## 0.0.98

### Patch Changes

- fix describe bug
- Updated dependencies
  - @beff/cli@0.0.98

## 0.0.97

### Patch Changes

- fix describe bug
- Updated dependencies
  - @beff/cli@0.0.97

## 0.0.96

### Patch Changes

- add .describe
- Updated dependencies
  - @beff/cli@0.0.96

## 0.0.95

### Patch Changes

- Add b.ReadOnlyArray
- Updated dependencies
  - @beff/cli@0.0.95

## 0.0.94

### Patch Changes

- fix extract union bug
- Updated dependencies
  - @beff/cli@0.0.94

## 0.0.93

### Patch Changes

- fix record keys extraction from union
- Updated dependencies
  - @beff/cli@0.0.93

## 0.0.92

### Patch Changes

- mapped recordf
- Updated dependencies
  - @beff/cli@0.0.92

## 0.0.91

### Patch Changes

- fix number types
- Updated dependencies
  - @beff/cli@0.0.91

## 0.0.90

### Patch Changes

- string format extends
- Updated dependencies
  - @beff/cli@0.0.90

## 0.0.89

### Patch Changes

- fix ts export of json schema
- Updated dependencies
  - @beff/cli@0.0.89

## 0.0.88

### Patch Changes

- change package that exports type
- Updated dependencies
  - @beff/cli@0.0.88

## 0.0.87

### Patch Changes

- fix number format json schema
- Updated dependencies
  - @beff/cli@0.0.87

## 0.0.86

### Patch Changes

- Number format
- Updated dependencies
  - @beff/cli@0.0.86

## 0.0.85

### Patch Changes

- upgrade builder code
- Updated dependencies
  - @beff/cli@0.0.85

## 0.0.84

### Patch Changes

- change customFormat to stringFormat
- Updated dependencies
  - @beff/cli@0.0.84

## 0.0.83

### Patch Changes

- fix tuple types
- Updated dependencies
  - @beff/cli@0.0.83

## 0.0.82

### Patch Changes

- fix b bug
- Updated dependencies
  - @beff/cli@0.0.82

## 0.0.81

### Patch Changes

- fix regex schema
- Updated dependencies
  - @beff/cli@0.0.81

## 0.0.80

### Patch Changes

- json schema for all parsers
- Updated dependencies
  - @beff/cli@0.0.80

## 0.0.79

### Patch Changes

- fix parse adding extra props
- Updated dependencies
  - @beff/cli@0.0.79

## 0.0.78

### Patch Changes

- fix client bug
- Updated dependencies
  - @beff/cli@0.0.78

## 0.0.77

### Patch Changes

- fix bugs
- Updated dependencies
  - @beff/cli@0.0.77

## 0.0.76

### Patch Changes

- optimize validate
- Updated dependencies
  - @beff/cli@0.0.76

## 0.0.75

### Patch Changes

- ts
- Updated dependencies
  - @beff/cli@0.0.75

## 0.0.74

### Patch Changes

- new cgen backend
- Updated dependencies
  - @beff/cli@0.0.74

## 0.0.73

### Patch Changes

- optimizations
- Updated dependencies
  - @beff/cli@0.0.73

## 0.0.72

### Patch Changes

- optimize union
- Updated dependencies
  - @beff/cli@0.0.72

## 0.0.71

### Patch Changes

- dbg
- Updated dependencies
  - @beff/cli@0.0.71

## 0.0.70

### Patch Changes

- required reimpl
- Updated dependencies
  - @beff/cli@0.0.70

## 0.0.69

### Patch Changes

- hoist arr
- Updated dependencies
  - @beff/cli@0.0.69

## 0.0.68

### Patch Changes

- hoist obj
- Updated dependencies
  - @beff/cli@0.0.68

## 0.0.67

### Patch Changes

- hoist obj
- Updated dependencies
  - @beff/cli@0.0.67

## 0.0.66

### Patch Changes

- remove null and undefined string coercion
- Updated dependencies
  - @beff/cli@0.0.66

## 0.0.65

### Patch Changes

- bump versions
- Updated dependencies
  - @beff/cli@0.0.64

## 0.0.64

### Patch Changes

- fix omit and intersection
- Updated dependencies
  - @beff/cli@0.0.63

## 0.0.63

### Patch Changes

- fix bugs

## 0.0.62

### Patch Changes

- fix bugs never decoder
- Updated dependencies
  - @beff/cli@0.0.62

## 0.0.61

### Patch Changes

- dont bail on never
- Updated dependencies
  - @beff/cli@0.0.61

## 0.0.60

### Patch Changes

- fix bugs
- Updated dependencies
  - @beff/cli@0.0.60

## 0.0.59

### Patch Changes

- typeof enum bugs
- Updated dependencies
  - @beff/cli@0.0.59

## 0.0.58

### Patch Changes

- typeof enum
- Updated dependencies
  - @beff/cli@0.0.58

## 0.0.57

### Patch Changes

- func types
- Updated dependencies
  - @beff/cli@0.0.57

## 0.0.56

### Patch Changes

- Typeof shorthand
- Updated dependencies
  - @beff/cli@0.0.56

## 0.0.55

### Patch Changes

- Handle tpl expr as const
- Updated dependencies
  - @beff/cli@0.0.55

## 0.0.54

### Patch Changes

- Parse satisfies expr
- Updated dependencies
  - @beff/cli@0.0.54

## 0.0.53

### Patch Changes

- add name to schema
- Updated dependencies
  - @beff/cli@0.0.53

## 0.0.52

### Patch Changes

- fix b.zod
- Updated dependencies
  - @beff/cli@0.0.52

## 0.0.51

### Patch Changes

- export schema on its own
- Updated dependencies
  - @beff/cli@0.0.51

## 0.0.50

### Patch Changes

- b.void fix
- Updated dependencies
  - @beff/cli@0.0.50

## 0.0.49

### Patch Changes

- collect values fix
- Updated dependencies
  - @beff/cli@0.0.49

## 0.0.48

### Patch Changes

- enum tpl
- Updated dependencies
  - @beff/cli@0.0.48

## 0.0.47

### Patch Changes

- check github release log
- Updated dependencies
  - @beff/cli@0.0.47

## 0.0.46

### Patch Changes

- better json schema
- Updated dependencies
  - @beff/cli@0.0.46

## 0.0.45

### Patch Changes

- Flat json schema export
- Updated dependencies
  - @beff/cli@0.0.45

## 0.0.44

### Patch Changes

- fix st obj bugs
- Updated dependencies
  - @beff/cli@0.0.44

## 0.0.43

### Patch Changes

- better error reporting
- Updated dependencies
  - @beff/cli@0.0.43

## 0.0.42

### Patch Changes

- disallow extra prop
- Updated dependencies
  - @beff/cli@0.0.42

## 0.0.41

### Patch Changes

- ad-hoc b
- Updated dependencies
  - @beff/cli@0.0.41

## 0.0.40

### Patch Changes

- move types to cli
- Updated dependencies
  - @beff/cli@0.0.40

## 0.0.39

### Patch Changes

- rollback rust
- Updated dependencies
  - @beff/cli@0.0.39

## 0.0.38

### Patch Changes

- exclude and object
- Updated dependencies
  - @beff/cli@0.0.38

## 0.0.37

### Patch Changes

- exclude
- Updated dependencies
  - @beff/cli@0.0.37

## 0.0.36

### Patch Changes

- union ket bug
- Updated dependencies
  - @beff/cli@0.0.36

## 0.0.35

### Patch Changes

- record union keyed
- Updated dependencies
  - @beff/cli@0.0.35

## 0.0.34

### Patch Changes

- fix type application bug
- Updated dependencies
  - @beff/cli@0.0.34

## 0.0.33

### Patch Changes

- fix export declare bug
- Updated dependencies
  - @beff/cli@0.0.33

## 0.0.32

### Patch Changes

- fix bug
- Updated dependencies
  - @beff/cli@0.0.32

## 0.0.31

### Patch Changes

- bugfix enum import
- Updated dependencies
  - @beff/cli@0.0.31

## 0.0.30

### Patch Changes

- fix enum access
- Updated dependencies
  - @beff/cli@0.0.30

## 0.0.29

### Patch Changes

- import bug
- Updated dependencies
  - @beff/cli@0.0.29

## 0.0.28

### Patch Changes

- custom format
- Updated dependencies
  - @beff/cli@0.0.28

## 0.0.27

### Patch Changes

- namespace export bug
- Updated dependencies
  - @beff/cli@0.0.27

## 0.0.26

### Patch Changes

- array and tuple spread
- Updated dependencies
  - @beff/cli@0.0.26

## 0.0.25

### Patch Changes

- fix export value bug
- Updated dependencies
  - @beff/cli@0.0.25

## 0.0.24

### Patch Changes

- publish client
- Updated dependencies
  - @beff/cli@0.0.24

## 0.0.23

### Patch Changes

- zod
- Updated dependencies
  - @beff/cli@0.0.23

## 0.0.22

### Patch Changes

- More discriminated union optimization
- Updated dependencies
  - @beff/cli@0.0.22

## 0.0.21

### Patch Changes

- Discriminated union
- Updated dependencies
  - @beff/cli@0.0.21

## 0.0.20

### Patch Changes

- Print json schema, improve record usage
- Updated dependencies
  - @beff/cli@0.0.20

## 0.0.19

### Patch Changes

- Optimizations
- Updated dependencies
  - @beff/cli@0.0.19

## 0.0.18

### Patch Changes

- Recursive types counter
- Updated dependencies
  - @beff/cli@0.0.18

## 0.0.17

### Patch Changes

- Fix keyof intersection
- Updated dependencies
  - @beff/cli@0.0.17

## 0.0.16

### Patch Changes

- Mapped types
- Updated dependencies
  - @beff/cli@0.0.16

## 0.0.15

### Patch Changes

- Fix union bug
- Updated dependencies
  - @beff/cli@0.0.15

## 0.0.14

### Patch Changes

- Add more types
- Updated dependencies
  - @beff/cli@0.0.14

## 0.0.13

### Patch Changes

- fix record validator
- Updated dependencies
  - @beff/cli@0.0.13

## 0.0.12

### Patch Changes

- remove openapi
- Updated dependencies
  - @beff/cli@0.0.12

## 0.0.11

### Patch Changes

- 94ecc27: Handle template literal type
- Updated dependencies [94ecc27]
  - @beff/cli@0.0.11

## 0.0.10

### Patch Changes

- Add ts nocheck to out files
- Updated dependencies
  - @beff/cli@0.0.10

## 0.0.9

### Patch Changes

- Add enum support
- Updated dependencies
  - @beff/cli@0.0.9

## 0.0.8

### Patch Changes

- Support for optional parameters
- Updated dependencies
  - @beff/cli@0.0.8

## 0.0.7

### Patch Changes

- a4e5717: Simplify build
  Add redoc OpenApi renderer
  Remove requirement for handler return type annotation
  Use workspace tsconfig.json, resolve TS paths
  Add watch mode to CLI
- Updated dependencies [a4e5717]
  - @beff/cli@0.0.7

## 0.0.6

### Patch Changes

- build wasm in release mode
- Updated dependencies
  - @beff/cli@0.0.6

## 0.0.5

### Patch Changes

- Fix cli build
- Updated dependencies
  - @beff/cli@0.0.5

## 0.0.4

### Patch Changes

- Changeset test
- Updated dependencies
  - @beff/cli@0.0.4
