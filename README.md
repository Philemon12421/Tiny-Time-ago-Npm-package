# tiny-time-ago

[![npm version](https://img.shields.io/npm/v/@philemon4u/tiny-time-ago.svg)](https://www.npmjs.com/package/@philemon4u/tiny-time-ago)
[![license](https://img.shields.io/npm/l/@philemon4u/tiny-time-ago.svg)](./LICENSE)
[![types](https://img.shields.io/npm/types/@philemon4u/tiny-time-ago.svg)](https://www.npmjs.com/package/@philemon4u/tiny-time-ago)

Turn a date into friendly text like **"5 minutes ago"** or **"in 3 days"**.

Tiny, typed, zero dependencies, and multilingual out of the box.


---

## Table of contents

- [What is this?](#what-is-this)
- [Why use it?](#why-use-it)
- [Installation](#installation)
- [Quick start](#quick-start)
- [How it works](#how-it-works)
- [API reference](#api-reference)
- [Examples](#examples)
- [Error handling](#error-handling)
- [Browser and runtime support](#browser-and-runtime-support)
- [Development](#development)
- [Publishing (for maintainers)](#publishing-for-maintainers)
- [FAQ](#faq)
- [License](#license)

---

## What is this?

Websites and apps often show *when* something happened: a comment posted, a message sent, a file edited. A raw timestamp like `2026-11-30T09:15:00Z` is hard for people to read, while **"13 minutes ago"** is instantly clear.

`@philemon4u/tiny-time-ago` does that conversion for you with a single function, `timeAgo()`. It works for the past ("2 hours ago") and the future ("in 3 days").

## Why use it?

| Feature | What it means for you |
| --- | --- |
| **Zero dependencies** | Nothing extra gets installed or bundled. |
| **Under 1 KB gzipped** | It won't slow your site down. |
| **Many languages** | English, French, Spanish, German, Japanese and 100+ more, with no translation files to maintain. |
| **TypeScript types included** | Autocomplete and error checking in your editor, with no `@types` package needed. |
| **ESM and CommonJS** | Works with `import` and `require`. |
| **Tree-shakeable** | Bundlers drop it entirely if you don't use it. |

## Installation

```bash
npm install @philemon4u/tiny-time-ago
```

Or with another package manager:

```bash
yarn add @philemon4u/tiny-time-ago
pnpm add @philemon4u/tiny-time-ago
bun add @philemon4u/tiny-time-ago
```

## Quick start

```js
import { timeAgo } from "@philemon4u/tiny-time-ago";

timeAgo(Date.now() - 5 * 60 * 1000);          // "5 minutes ago"
timeAgo(Date.now() + 3 * 24 * 60 * 60 * 1000); // "in 3 days"
timeAgo("2026-01-01T00:00:00Z");              // works with ISO date strings
timeAgo(new Date());                          // "now"
```

Using CommonJS (`require`)? That works too:

```js
const { timeAgo } = require("@philemon4u/tiny-time-ago");
```

## How it works

1. You give `timeAgo()` a date.
2. It compares that date to **now** (or to a time you provide) and measures the gap in seconds.
3. It picks the **largest unit that fits**: years, months, weeks, days, hours, minutes, or seconds.
4. It hands the number and unit to the built-in [`Intl.RelativeTimeFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/RelativeTimeFormat), which writes the sentence in the right language.

Because the wording comes from the built-in `Intl` feature of your browser or Node.js, there are no language files to load, and every locale your runtime supports works automatically.

**Rounding rule:** values are truncated, not rounded up. So 59 minutes and 59 seconds reads "59 minutes ago", never "60 minutes ago".

| Time difference | Unit used |
| --- | --- |
| Under 5 seconds | "now" (configurable) |
| Under 1 minute | seconds |
| Under 1 hour | minutes |
| Under 1 day | hours |
| Under 1 week | days |
| Under about 1 month | weeks |
| Under 1 year | months |
| 1 year or more | years |

## API reference

### `timeAgo(date, options?)`

Returns a `string` describing how far `date` is from now.

#### Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `date` | `Date \| number \| string` | The moment to describe. A number is a millisecond timestamp (like `Date.now()`). A string is parsed with `Date.parse`, so ISO format such as `"2026-11-30T10:00:00Z"` is recommended. |
| `options` | `TimeAgoOptions` | Optional settings, described below. |

#### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `locale` | `string \| string[]` | your runtime's locale | Language code like `"en"`, `"fr"`, `"es-MX"`, or a list of fallbacks. |
| `style` | `"long" \| "short" \| "narrow"` | `"long"` | How compact the output is. |
| `numeric` | `"always" \| "auto"` | `"always"` | With `"auto"`, you get words like "yesterday" and "tomorrow" where the language has them. |
| `now` | `Date \| number \| string` | `Date.now()` | The moment to compare against. Useful for tests and server-rendered pages. |
| `justNowThreshold` | `number` | `5` | Differences smaller than this many seconds read as "now". |

#### TypeScript types

The package exports these types:

```ts
import { timeAgo, type TimeAgoOptions, type DateInput } from "@philemon4u/tiny-time-ago";
```

## Examples

### Different styles

```js
const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;

timeAgo(fiveMinutesAgo, { style: "long" });   // "5 minutes ago"   (default)
timeAgo(fiveMinutesAgo, { style: "short" });  // "5 min. ago"
timeAgo(fiveMinutesAgo, { style: "narrow" }); // "5m ago"
```

### Other languages

```js
timeAgo(fiveMinutesAgo, { locale: "fr" }); // "il y a 5 minutes"
timeAgo(fiveMinutesAgo, { locale: "es" }); // "hace 5 minutos"
timeAgo(fiveMinutesAgo, { locale: "de" }); // "vor 5 Minuten"
```

### "Yesterday" and "tomorrow"

```js
const DAY = 24 * 60 * 60 * 1000;

timeAgo(Date.now() - DAY);                          // "1 day ago"
timeAgo(Date.now() - DAY, { numeric: "auto" });     // "yesterday"
timeAgo(Date.now() + DAY, { numeric: "auto" });     // "tomorrow"
```

### Fixed "now" (great for testing)

```js
const now = Date.UTC(2026, 10, 30, 12, 0, 0);
const target = Date.UTC(2026, 10, 30, 10, 0, 0);

timeAgo(target, { now }); // "2 hours ago", always the same result
```

### In a React component

```jsx
import { timeAgo } from "@philemon4u/tiny-time-ago";

function Comment({ text, createdAt }) {
  return (
    <p>
      {text} <small>{timeAgo(createdAt)}</small>
    </p>
  );
}
```

### In a plain HTML page (no build step)

```html
<script type="module">
  import { timeAgo } from "https://cdn.jsdelivr.net/npm/@philemon4u/tiny-time-ago/dist/index.js";
  document.querySelector("#posted").textContent = timeAgo("2026-11-30T08:00:00Z");
</script>
```

## Error handling

If `date` (or `options.now`) can't be turned into a valid date, `timeAgo()` throws a `TypeError`. This is deliberate: you find the bug straight away instead of showing users "NaN minutes ago".

```js
timeAgo("not a date"); // TypeError: timeAgo: invalid date: not a date
```

If your dates come from users or an unreliable API, wrap the call:

```js
function safeTimeAgo(value) {
  try {
    return timeAgo(value);
  } catch {
    return ""; // or a fallback like "unknown"
  }
}
```

## Browser and runtime support

Works anywhere that supports `Intl.RelativeTimeFormat`:

- **Node.js** 14 or newer
- **Browsers:** current Chrome, Edge, Firefox and Safari (Safari 14+)
- **Deno, Bun** and edge runtimes such as Cloudflare Workers and Vercel Edge

**Good to know**

- **Months and years are averages** (about 30.44 and 365.25 days), the usual trade-off for this kind of display.
- **Wording comes from your runtime's built-in language data,** so non-English phrasing can differ slightly between Node versions and browsers.
- **Server-side rendering:** pass the same `now` on the server and the client to avoid mismatches between the two.

## Development

```bash
git clone https://github.com/Philemon12421/Tiny-Time-ago-Npm-package.git
cd Tiny-Time-ago-Npm-package
npm install
```

| Command | What it does |
| --- | --- |
| `npm run build` | Builds ESM, CommonJS and type files into `dist/` |
| `npm test` | Runs the test suite (vitest) |
| `npm run typecheck` | Checks types without building |

**Project layout**

```
src/index.ts          the whole library
test/index.test.ts    tests
tsup.config.ts        build settings
package.json          package metadata and scripts
```

> **Note:** keep TypeScript on version 6 for now. TypeScript 7 removed the compiler API that `tsup` needs to generate type files.

## Publishing (for maintainers)

1. Create an account at [npmjs.com](https://www.npmjs.com) and enable two-factor authentication.
2. Run `npm login`.
3. Bump the version: `npm version patch` (bug fix), `minor` (new feature) or `major` (breaking change).
4. Run `npm publish`. The `prepublishOnly` script runs the typecheck, tests and build first, so a broken package can't be published.

## FAQ

**Does it update live, like "just now" turning into "1 minute ago"?**
No. It formats a date once when you call it. To keep text fresh, call it again on a timer (for example, every 30 seconds with `setInterval`).

**Why does it throw instead of returning an empty string?**
So mistakes are visible while you develop. See [Error handling](#error-handling) for a one-line way to catch it.

**Can I use it with other date libraries like dayjs or date-fns?**
Yes. Pass any value they can turn into a `Date`, such as `dayjs().toDate()`.

**Why is it so small?**
It doesn't ship any translations. It uses the language data already built into your browser or Node.js.

## Contributing

Issues and pull requests are welcome at [github.com/Philemon12421/Tiny-Time-ago-Npm-package](https://github.com/Philemon12421/Tiny-Time-ago-Npm-package/issues). Please run `npm test` and `npm run typecheck` before opening a pull request.

## License

[MIT](./LICENSE) © Philemon12421
