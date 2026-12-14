"""Build and verify a signed Android APK using only the SDK and JDK 17."""
from pathlib import Path
import os, subprocess, secrets, zipfile, shutil
root=Path(__file__).resolve().parents[1]
os.chdir(root/'android')
cache=Path(os.environ.get('DEV_CACHE',root.parent/'DevCache'))
sdk=cache/'android/sdk'
tools=sdk/'build-tools/35.0.0'
jar=sdk/'platforms/android-35/android.jar'
if not jar.exists(): jar=sdk/'platforms/android-36/android.jar'
jdk=next((cache/'java-jvm/jdk17').glob('*/bin/javac.exe')).parent
version=(root/'versioning/VERSION').read_text(encoding='ascii').strip()
w=Path(os.environ.get('TIMEORA_BUILD_WORK',cache/'timeora'/'build'))
output=Path(os.environ.get('TIMEORA_APK_OUTPUT',Path.home()/'Desktop'/f'timeora-v{version}.apk'))
for d in ('gen','classes','dex'): (w/d).mkdir(exist_ok=True,parents=True)
os.environ.update(TEMP=str(w),TMP=str(w))
def run(*args):
    subprocess.run([str(a) for a in args],check=True)
def java(*args):
    run(jdk/'java.exe','-Djava.io.tmpdir='+str(w),*args)
run(tools/'aapt2.exe','compile','--dir','res','-o',w/'res.zip')
run(tools/'aapt2.exe','link','-I',jar,'--manifest','AndroidManifest.xml','--java',w/'gen','-A',root/'core/assets','-0','bin','-o',w/'raw.apk',w/'res.zip')
run(jdk/'javac.exe','-encoding','UTF-8','-source','8','-target','8','-bootclasspath',str(jar)+os.pathsep+str(tools/'core-lambda-stubs.jar'),'-d',w/'classes','Main.java',*list((w/'gen').rglob('R.java')))
java('-cp',tools/'lib/d8.jar','com.android.tools.r8.D8','--min-api','26','--lib',jar,'--output',w/'dex',*list((w/'classes').rglob('*.class')))
with zipfile.ZipFile(w/'raw.apk','a') as z:z.write(w/'dex/classes.dex','classes.dex')
run(tools/'zipalign.exe','-f','4',w/'raw.apk',w/'aligned.apk')
key=root/'signing/timeora.p12'
key.parent.mkdir(exist_ok=True)
password=key.with_suffix('.secret')
if not key.exists():
    with password.open('x') as f:f.write(secrets.token_hex(24))
    run(jdk/'keytool.exe','-genkeypair','-keystore',key,'-storepass:file',password,'-alias','timeora','-keyalg','RSA','-keysize','3072','-validity','10000','-dname','CN=Timeora')
sign=['-jar',tools/'lib/apksigner.jar']
java(*sign,'sign','--ks',key,'--ks-pass','file:'+str(password),'--out',w/'signed.apk',w/'aligned.apk')
java(*sign,'verify','--verbose',w/'signed.apk')
if output.exists(): raise FileExistsError(f'Refusing to overwrite existing APK: {output}')
output.parent.mkdir(parents=True,exist_ok=True)
shutil.copy2(w/'signed.apk',output)
print(output)
