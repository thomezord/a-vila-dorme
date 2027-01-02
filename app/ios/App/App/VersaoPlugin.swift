import Capacitor
import CryptoKit
import Foundation

/// Mantém o jogo dentro do app igual ao site. Baixa só do site do jogo, só os arquivos que mudaram, e confere a impressão digital
/// de cada um antes de usar. São só páginas, estilos, imagens e sons: nada de código do sistema. Se a versão nova não abrir
/// direito duas vezes seguidas, volta sozinho para a que veio na instalação. É a irmã de VersaoPlugin.java.
enum Jogo {
    static let site = "https://aviladorme.com.br/"
    static let notas = UserDefaults.standard
    static var raiz: URL {
        FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("jogo", isDirectory: true)
    }
    static func pasta(_ v: String) -> URL { raiz.appendingPathComponent(v, isDirectory: true) }
    static func temInicio(_ p: URL) -> Bool { FileManager.default.fileExists(atPath: p.appendingPathComponent("index.html").path) }
    static func apaga(_ p: URL) { try? FileManager.default.removeItem(at: p) }

    /// Chamado antes de abrir a tela. Nulo quer dizer: usar o jogo que veio na instalação.
    static func pastaParaAbrir() -> String? {
        let app = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? "0"
        if notas.string(forKey: "versao.app") != app { // instalação nova ou atualização da loja: o jogo de dentro é o mais novo
            apaga(raiz)
            for k in ["atual", "tentativas", "ruim", "baixada"] { notas.removeObject(forKey: "versao." + k) }
            notas.set(app, forKey: "versao.app")
            return nil
        }
        guard let v = notas.string(forKey: "versao.atual") else { return nil }
        let t = notas.integer(forKey: "versao.tentativas")
        if t >= 2 || !temInicio(pasta(v)) {
            notas.removeObject(forKey: "versao.atual")
            notas.removeObject(forKey: "versao.tentativas")
            notas.set(v, forKey: "versao.ruim")
            return nil
        }
        notas.set(t + 1, forKey: "versao.tentativas")
        return pasta(v).path
    }
}

class JogoViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(VersaoPlugin())
    }

    override func updateAppLocationIfNeeded() {
        if let p = Jogo.pastaParaAbrir() { setServerBasePath(path: p) }
    }
}

