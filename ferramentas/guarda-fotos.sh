#!/usr/bin/env bash
# Usado pela compilação na nuvem: guarda as fotos do app no ramo "capturas", numa pasta por aparelho.
set -e
mkdir -p "$2"; nome=$1; pasta=$(cd "$2" && pwd); t=$(mktemp -d)
url=$(git -C "$(dirname "$0")/.." config remote.origin.url)
cab=$(git -C "$(dirname "$0")/.." config --includes --get-all http.https://github.com/.extraheader || true)
git init -q "$t"; cd "$t"; git config http.https://github.com/.extraheader "$cab"; git remote add origin "$url"
git fetch -q --depth 1 origin capturas && git checkout -q -b capturas FETCH_HEAD || git checkout -q --orphan capturas
rm -rf "$nome"; cp -r "$pasta" "$nome"; echo "${GITHUB_SHA}" > "$nome/versao.txt"
git add -A; git -c user.name=compilacao -c user.email=compilacao@users.noreply.github.com commit -qm "Fotos: $nome"; for i in 1 2 3 4 5; do git push -q origin capturas && exit 0; sleep $((RANDOM%8+3)); git -c user.name=compilacao -c user.email=compilacao@users.noreply.github.com pull -q --rebase origin capturas; done; exit 1
