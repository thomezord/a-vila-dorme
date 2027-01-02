#!/usr/bin/env bash
# Assina o pacote da loja com a chave de envio, que fica FORA do repositório.
# Uso: CHAVE_SENHA=... ferramentas/assina.sh <pacote sem assinatura.aab> <chave.jks> <saida.aab>
set -e
cp "$1" "$3"
jarsigner -keystore "$2" -storepass:env CHAVE_SENHA -keypass:env CHAVE_SENHA -sigalg SHA256withRSA -digestalg SHA-256 "$3" envio > /dev/null
jarsigner -verify "$3" | grep -i verified
keytool -printcert -jarfile "$3" | grep -E "Owner|SHA256:|until"
