#!/bin/sh
# Makes the .deb, .rpm and .AppImage from a folder with the program: `codered`, `lib/` and the
# licences, as CI lays them out. Run on the machine type they're for: scripts/package-linux.sh FOLDER OUT
# Needs dpkg-deb, rpmbuild, mksquashfs, curl and, for what the AppImage carries, libxkbcommon and libxcb-randr.
set -eu
from=$(cd "$1" && pwd) && mkdir -p "$2" && out=$(cd "$2" && pwd)
cd "$(dirname "$0")/.."
version=$(sed -n 's/^ *version: "\(.*\)".*/\1/p' app/package.blood | head -1)
case "$(uname -m)" in
    x86_64) name=x64 deb=amd64 rpm=x86_64 sum=2fca8b443c92510f1483a883f60061ad09b46b978b2631c807cd873a47ec260d ;;
    aarch64) name=arm64 deb=arm64 rpm=aarch64 sum=00cbdfcf917cc6c0ff6d3347d59e0ca1f7f45a6df1a428a0d6d8a78664d87444 ;;
    *) echo "No packages for $(uname -m)"; exit 1 ;;
esac
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT

# What all three put in place, under /usr.
root="$work/root"
mkdir -p "$root/usr/lib/codered/lib" "$root/usr/bin" "$root/usr/share/applications" "$root/usr/share/doc/codered" \
    "$root/usr/share/icons/hicolor/scalable/apps" "$root/usr/share/icons/hicolor/1024x1024/apps"
install -m 755 "$from/codered" "$root/usr/lib/codered/codered"
install -m 755 "$from/lib/libwgpu_native.so" "$root/usr/lib/codered/lib/"
if [ -d "$from/exthost" ]; then
    mkdir -p "$root/usr/lib/codered/exthost"
    for f in "$from/exthost/"*; do [ -f "$f" ] && install -m 644 "$f" "$root/usr/lib/codered/exthost/"; done
    if [ -f "$from/exthost/rg/linux-$name/rg" ]; then
        mkdir -p "$root/usr/lib/codered/exthost/rg/linux-$name"
        install -m 755 "$from/exthost/rg/linux-$name/rg" "$root/usr/lib/codered/exthost/rg/linux-$name/rg"
    fi
fi
ln -s ../lib/codered/codered "$root/usr/bin/codered"
install -m 644 packaging/linux/codered.desktop "$root/usr/share/applications/"
install -m 644 assets/icon.svg "$root/usr/share/icons/hicolor/scalable/apps/codered.svg"
install -m 644 assets/icon.png "$root/usr/share/icons/hicolor/1024x1024/apps/codered.png"
install -m 644 LICENSE THIRD_PARTY_NOTICES.md UNICODE-LICENSE.txt "$root/usr/share/doc/codered/"

# Debian and Ubuntu.
cp -a "$root" "$work/deb"; mkdir "$work/deb/DEBIAN"
cp LICENSE "$work/deb/usr/share/doc/codered/copyright"
cat > "$work/deb/DEBIAN/control" <<X
Package: codered
Version: $version
Architecture: $deb
Maintainer: CodeRed <noreply@github.com>
Homepage: https://github.com/quanliew28/CodeRed
Section: editors
Priority: optional
Installed-Size: $(du -sk "$root" | cut -f1)
Depends: libc6 (>= 2.38), libgcc-s1, libwayland-client0, libxkbcommon0, libxcb1, libxcb-randr0, libharfbuzz0b, libfontconfig1, libfreetype6
Recommends: mesa-vulkan-drivers, xdg-utils, git
Description: Native code editor that works the way VS Code does
 CodeRed edits, searches, builds, debugs and commits with VS Code's
 settings, default keys and themes, without a browser engine.
 This is a developer preview.
X
dpkg-deb --root-owner-group -Zxz --build "$work/deb" "$out/codered-linux-$name.deb" >/dev/null

# Fedora and openSUSE. What it needs is read from the program, except the library it brings itself.
mkdir -p "$work/rpm"
cat > "$work/codered.spec" <<X
Name: codered
Version: $version
Release: 1
Summary: Native code editor that works the way VS Code does
License: MIT
URL: https://github.com/quanliew28/CodeRed
Recommends: mesa-vulkan-drivers
Recommends: xdg-utils
Recommends: git
%global __requires_exclude ^libwgpu_native
%global __provides_exclude_from ^/usr/lib/codered/
%global debug_package %{nil}
%global __strip /bin/true
%global _build_id_links none
%description
CodeRed edits, searches, builds, debugs and commits with VS Code's settings,
default keys and themes, without a browser engine. This is a developer preview.
%install
cp -a "$root/." "%{buildroot}/"
%files
/usr/bin/codered
/usr/lib/codered
/usr/share/applications/codered.desktop
/usr/share/icons/hicolor/scalable/apps/codered.svg
/usr/share/icons/hicolor/1024x1024/apps/codered.png
%doc /usr/share/doc/codered
X
rpmbuild -bb --quiet --target "$rpm" --define "_topdir $work/rpm" --define "_binary_payload w19.zstdio" "$work/codered.spec"
cp "$work/rpm/RPMS/$rpm/"codered-*.rpm "$out/codered-linux-$name.rpm"

# Anywhere else: one file that runs as it is. It carries two small libraries a desktop may lack; the
# rest (fonts, Wayland, graphics) has to be the system's own.
app="$work/app"; cp -a "$root" "$app"
install -m 755 packaging/linux/AppRun "$app/AppRun"
cp packaging/linux/codered.desktop "$app/"; cp assets/icon.png "$app/codered.png"; ln -s codered.png "$app/.DirIcon"
for l in libxkbcommon.so.0 libxcb-randr.so.0; do
    at=$(ldconfig -p | awk -v l="$l" '$1 == l { print $NF; exit }'); [ -n "$at" ] || { echo "$l isn't installed"; exit 1; }
    cp -L "$at" "$app/usr/lib/codered/lib/$l"
done
curl -fsSLo "$work/runtime" "https://github.com/AppImage/type2-runtime/releases/download/20251108/runtime-$(uname -m)"
echo "$sum  $work/runtime" | sha256sum -c - >/dev/null
mksquashfs "$app" "$work/app.sqfs" -root-owned -noappend -quiet -no-progress -comp zstd >/dev/null
cat "$work/runtime" "$work/app.sqfs" > "$out/codered-linux-$name.AppImage"
chmod +x "$out/codered-linux-$name.AppImage"
ls -l "$out"
