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
 *   java -cp "apksig-8.7.3.jar;signcp" SignApk <jks> <ksPass> <alias> <keyPass> <in.apk> <out.apk>
 *
 * 成功输出：  签名 -> out，verify: verified=true v1=true v2=true v3=true，并返回 0。
 * 入口类的参数顺序与 build/build_v213.py 中调用保持一致。
 */
public class SignApk {
    public static void main(String[] args) throws Exception {
        if (args.length < 6) {
            System.err.println("usage: SignApk <jks> <ksPass> <alias> <keyPass> <in.apk> <out.apk>");
            System.exit(2);
        }
        String ksPath = args[0];
        String ksPass = args[1];
        String alias = args[2];
        String keyPass = args[3];
        String in = args[4];
        String out = args[5];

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
