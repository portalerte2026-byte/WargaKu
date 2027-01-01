#!/usr/bin/env python3
"""Manual AAR build WargaKu v0.1.0-beta (Gradle cannot download deps in this env).

FCM receiver memakai AAR Firebase dari toolchain bersama
(../bini-syariah-fcm/toolchain/deps); project BINI tidak diubah.

Extracts AARs from toolchain/deps, merges library manifests, generates
google-services.xml values, compiles/links resources with aapt2 (incl.
library R classes), compiles app Java, dexes with d8, zipaligns and signs
with signing/wargaku.keystore (password dari file privat).
"""
import copy
import json
import os
import shutil
import subprocess
import sys
import zipfile
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.abspath(__file__))


def find_toolchain():
    for cand in (os.environ.get("WARGAKU_TOOLCHAIN"),
                 os.path.join(ROOT, "toolchain"),
                 os.path.join(ROOT, "..", "bini-syariah-fcm", "toolchain")):
        if cand and os.path.isdir(os.path.join(cand, "android-sdk")):
            return os.path.abspath(cand)
    raise SystemExit("Toolchain Android tidak ditemukan. "
                     "Set WARGAKU_TOOLCHAIN ke folder berisi android-sdk + jdk.")


TC = find_toolchain()
BT = os.path.join(TC, "android-sdk/build-tools/34.0.0")
ANDROID_JAR = os.path.join(TC, "android-sdk/platforms/android-34/android.jar")
JAVA_HOME = os.path.join(TC, "jdk")
DEPS = os.path.join(TC, "deps")
BUILD = os.path.join(ROOT, "build-manual")
APP_ID = "com.wargaku.app"
VERSION_CODE = "1"
VERSION_NAME = "0.1.0-beta"
ANDROID_NS = "http://schemas.android.com/apk/res/android"
ET.register_namespace("android", ANDROID_NS)

env = dict(os.environ)
env["JAVA_HOME"] = JAVA_HOME
env["PATH"] = os.path.join(JAVA_HOME, "bin") + ":" + env["PATH"]


def run(cmd, **kw):
    print("+", " ".join(cmd[:6]), "..." if len(cmd) > 6 else "")
    r = subprocess.run(cmd, env=env, capture_output=True, text=True, **kw)
    if r.returncode != 0:
        print(r.stdout[-4000:])
        print(r.stderr[-4000:], file=sys.stderr)
        raise SystemExit(f"FAILED ({r.returncode}): {cmd[0]}")
    return r


def a(name):
    return f"{{{ANDROID_NS}}}{name}"


# sinkronkan salinan web dengan assets yang dikirim
shutil.copy2(os.path.join(ROOT, "app/src/main/assets/index.html"),
             os.path.join(ROOT, "web/index.html"))

# ---------- 1. extract AARs ----------
if os.path.exists(BUILD):
    shutil.rmtree(BUILD)
os.makedirs(BUILD)
aar_dir = os.path.join(BUILD, "aar")
libs = []  # dicts: name, package, dir, classes_jar, res_dir
for fn in sorted(os.listdir(DEPS)):
    if not fn.endswith(".aar"):
        continue
    name = fn[:-4]
    dest = os.path.join(aar_dir, name)
    with zipfile.ZipFile(os.path.join(DEPS, fn)) as z:
        z.extractall(dest)
    manifest = os.path.join(dest, "AndroidManifest.xml")
    pkg = ET.parse(manifest).getroot().get("package")
    libs.append({
        "name": name, "package": pkg, "dir": dest,
        "classes": os.path.join(dest, "classes.jar"),
        "res": os.path.join(dest, "res"),
        "manifest": manifest,
    })
jar_deps = [os.path.join(DEPS, f) for f in sorted(os.listdir(DEPS))
            if f.endswith(".jar")]
print(f"AAR libs: {len(libs)}, jar deps: {len(jar_deps)}")

# ---------- 2. merge manifests ----------
app_manifest_path = os.path.join(ROOT, "app/src/main/AndroidManifest.xml")
tree = ET.parse(app_manifest_path)
root = tree.getroot()
root.set("package", APP_ID)
app_el = root.find("application")

seen_top = set()   # (tag, android:name) at manifest level
for el in list(root):
    seen_top.add((el.tag, el.get(a("name"))))
seen_app = {}      # (tag, android:name) -> element inside <application>
seen_authorities = set()
for el in list(app_el):
    seen_app[(el.tag, el.get(a("name")))] = el
    if el.get(a("authorities")):
        seen_authorities.add(el.get(a("authorities")))

queries_el = root.find("queries")


def fix_element(el, pkg):
    """Resolve relative names and ${applicationId} placeholders in-place."""
    for sub in el.iter():
        for k, v in list(sub.attrib.items()):
            if "${applicationId}" in v:
                sub.set(k, v.replace("${applicationId}", APP_ID))
        name = sub.get(a("name"))
        if name and name.startswith(".") and sub.tag in (
                "activity", "service", "receiver", "provider",
                "activity-alias"):
            sub.set(a("name"), pkg + name)
        target = sub.get(a("targetActivity"))
        if target and target.startswith("."):
            sub.set(a("targetActivity"), pkg + target)


