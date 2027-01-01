import SwiftUI
import WebKit

private enum AcademyTab: String, CaseIterable {
    case home = "Home"
    case learn = "Learn"
    case tutor = "Tutor"
    case about = "About"

    var symbol: String {
        switch self {
        case .home: return "house"
        case .learn: return "book"
        case .tutor: return "sparkles"
        case .about: return "info.circle"
        }
    }

    var path: String {
        switch self {
        case .home: return "/"
        case .learn: return "/courses.html"
        case .tutor: return "/#tutor"
        case .about: return "/privacy.html"
        }
    }
}

struct AcademyRootView: View {
    @State private var selected: AcademyTab = .home
    private let base = URL(string: "https://theophilus-boateng-tech-learning.vercel.app")!

    var body: some View {
        NavigationStack {
            AcademyWebView(url: URL(string: selected.path, relativeTo: base)!)
                .ignoresSafeArea(edges: .bottom)
                .navigationTitle("TBTL Academy")
                .navigationBarTitleDisplayMode(.inline)
                .toolbar {
                    ToolbarItem(placement: .topBarTrailing) {
                        Button {
                            NotificationCenter.default.post(name: .academyReload, object: nil)
                        } label: {
                            Image(systemName: "arrow.clockwise")
                        }
                        .accessibilityLabel("Reload academy")
                    }
                }
                .safeAreaInset(edge: .bottom, spacing: 0) {
                    HStack {
                        ForEach(AcademyTab.allCases, id: \.self) { tab in
                            Button {
                                selected = tab
                            } label: {
                                VStack(spacing: 4) {
                                    Image(systemName: tab.symbol)
                                    Text(tab.rawValue).font(.caption2)
                                }
                                .frame(maxWidth: .infinity)
                                .foregroundStyle(selected == tab ? Color.blue : Color.secondary)
                                .padding(.vertical, 8)
                            }
                            .accessibilityLabel(tab.rawValue)
                        }
                    }
                    .background(.bar)
                }
        }
        .tint(.blue)
    }
}

private extension Notification.Name {
    static let academyReload = Notification.Name("academyReload")
}

private struct AcademyWebView: UIViewRepresentable {
    let url: URL

    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        let view = WKWebView(frame: .zero, configuration: config)
        view.allowsBackForwardNavigationGestures = true
        view.navigationDelegate = context.coordinator
        context.coordinator.webView = view
        context.coordinator.load(url)
        NotificationCenter.default.addObserver(
            context.coordinator,
            selector: #selector(Coordinator.reload),
            name: .academyReload,
            object: nil
        )
        return view
    }

    func updateUIView(_ uiView: WKWebView, context: Context) {
        if uiView.url?.absoluteString != url.absoluteString { context.coordinator.load(url) }
    }

    final class Coordinator: NSObject, WKNavigationDelegate {
        weak var webView: WKWebView?

        func load(_ url: URL) {
            webView?.load(URLRequest(url: url, cachePolicy: .returnCacheDataElseLoad, timeoutInterval: 30))
        }

        @objc func reload() {
            webView?.reload()
        }

        func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            guard let target = navigationAction.request.url,
                  let host = target.host,
                  host == "theophilus-boateng-tech-learning.vercel.app" else {
                decisionHandler(.cancel)
                return
            }
            decisionHandler(.allow)
        }
    }
}
