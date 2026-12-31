# Cookie Cutter

A Chrome and Safari extension that rejects non-essential cookies, handles confirmation steps, and removes promotional popups without clicking their controls. It uses generic matching, skips ambiguous choices, and shows page and all-time dismissal counts. Safari supports Mac, iPhone and iPad using the same TypeScript engine and signed rule updates.

## Chrome

Requires Chrome 114+ and Node.js 24+.

```sh
npm ci
npm run build
```

Open `chrome://extensions`, enable **Developer mode**, then **Load unpacked** and select `dist/`. After changes, rebuild and reload the extension and target page. `npm run dev` rebuilds automatically.

## Safari on Mac, iPhone and iPad

Requires macOS 27+, iOS/iPadOS 27+ and Xcode 27.2+. Older Safari versions are not targeted.

```sh
npm ci
npm run build:safari
open "safari/Cookie Cutter/Cookie Cutter.xcodeproj"
```

Select **Cookie Cutter (iOS)** for an iPhone/iPad or **Cookie Cutter (macOS)** for a Mac. Set your team under **Signing & Capabilities** for both the app and its extension, choose the destination and run. The project references `dist-safari/` directly; rebuild with `npm run build:safari` before building in Xcode after JavaScript changes, or use `npm run dev:safari` while developing.

On iPhone/iPad, open the installed Cookie Cutter app once, then **Settings → Apps → Safari → Extensions → Cookie Cutter**. Turn on **Allow Extension** and allow access to the websites you want it to handle. On Mac, launch the app and choose **Open Safari Settings…**, enable Cookie Cutter and configure its website access. Local unsigned Mac builds also require **Allow Unsigned Extensions** in Safari's developer settings.

The Safari page menu opens the same statistics and reporting popup. Reporting supports tapping an element and a visible **Cancel** button, as well as Escape on a keyboard. Counts and rule caches are separate in each browser/device.

Build both native apps locally without signing:

```sh
npm run format:safari:check
npm run build:safari:macos
npm run build:safari:ios
```

Outputs are in `safari/build/macos/Build/Products/Debug/` and `safari/build/ios/Build/Products/Debug-iphonesimulator/`. Both build commands verify that every shared resource is present and byte-identical in the embedded extension. The iOS command builds for the simulator. Installing on a physical iPhone requires an Xcode device build signed with your team; distributing through TestFlight or the App Store requires the corresponding Apple Developer workflow. Neither is configured here.

The native SwiftUI apps only provide setup instructions (and extension status/settings on Mac). Safari runs the shared content scripts and Manifest V3 service worker. Safari's website grants control page access; the existing report service and pinned rule-signing key remain unchanged. No native messaging, app database or new server is used. Until Safari supports `storage.local.setAccessLevel`, cached signed rules and all-time counts retain Safari's default access from the extension's own isolated content scripts; session storage containing report status stays trusted-only. Supported access-control APIs are enforced and failures propagate.

## Report a missed popup

Open the extension menu → **Report a popup** → select the unwanted element. An on-page notification confirms submission or shows an error; **Cancel** or Escape cancels selection.

Reports include page HTML, a viewport screenshot, the selected element's selector, browser information and public IP address. HTML may contain personal information. Reports create unassigned **Triage** issues in Linear's **Cookie Cutter** project, labelled **automated-report**.

## Development

```sh
npx playwright install chromium chrome webkit
npm run check
```

The browser suite runs in Chrome and WebKit with an iPhone viewport and touch input. WebKit tests exercise the shared engine and reporting UI with a controlled extension-message bridge; the Chrome integration test uses real extension APIs. These checks do not verify Safari's extension API, website permission prompts, signing or physical iPhone behavior. Native builds and Swift/property-list formatting checks run separately on a Mac. Use `npm run format:safari` to format native files; `npm run format` covers TypeScript, JSON (including the Xcode project), CSS and documentation.

Edit [rules/matchers.json](rules/matchers.json) to update matching rules. Merging to `main` triggers Cloudflare compilation, signing and deployment to `cookie-cutter.devtty.me/rules/v2.json`. Version 0.5.0 verifies each file's SHA-256 hash and signature against its pinned public key before use. Extensions check at startup and every 15 minutes, retain verified rules offline, and apply changes to open pages. Upgrade once; later rule updates need no reload.

The reporting backend runs at `cookie-cutter.devtty.me`.

GitHub Actions tests every push and PR and provides a Chrome extension ZIP and Safari web extension resources. Native app compilation runs locally on a Mac. Store publishing is not configured.