merged_count = 0
for lib in libs:
    lroot = ET.parse(lib["manifest"]).getroot()
    for el in list(lroot):
        if el.tag == "uses-sdk":
            continue
        if el.tag == "queries":
            if queries_el is None:
                queries_el = ET.SubElement(root, "queries")
            for child in list(el):
                c = copy.deepcopy(child)
                fix_element(c, lib["package"])
                queries_el.append(c)
            continue
        if el.tag == "application":
            # appComponentFactory from androidx.core, if app doesn't set one
            acf = el.get(a("appComponentFactory"))
            if acf and not app_el.get(a("appComponentFactory")):
                if acf.startswith("."):
                    acf = lib["package"] + acf
                app_el.set(a("appComponentFactory"), acf)
            for child in list(el):
                c = copy.deepcopy(child)
                fix_element(c, lib["package"])
                key = (c.tag, c.get(a("name")))
                auth = c.get(a("authorities"))
                if key in seen_app:
                    # e.g. ComponentDiscoveryService is declared by several
                    # Firebase libs, each with its own registrar meta-data:
                    # merge nested children instead of dropping them.
                    existing = seen_app[key]
                    have = {(ch.tag, ch.get(a("name")))
                            for ch in existing}
                    for ch in list(c):
                        if (ch.tag, ch.get(a("name"))) not in have:
                            existing.append(copy.deepcopy(ch))
                            merged_count += 1
                    continue
                if auth and auth in seen_authorities:
                    print("skip dup provider authorities:", auth)
                    continue
                # targetSdk 31+ requires explicit exported with intent-filter
                if c.tag in ("activity", "service", "receiver",
                             "activity-alias") \
                        and c.get(a("exported")) is None \
                        and c.find("intent-filter") is not None:
                    c.set(a("exported"),
                          "false" if c.tag == "service" else "true")
                    print("set exported on", c.tag, c.get(a("name")),
                          "=", c.get(a("exported")))
                seen_app[key] = c
                if auth:
                    seen_authorities.add(auth)
                app_el.append(c)
                merged_count += 1
            continue
        # manifest-level: uses-permission, permission, uses-feature, ...
        c = copy.deepcopy(el)
        fix_element(c, lib["package"])
        key = (c.tag, c.get(a("name")))
        if key in seen_top:
            continue
        seen_top.add(key)
        root.append(c)
        merged_count += 1

merged_manifest = os.path.join(BUILD, "AndroidManifest.xml")
tree.write(merged_manifest, encoding="utf-8", xml_declaration=True)
print(f"merged {merged_count} library manifest elements")

# ---------- 3. google-services values ----------
gs = json.load(open(os.path.join(ROOT, "app/google-services.json")))
info = gs["project_info"]
client = next(c for c in gs["client"]
              if c["client_info"]["android_client_info"]["package_name"]
              == APP_ID)
api_key = client["api_key"][0]["current_key"]
values = {
    "google_app_id": client["client_info"]["mobilesdk_app_id"],
    "google_api_key": api_key,
    "google_crash_reporting_api_key": api_key,
    "gcm_defaultSenderId": info["project_number"],
    "project_id": info["project_id"],
}
if info.get("storage_bucket"):
    values["google_storage_bucket"] = info["storage_bucket"]
if info.get("firebase_url"):
    values["firebase_database_url"] = info["firebase_url"]
for oc in client.get("oauth_client", []):
    if oc.get("client_type") == 3:
        values["default_web_client_id"] = oc["client_id"]

gen_res = os.path.join(BUILD, "gen-res/values")
os.makedirs(gen_res)
with open(os.path.join(gen_res, "values.xml"), "w") as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n')
    for k, v in values.items():
        f.write(f'    <string name="{k}" translatable="false">{v}</string>\n')
    f.write("</resources>\n")
print("google-services values:", ", ".join(values))

# ---------- 4. assets ----------
assets_dir = os.path.join(BUILD, "assets")
shutil.copytree(os.path.join(ROOT, "app/src/main/assets"), assets_dir)
for lib in libs:
    la = os.path.join(lib["dir"], "assets")
    if os.path.isdir(la):
        for dirpath, _, files in os.walk(la):
            for fn in files:
                src = os.path.join(dirpath, fn)
                dst = os.path.join(assets_dir,
                                   os.path.relpath(src, la))
                os.makedirs(os.path.dirname(dst), exist_ok=True)
                if not os.path.exists(dst):
                    shutil.copy2(src, dst)

# ---------- 5. aapt2 compile + link ----------
compiled = []
res_dirs = [os.path.join(ROOT, "app/src/main/res"),
            os.path.join(BUILD, "gen-res")]
# support-compat 26.1 resources duplicate androidx.core's (jetifier would
# have dropped the support lib); keep its classes, skip its res.
res_dirs += [lib["res"] for lib in libs
             if os.path.isdir(lib["res"]) and os.listdir(lib["res"])
             and not lib["name"].startswith("support-compat")]
