import SafariServices

// Extension behavior lives in JavaScript; no native messaging is exposed.
final class SafariWebExtensionHandler: NSObject, NSExtensionRequestHandling {
  func beginRequest(with context: NSExtensionContext) {
    context.cancelRequest(
      withError: NSError(
        domain: "dev.devtty.CookieCutter",
        code: 1,
        userInfo: [NSLocalizedDescriptionKey: "Native messaging is not supported."]
      )
    )
  }
}
