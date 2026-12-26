import com.android.apksig.ApkSigner;
import com.android.apksig.ApkVerifier;
import com.android.apksig.ApkVerifier.IssueWithParams;

import java.io.File;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.security.cert.Certificate;
import java.security.cert.X509Certificate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * SignApk —— 用 apksig 对 APK 做 v1 + v2 + v3 签名并立即校验（零交互）。
 *
 * 用法：
 *   javac -cp apksig-8.7.3.jar -d signcp SignApk.java
 *   java -cp "apksig-8.7.3.jar;signcp" SignApk <jks> <alias> <in.apk> <out.apk>
 *
 * 密码通过 stdin 两行依次传入（第 1 行 ksPass，第 2 行 keyPass），避免暴露在进程命令行中。
 * 成功输出：  签名 -> out，verify: verified=true v1=true v2=true v3=true，并返回 0。
 */
public class SignApk {
    public static void main(String[] args) throws Exception {
        if (args.length < 4) {
            System.err.println("usage: SignApk <jks> <alias> <in.apk> <out.apk>  (密码从 stdin 两行读取)");
            System.exit(2);
        }
        java.io.BufferedReader stdin = new java.io.BufferedReader(
            new java.io.InputStreamReader(System.in, java.nio.charset.StandardCharsets.UTF_8));
        String ksPass = stdin.readLine();
        String keyPass = stdin.readLine();
        if (ksPass == null || keyPass == null) {
            System.err.println("缺少 stdin 密码行");
            System.exit(2);
        }
        String ksPath = args[0];
        String alias = args[1];
        String in = args[2];
        String out = args[3];

        KeyStore ks = KeyStore.getInstance("JKS");
        try (java.io.FileInputStream fis = new java.io.FileInputStream(ksPath)) {
            ks.load(fis, ksPass.toCharArray());
        }
        PrivateKey key = (PrivateKey) ks.getKey(alias, keyPass.toCharArray());
        List<X509Certificate> certs = new ArrayList<>();
        for (Certificate c : ks.getCertificateChain(alias)) {
            certs.add((X509Certificate) c);
        }
        System.out.println("key loaded: " + key.getAlgorithm() + ", chain=" + certs.size());

        ApkSigner.SignerConfig sc = new ApkSigner.SignerConfig.Builder(alias, key, certs).build();
        ApkSigner.Builder b = new ApkSigner.Builder(Collections.singletonList(sc));
        b.setInputApk(new File(in));
        b.setOutputApk(new File(out));
        b.setV1SigningEnabled(true);
        b.setV2SigningEnabled(true);
        b.setV3SigningEnabled(true);
        b.setMinSdkVersion(21);
        b.build().sign();
        System.out.println("signed -> " + out);

        ApkVerifier.Result r = new ApkVerifier.Builder(new File(out))
                .setMinCheckedPlatformVersion(21)
                .build().verify();
        System.out.println("verify: verified=" + r.isVerified()
                + " v1=" + r.isVerifiedUsingV1Scheme()
                + " v2=" + r.isVerifiedUsingV2Scheme()
                + " v3=" + r.isVerifiedUsingV3Scheme());
        if (!r.isVerified()) {
            for (IssueWithParams e : r.getErrors()) {
                System.out.println("VERIFY-ERROR: " + e);
            }
            System.exit(2);
        }
    }
}
