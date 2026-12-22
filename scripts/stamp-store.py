#!/usr/bin/env python3
"""Info.plist for the Mac App Store edition, from the website app's own, and the plist of its Xcode archive."""
import datetime
import plistlib
import subprocess
import sys
from pathlib import Path


def out(*args): return subprocess.check_output(args, text=True).strip()


if sys.argv[1] == "--archive":
    info = plistlib.loads(Path(sys.argv[2]).read_bytes())
    Path(sys.argv[3]).write_bytes(plistlib.dumps({
        "ApplicationProperties": {
            "ApplicationPath": "Applications/Forma.app",
            "Architectures": ["arm64", "x86_64"],
            "CFBundleIdentifier": info["CFBundleIdentifier"],
            "CFBundleShortVersionString": info["CFBundleShortVersionString"],
            "CFBundleVersion": info["CFBundleVersion"],
            "Team": "HBD3XXQK45",
        },
        "ArchiveVersion": 2,
        "CreationDate": datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None),
        "Name": "Forma",
        "SchemeName": "Forma",
    }))
    sys.exit()

source, target, identifier, build = sys.argv[1:5]
info = plistlib.loads(Path(source).read_bytes())
sdk, sdk_build = out("xcrun", "--sdk", "macosx", "--show-sdk-version"), out("xcrun", "--sdk", "macosx", "--show-sdk-build-version")
version, xcode_build = out("xcodebuild", "-version").splitlines()
parts = ([int(n) for n in version.split()[1].split(".")] + [0, 0])[:3]
info.update({
    "CFBundleIdentifier": identifier,
    "CFBundleVersion": build or info["CFBundleVersion"],
    "CFBundleInfoDictionaryVersion": "6.0",
    "CFBundleDevelopmentRegion": "en",
    "CFBundleSupportedPlatforms": ["MacOSX"],
    "LSApplicationCategoryType": "public.app-category.graphics-design",
    # Password-protected prototypes use the system's own Web Crypto; no cryptography is bundled.
    "ITSAppUsesNonExemptEncryption": False,
    "DTPlatformName": "macosx", "DTPlatformVersion": sdk, "DTPlatformBuild": sdk_build,
    "DTSDKName": "macosx" + sdk, "DTSDKBuild": sdk_build,
    "DTXcode": f"{parts[0]:02d}{parts[1]}{parts[2]}", "DTXcodeBuild": xcode_build.split()[-1],
    "BuildMachineOSBuild": out("sw_vers", "-buildVersion"),
})
Path(target).write_bytes(plistlib.dumps(info))
