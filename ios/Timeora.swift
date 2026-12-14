import UIKit
import WebKit
import CoreLocation
import EventKitUI
import UniformTypeIdentifiers
import zlib

@main
final class Timeora: UIResponder, UIApplicationDelegate, WKUIDelegate, WKNavigationDelegate, CLLocationManagerDelegate, UIDocumentPickerDelegate, EKEventEditViewDelegate {
    var window: UIWindow?
    let root = UIViewController()
    let location = CLLocationManager()
    var web: WKWebView!
    var pending = false
    var link = ""
    var exporting = false
    let assets = Bundle.main.bundleURL.appendingPathComponent("assets")
    let store = EKEventStore()

    func application(_ app: UIApplication, didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        link = (options?[.url] as? URL)?.absoluteString ?? ""
        let config = WKWebViewConfiguration()
        guard let path = Bundle.main.url(forResource: "bridge", withExtension: "js"),
              let js = try? String(contentsOf: path, encoding: .utf8) else { return false }
        config.userContentController.addUserScript(WKUserScript(source: js, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        web = WKWebView(frame: .zero, configuration: config)
        web.uiDelegate = self
        web.navigationDelegate = self
        root.view.backgroundColor = UIColor(red: 0.07, green: 0.09, blue: 0.11, alpha: 1)
        root.overrideUserInterfaceStyle = .dark
        root.view.addSubview(web)
        web.translatesAutoresizingMaskIntoConstraints = false
        let area = root.view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([web.topAnchor.constraint(equalTo: area.topAnchor),
            web.bottomAnchor.constraint(equalTo: area.bottomAnchor), web.leadingAnchor.constraint(equalTo: area.leadingAnchor),
            web.trailingAnchor.constraint(equalTo: area.trailingAnchor)])
        window = UIWindow(frame: UIScreen.main.bounds)
        window?.rootViewController = root
        window?.makeKeyAndVisible()
        location.delegate = self
        web.loadFileURL(assets.appendingPathComponent("index.html"), allowingReadAccessTo: assets)
        return true
    }

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        guard url.scheme == "timeora", url.host == "compare" else { return false }
        link = url.absoluteString
        web.evaluateJavaScript("receive()")
        return true
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url?.path == assets.appendingPathComponent("index.html").path && action.request.url?.isFileURL == true ? .allow : .cancel)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }

    func json(_ value: [Any]) -> String {
        guard let bytes = try? JSONSerialization.data(withJSONObject: value) else { return "[]" }
        return String(decoding: bytes, as: UTF8.self)
    }

    func block(_ args: [Any]) -> String {
        guard args.count == 4, let part = args[1] as? Int, (0...2).contains(part),
              let start = args[2] as? Int, start >= 0, let count = args[3] as? Int, count > 0,
              let data = try? Data(contentsOf: assets.appendingPathComponent("geo\(part).bin"), options: .mappedIfSafe),
              start <= data.count - count else { return "null" }
        var stream = z_stream()
        guard inflateInit2_(&stream, 31, ZLIB_VERSION, Int32(MemoryLayout<z_stream>.size)) == Z_OK else { return "null" }
        defer { inflateEnd(&stream) }
        return data.withUnsafeBytes { (input: UnsafeRawBufferPointer) -> String in
            stream.next_in = UnsafeMutablePointer(mutating: input.bindMemory(to: UInt8.self).baseAddress! + start)
            stream.avail_in = UInt32(count)
            var output = Data()
            var buffer = [UInt8](repeating: 0, count: 65536)
            while output.count < 33554432 {
                let status = buffer.withUnsafeMutableBufferPointer { buf -> Int32 in
                    stream.next_out = buf.baseAddress
                    stream.avail_out = UInt32(buf.count)
                    return inflate(&stream, Z_NO_FLUSH)
                }
                output.append(contentsOf: buffer.prefix(buffer.count - Int(stream.avail_out)))
                if status == Z_STREAM_END { return String(decoding: output, as: UTF8.self) }
                if status != Z_OK { break }
            }
            return "null"
        }
    }

