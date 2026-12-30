package br.com.aviladorme;

import android.content.Context;
import android.content.SharedPreferences;
import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONArray;

/**
 * Mantém o jogo dentro do app igual ao site. Baixa só do site do jogo, só os arquivos que mudaram, e confere a impressão digital
 * de cada um antes de usar. Se a versão nova não abrir direito duas vezes seguidas, volta sozinho para a que veio na instalação.
 */
@CapacitorPlugin(name = "Versao")
public class VersaoPlugin extends Plugin {

    private static final String SITE = "https://aviladorme.com.br/";
    private static final int MAIOR_ARQUIVO = 20 * 1024 * 1024;
    private final ExecutorService fila = Executors.newSingleThreadExecutor();

    private static SharedPreferences notas(Context c) {
        return c.getSharedPreferences("versao", Context.MODE_PRIVATE);
    }

    private static File raiz(Context c) {
        return new File(c.getFilesDir(), "jogo");
    }

    /** Chamado antes de abrir a tela. Nulo quer dizer: usar o jogo que veio na instalação. */
    static String pastaParaAbrir(Context c) {
        SharedPreferences n = notas(c);
        if (n.getInt("app", 0) != BuildConfig.VERSION_CODE) { // instalação nova ou atualização da loja: o jogo de dentro é o mais novo
            apaga(raiz(c));
            n.edit().clear().putInt("app", BuildConfig.VERSION_CODE).commit();
            return null;
        }
        String v = n.getString("atual", null);
        if (v == null) return null;
        File pasta = new File(raiz(c), v);
        int tentativas = n.getInt("tentativas", 0);
        if (tentativas >= 2 || !new File(pasta, "index.html").isFile()) {
            n.edit().remove("atual").remove("tentativas").putString("ruim", v).commit();
            return null;
        }
        n.edit().putInt("tentativas", tentativas + 1).commit();
        return pasta.getPath();
    }

    /** O jogo abriu bem: a versão em uso está aprovada e as antigas podem sair. */
    @PluginMethod
    public void pronto(PluginCall call) {
        notas(getContext()).edit().putInt("tentativas", 0).apply();
        fila.execute(() -> {
            String v = notas(getContext()).getString("atual", ""), guardada = notas(getContext()).getString("baixada", "");
            File[] pastas = raiz(getContext()).listFiles();
            if (pastas != null) for (File p : pastas) if (!p.getName().equals(v) && !p.getName().equals(guardada)) apaga(p);
        });
        call.resolve();
    }

    @PluginMethod
    public void baixar(PluginCall call) {
        String v = call.getString("versao", "");
        JSArray lista = call.getArray("arquivos");
        if (!v.matches("[0-9a-f]{16}") || lista == null || lista.length() == 0 || lista.length() > 2000) {
            call.reject("versão inválida");
            return;
        }
        if (v.equals(notas(getContext()).getString("ruim", null))) {
            call.reject("essa versão não abriu neste aparelho");
            return;
        }
        fila.execute(() -> {
            File pronta = new File(raiz(getContext()), v), tmp = new File(raiz(getContext()), v + ".tmp");
            try {
                if (!new File(pronta, "index.html").isFile()) {
                    monta(lista, v, tmp);
                    apaga(pronta);
                    if (!tmp.renameTo(pronta)) throw new IOException("não deu para guardar");
                }
                notas(getContext()).edit().putString("baixada", v).apply();
                call.resolve();
            } catch (Exception e) {
                call.reject("não baixou: " + e.getMessage());
            }
        });
    }

    @PluginMethod
    public void usar(PluginCall call) {
        String v = call.getString("versao", "");
        File pasta = new File(raiz(getContext()), v);
        if (!v.matches("[0-9a-f]{16}") || !new File(pasta, "index.html").isFile()) {
            call.reject("versão não baixada");
            return;
        }
        notas(getContext()).edit().putString("atual", v).putInt("tentativas", 1).commit();
        call.resolve();
        getActivity().runOnUiThread(() -> getBridge().setServerBasePath(pasta.getPath()));
    }

    private void monta(JSONArray lista, String v, File tmp) throws Exception {
        boolean temInicio = false;
        String usada = notas(getContext()).getString("atual", null);
        for (int i = 0; i < lista.length(); i++) {
            String nome = lista.getJSONArray(i).getString(0), digital = lista.getJSONArray(i).getString(1);
            if (!nome.matches("[A-Za-z0-9_-][A-Za-z0-9_./-]*") || nome.contains("..") || !digital.matches("[0-9a-f]{64}")) throw new IOException("nome " + nome);
            File alvo = new File(tmp, nome);
            if (alvo.isFile() && digital(le(new FileInputStream(alvo))).equals(digital)) { // sobrou de um download interrompido
                temInicio |= nome.equals("index.html");
                continue;
            }
            byte[] b = local(usada, nome);
            if (b == null || !digital(b).equals(digital)) b = daRede(nome + "?v=" + digital.substring(0, 12));
            if (!digital(b).equals(digital)) throw new IOException("arquivo diferente do esperado: " + nome);
            grava(alvo, b);
            temInicio |= nome.equals("index.html");
        }
        // O próprio versao.json não está na lista; tem de ser o desta mesma versão
        byte[] j = daRede("versao.json?v=" + v);
        boolean temVersao = new org.json.JSONObject(new String(j, "UTF-8")).getString("v").equals(v);
        if (!temInicio || !temVersao) throw new IOException("versão incompleta");
        grava(new File(tmp, "versao.json"), j);
    }

    private byte[] local(String usada, String nome) {
        try {
            File f = usada == null ? null : new File(new File(raiz(getContext()), usada), nome);
            return le(f != null && f.isFile() ? new FileInputStream(f) : getContext().getAssets().open("public/" + nome));
        } catch (IOException e) {
            return null;
        }
    }

    private static byte[] daRede(String nome) throws IOException {
        HttpsURLConnection c = (HttpsURLConnection) new URL(SITE + nome).openConnection();
        c.setConnectTimeout(8000);
        c.setReadTimeout(15000);
        c.setUseCaches(false);
        c.setInstanceFollowRedirects(false);
        if (c.getResponseCode() != 200) throw new IOException(c.getResponseCode() + " em " + nome);
        return le(c.getInputStream());
    }

    private static byte[] le(InputStream entrada) throws IOException {
        try (InputStream e = entrada; ByteArrayOutputStream s = new ByteArrayOutputStream()) {
            byte[] b = new byte[16384];
            for (int n; (n = e.read(b)) > 0; ) {
                s.write(b, 0, n);
                if (s.size() > MAIOR_ARQUIVO) throw new IOException("arquivo grande demais");
            }
            return s.toByteArray();
        }
    }

    private static void grava(File f, byte[] b) throws IOException {
        File pai = f.getParentFile();
        if (!pai.isDirectory() && !pai.mkdirs()) throw new IOException("sem espaço");
        try (FileOutputStream s = new FileOutputStream(f)) {
            s.write(b);
        }
    }

    private static String digital(byte[] b) throws IOException {
        try {
            StringBuilder s = new StringBuilder();
            for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x));
            return s.toString();
        } catch (java.security.NoSuchAlgorithmException e) {
            throw new IOException(e);
        }
    }

    private static void apaga(File f) {
        File[] dentro = f.listFiles();
        if (dentro != null) Arrays.stream(dentro).forEach(VersaoPlugin::apaga);
        f.delete();
    }
}