@objc(VersaoPlugin)
class VersaoPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "VersaoPlugin"
    let jsName = "Versao"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "pronto", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "baixar", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "usar", returnType: CAPPluginReturnPromise)
    ]
    private let fila = DispatchQueue(label: "versao")
    private struct Falha: LocalizedError { let errorDescription: String? }

    private func vale(_ s: String, _ r: String) -> Bool { s.range(of: "^(?:" + r + ")$", options: .regularExpression) != nil }

    /// O jogo abriu bem: a versão em uso está aprovada e as antigas podem sair.
    @objc func pronto(_ call: CAPPluginCall) {
        Jogo.notas.set(0, forKey: "versao.tentativas")
        fila.async {
            let fica = [Jogo.notas.string(forKey: "versao.atual"), Jogo.notas.string(forKey: "versao.baixada")]
            for p in (try? FileManager.default.contentsOfDirectory(at: Jogo.raiz, includingPropertiesForKeys: nil)) ?? [] where !fica.contains(p.lastPathComponent) { Jogo.apaga(p) }
        }
        call.resolve()
    }

    @objc func baixar(_ call: CAPPluginCall) {
        let v = call.getString("versao") ?? "", lista = (call.getArray("arquivos") ?? []).compactMap { $0 as? [String] }
        guard vale(v, "[0-9a-f]{16}"), !lista.isEmpty, lista.count <= 2000 else { return call.reject("versão inválida") }
        if v == Jogo.notas.string(forKey: "versao.ruim") { return call.reject("essa versão não abriu neste aparelho") }
        fila.async {
            do {
                let pronta = Jogo.pasta(v), tmp = Jogo.pasta(v + ".tmp")
                if !Jogo.temInicio(pronta) {
                    try self.monta(lista, v, tmp)
                    Jogo.apaga(pronta)
                    try FileManager.default.moveItem(at: tmp, to: pronta)
                }
                var raiz = Jogo.raiz, fora = URLResourceValues()
                fora.isExcludedFromBackup = true
                try? raiz.setResourceValues(fora)
                Jogo.notas.set(v, forKey: "versao.baixada")
                call.resolve()
            } catch { call.reject("não baixou: " + error.localizedDescription) }
        }
    }

    @objc func usar(_ call: CAPPluginCall) {
        let v = call.getString("versao") ?? ""
        guard vale(v, "[0-9a-f]{16}"), Jogo.temInicio(Jogo.pasta(v)) else { return call.reject("versão não baixada") }
        Jogo.notas.set(v, forKey: "versao.atual")
        Jogo.notas.set(1, forKey: "versao.tentativas")
        call.resolve()
        DispatchQueue.main.async { (self.bridge?.viewController as? CAPBridgeViewController)?.setServerBasePath(path: Jogo.pasta(v).path) }
    }

    private func monta(_ lista: [[String]], _ v: String, _ tmp: URL) throws {
        let usada = Jogo.notas.string(forKey: "versao.atual").map(Jogo.pasta), daLoja = Bundle.main.bundleURL.appendingPathComponent("public", isDirectory: true)
        var temInicio = false
        for item in lista {
            guard item.count == 2, vale(item[0], "[A-Za-z0-9_-][A-Za-z0-9_./-]*"), !item[0].contains(".."), vale(item[1], "[0-9a-f]{64}") else { throw Falha(errorDescription: "nome inválido") }
            let (nome, certa) = (item[0], item[1]), alvo = tmp.appendingPathComponent(nome)
            temInicio = temInicio || nome == "index.html"
            if let b = try? Data(contentsOf: alvo), digital(b) == certa { continue } // sobrou de um download interrompido
            var dados: Data?
            for p in [usada, daLoja].compactMap({ $0 }) where dados == nil { if let b = try? Data(contentsOf: p.appendingPathComponent(nome)), digital(b) == certa { dados = b } }
            let b = try dados ?? daRede(nome + "?v=" + certa.prefix(12))
            guard digital(b) == certa else { throw Falha(errorDescription: "arquivo diferente do esperado: " + nome) }
            try grava(b, alvo)
        }
        // O próprio versao.json não está na lista; tem de ser o desta mesma versão
        let j = try daRede("versao.json?v=" + v)
        guard temInicio, (try JSONSerialization.jsonObject(with: j) as? [String: Any])?["v"] as? String == v else { throw Falha(errorDescription: "versão incompleta") }
        try grava(j, tmp.appendingPathComponent("versao.json"))
    }

    private func grava(_ b: Data, _ alvo: URL) throws {
        try FileManager.default.createDirectory(at: alvo.deletingLastPathComponent(), withIntermediateDirectories: true)
        try b.write(to: alvo)
    }

    private func digital(_ b: Data) -> String { SHA256.hash(data: b).map { String(format: "%02x", $0) }.joined() }

    private func daRede(_ nome: String) throws -> Data {
        guard let u = URL(string: Jogo.site + nome) else { throw Falha(errorDescription: "endereço") }
        var saida: Result<Data, Error> = .failure(Falha(errorDescription: "sem resposta"))
        let espera = DispatchSemaphore(value: 0)
        let pedido = URLRequest(url: u, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 15)
        URLSession.shared.dataTask(with: pedido) { b, r, e in
            if let b, let h = r as? HTTPURLResponse, h.statusCode == 200, h.url?.host == u.host, b.count <= 20_971_520 { saida = .success(b) }
            else { saida = .failure(e ?? Falha(errorDescription: "\((r as? HTTPURLResponse)?.statusCode ?? 0) em " + nome)) }
            espera.signal()
        }.resume()
        espera.wait()
        return try saida.get()
    }
}