for i, rd in enumerate(res_dirs):
    out = os.path.join(BUILD, f"res-{i}.zip")
    run([os.path.join(BT, "aapt2"), "compile", "--dir", rd, "-o", out])
    compiled.append(out)

gen_java = os.path.join(BUILD, "gen-java")
os.makedirs(gen_java)
extra_pkgs = []
for lib in libs:
    if lib["package"] and lib["package"] not in extra_pkgs \
            and lib["package"] != APP_ID:
        extra_pkgs.append(lib["package"])
unsigned_apk = os.path.join(BUILD, "app-unsigned.apk")
run([os.path.join(BT, "aapt2"), "link",
     "-o", unsigned_apk,
     "-I", ANDROID_JAR,
     "--manifest", merged_manifest,
     "-A", assets_dir,
     "--java", gen_java,
     "--extra-packages", ":".join(extra_pkgs),
     "--auto-add-overlay",
     "--min-sdk-version", "24",
     "--target-sdk-version", "34",
     "--version-code", VERSION_CODE,
     "--version-name", VERSION_NAME,
     ] + compiled)
print("aapt2 link ok, extra-packages:", len(extra_pkgs))

# ---------- 6. compile Java ----------
java_sources = []
for base in (os.path.join(ROOT, "app/src/main/java"), gen_java):
    for dirpath, _, files in os.walk(base):
        java_sources += [os.path.join(dirpath, f) for f in files
                         if f.endswith(".java")]
classes_dir = os.path.join(BUILD, "classes")
os.makedirs(classes_dir)
classpath = ":".join([lib["classes"] for lib in libs] + jar_deps)
run([os.path.join(JAVA_HOME, "bin/javac"),
     "-source", "8", "-target", "8",
     "-bootclasspath",
     ANDROID_JAR + ":" + os.path.join(BT, "core-lambda-stubs.jar"),
     "-cp", classpath,
     "-d", classes_dir] + java_sources)
print(f"javac ok ({len(java_sources)} sources)")

# ---------- 7. merge classes (dedupe) + d8 ----------
def priority(path):
    n = os.path.basename(path)
    for i, pref in enumerate(("firebase-", "play-services-", "transport-",
                              "core-", "lifecycle-", "kotlin")):
        if n.startswith(pref):
            return i
    return 9


ordered_jars = sorted([lib["classes"] for lib in libs] + jar_deps,
                      key=lambda p: (priority(p), os.path.basename(p)))
merged_jar = os.path.join(BUILD, "merged-classes.jar")
seen_entries = {}
dupes = []
with zipfile.ZipFile(merged_jar, "w", zipfile.ZIP_DEFLATED) as out:
    # app classes first
    for dirpath, _, files in os.walk(classes_dir):
        for fn in files:
            full = os.path.join(dirpath, fn)
            arc = os.path.relpath(full, classes_dir)
            seen_entries[arc] = "app"
            out.write(full, arc)
    for jar in ordered_jars:
        with zipfile.ZipFile(jar) as z:
            for item in z.infolist():
                name = item.filename
                if name.endswith("/") or name.startswith("META-INF/") \
                        and (name.endswith((".SF", ".RSA", ".DSA"))
                             or name == "META-INF/MANIFEST.MF"):
                    continue
                if name in seen_entries:
                    dupes.append((name, seen_entries[name],
                                  os.path.basename(jar)))
                    continue
                seen_entries[name] = os.path.basename(jar)
                out.writestr(name, z.read(name))
print(f"merged entries: {len(seen_entries)}, duplicates skipped: {len(dupes)}")
for d in dupes[:20]:
    print("  dup:", d[0], "| kept from", d[1], "| skipped", d[2])

dex_dir = os.path.join(BUILD, "dex")
os.makedirs(dex_dir)
run([os.path.join(BT, "d8"), "--release", "--min-api", "24",
     "--lib", ANDROID_JAR, "--output", dex_dir, merged_jar])
dex_files = sorted(f for f in os.listdir(dex_dir) if f.endswith(".dex"))
print("dex files:", dex_files)

# ---------- 8. package, align, sign ----------
with zipfile.ZipFile(unsigned_apk, "a", zipfile.ZIP_DEFLATED) as z:
    for df in dex_files:
        z.write(os.path.join(dex_dir, df), df)

aligned = os.path.join(BUILD, "app-aligned.apk")
run([os.path.join(BT, "zipalign"), "-f", "-p", "4", unsigned_apk, aligned])

signed = os.path.join(BUILD, "WargaKu-v" + VERSION_NAME + ".apk")
password = os.environ.get("WARGAKU_KEYSTORE_PASS")
if not password:
    with open(os.path.join(ROOT, "signing/.keystore-password")) as f:
        password = f.read().strip()
run([os.path.join(BT, "apksigner"), "sign",
     "--ks", os.path.join(ROOT, "signing/wargaku.keystore"),
     "--ks-key-alias", "wargaku",
     "--ks-pass", "pass:" + password,
     "--key-pass", "pass:" + password,
     "--out", signed, aligned])
print("signed:", signed, os.path.getsize(signed), "bytes")