    func webView(_ webView: WKWebView, runJavaScriptTextInputPanelWithPrompt prompt: String, defaultText: String?, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping (String?) -> Void) {
        guard frame.isMainFrame, prompt == "Timeora", let bytes = defaultText?.data(using: .utf8),
              let args = (try? JSONSerialization.jsonObject(with: bytes)) as? [Any],
              let method = args.first as? String else { completionHandler(nil); return }
        var result = ""
        let text = args.dropFirst().first as? String ?? ""
        switch method {
        case "load": result = UserDefaults.standard.string(forKey: "places") ?? "{}"
        case "save": UserDefaults.standard.set(text, forKey: "places")
        case "zone": result = TimeZone.autoupdatingCurrent.identifier
        case "zones": result = json(TimeZone.knownTimeZoneIdentifiers)
        case "catalog": result = (try? String(contentsOf: assets.appendingPathComponent("catalog.json"), encoding: .utf8)) ?? "null"
        case "block": result = block(args)
        case "link": result = link; link = ""
        case "transition":
            result = "[]"
            if args.count == 3, let ms = args[2] as? NSNumber, let zone = TimeZone(identifier: text) {
                let date = Date(timeIntervalSince1970: ms.doubleValue / 1000)
                let next = zone.nextDaylightSavingTimeTransition(after: date)
                let change = next.map { (zone.secondsFromGMT(for: $0) - zone.secondsFromGMT(for: $0.addingTimeInterval(-1))) / 60 } ?? 0
                result = json([zone.isDaylightSavingTime(for: date), (next?.timeIntervalSince1970 ?? 0) * 1000, change])
            }
        case "allowed": result = [.authorizedAlways, .authorizedWhenInUse].contains(location.authorizationStatus) ? "1" : "0"
        case "detect", "send", "backup":
            DispatchQueue.main.async { self.performAction(method, text, args) }
        default: break
        }
        completionHandler(result)
    }

    func performAction(_ method: String, _ text: String, _ args: [Any]) {
        if method == "detect" {
            pending = text != "phone"
            if pending {
                location.desiredAccuracy = text == "gps" ? kCLLocationAccuracyBest : kCLLocationAccuracyKilometer
                locationManagerDidChangeAuthorization(location)
            } else { location.stopUpdatingLocation() }
            return
        }
        guard root.presentedViewController == nil else { return }
        if method == "backup" {
            exporting = !text.isEmpty
            let picker: UIDocumentPickerViewController
            if exporting {
                let url = FileManager.default.temporaryDirectory.appendingPathComponent("Timeora.json")
                do { try Data(text.utf8).write(to: url, options: [.atomic, .completeFileProtection]) }
                catch { fileResult(""); return }
                picker = UIDocumentPickerViewController(forExporting: [url], asCopy: true)
            } else { picker = UIDocumentPickerViewController(forOpeningContentTypes: [.json], asCopy: true) }
            picker.delegate = self
            root.present(picker, animated: true)
            return
        }
        guard args.count == 4, let type = args[1] as? Int, let message = args[2] as? String, let ms = args[3] as? NSNumber else { return }
        if type == 2, let url = URL(string: message), url.scheme == "https", url.host == "calendar.google.com" {
            UIApplication.shared.open(url)
        } else if type == 1 {
            let editor = EKEventEditViewController()
            editor.eventStore = store
            editor.editViewDelegate = self
            let event = EKEvent(eventStore: store)
            event.title = "Timeora"
            event.notes = message
            event.startDate = Date(timeIntervalSince1970: ms.doubleValue / 1000)
            event.endDate = event.startDate.addingTimeInterval(3600)
            editor.event = event
            root.present(editor, animated: true)
        } else {
            let share = UIActivityViewController(activityItems: [message], applicationActivities: nil)
            share.popoverPresentationController?.sourceView = root.view
            root.present(share, animated: true)
        }
    }

    func eventEditViewController(_ controller: EKEventEditViewController, didCompleteWith action: EKEventEditViewAction) {
        controller.dismiss(animated: true)
    }
    func fileResult(_ value: String) {
        web.callAsyncJavaScript("fileResult(value)", arguments: ["value": value], in: nil, in: .page, completionHandler: nil)
    }
    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        if exporting { fileResult("saved"); return }
        guard let url = urls.first, let handle = try? FileHandle(forReadingFrom: url) else { fileResult(""); return }
        defer { try? handle.close() }
        guard let data = try? handle.read(upToCount: 4194305), data.count <= 4194304,
              let value = String(data: data, encoding: .utf8) else { fileResult(""); return }
        fileResult("json:" + value)
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        guard pending else { return }
        switch manager.authorizationStatus {
        case .notDetermined: manager.requestWhenInUseAuthorization()
        case .authorizedAlways, .authorizedWhenInUse: manager.requestLocation()
        default: finishLocation("")
        }
    }
    func finishLocation(_ coordinates: String) {
        guard pending else { return }
        pending = false
        web.evaluateJavaScript("located(\(coordinates))")
    }
    func locationManager(_ manager: CLLocationManager, didFailWithError error: Error) { finishLocation("") }
    func locationManager(_ manager: CLLocationManager, didUpdateLocations locations: [CLLocation]) {
        guard let last = locations.last, last.horizontalAccuracy >= 0, last.horizontalAccuracy <= 20000,
              abs(last.timestamp.timeIntervalSinceNow) < (manager.desiredAccuracy == kCLLocationAccuracyBest ? 60 : 600) else { finishLocation(""); return }
        finishLocation("\(last.coordinate.latitude),\(last.coordinate.longitude),\(last.horizontalAccuracy)")
    }
}
