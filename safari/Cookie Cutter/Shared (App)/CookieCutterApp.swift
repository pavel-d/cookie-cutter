import SwiftUI

#if os(macOS)
  import SafariServices
#endif

@main
struct CookieCutterApp: App {
  var body: some Scene {
    WindowGroup {
      SetupView()
    }
    #if os(macOS)
      .defaultSize(width: 520, height: 620)
    #endif
  }
}

private struct SetupView: View {
  @Environment(\.scenePhase) private var scenePhase
  #if os(macOS)
    @State private var extensionEnabled: Bool?
    @State private var settingsError = false
  #endif

  var body: some View {
    Form {
      Section {
        HStack(spacing: 16) {
          Image("LargeIcon")
            .resizable()
            .frame(width: 64, height: 64)
            .accessibilityHidden(true)
          VStack(alignment: .leading, spacing: 4) {
            Text("Cookie Cutter")
              .font(.title2.bold())
            Text("Fewer popups. Only essential cookies.")
              .foregroundStyle(.secondary)
          }
        }
        .padding(.vertical, 8)
      }

      Section("Enable in Safari") {
        #if os(iOS)
          Text("1. Open Settings → Apps → Safari → Extensions.")
          Text("2. Select Cookie Cutter and turn on Allow Extension.")
          Text(
            "3. Under Permissions, allow access to the websites you want Cookie Cutter to handle.")
        #else
          if let extensionEnabled {
            Label(
              extensionEnabled ? "Extension is on" : "Extension is off",
              systemImage: extensionEnabled ? "checkmark.circle" : "circle"
            )
          }
          Text(
            "Turn on Cookie Cutter in Safari Settings → Extensions, then choose its website access."
          )
          Button("Open Safari Settings…", action: openSettings)
        #endif
      }

      Section("Browse as usual") {
        Text(
          "Cookie Cutter rejects non-essential cookies when a safe option is available and removes promotional popups. It skips ambiguous choices."
        )
        Text(
          "In Safari’s page menu, select Cookie Cutter to see dismissal counts or report a missed popup."
        )
      }

      Section("Privacy") {
        Text(
          "Popup detection runs on your device. Matching rules update automatically from cookie-cutter.devtty.me."
        )
        Text(
          "Only reports you submit send page HTML, a screenshot, the selected element, browser details and your public IP to the report service. Page HTML may include personal information."
        )
      }
    }
    .formStyle(.grouped)
    #if os(macOS)
      .frame(minWidth: 420, minHeight: 440)
      .onAppear(perform: refreshState)
      .onChange(of: scenePhase) { _, phase in
        if phase == .active { refreshState() }
      }
      .alert("Could not open Safari settings", isPresented: $settingsError) {
        Button("OK", role: .cancel) {}
      } message: {
        Text("Open Safari → Settings → Extensions and select Cookie Cutter.")
      }
    #endif
  }

  #if os(macOS)
    private var extensionIdentifier: String {
      "\(Bundle.main.bundleIdentifier!).Extension"
    }

    private func refreshState() {
      SFSafariExtensionManager.getStateOfSafariExtension(withIdentifier: extensionIdentifier) {
        state, error in
        DispatchQueue.main.async {
          extensionEnabled = error == nil ? state?.isEnabled : nil
        }
      }
    }

    private func openSettings() {
      SFSafariApplication.showPreferencesForExtension(withIdentifier: extensionIdentifier) {
        error in
        DispatchQueue.main.async {
          settingsError = error != nil
        }
      }
    }
  #endif
}
