#!/usr/bin/env python3
"""Gera banco/regras.json, as regras do Realtime Database. Publicar no console do Firebase, em Regras."""
import json, os
FOLHA = "newData.hasChildren() || !newData.isString() || newData.val().length <= 40"
def livre(n, i=0):
    d = {".validate": FOLHA if n else "!newData.hasChildren() && (!newData.isString() || newData.val().length <= 40)"}
    if n:
        k = f"$k{i}"; f = livre(n - 1, i + 1); f[".validate"] = f"{k}.length <= 40 && ({f['.validate']})"; d[k] = f
    return d
txt = lambda n: {".validate": f"newData.isString() && newData.val().length <= {n}"}
num, sim = {".validate": "newData.isNumber()"}, {".validate": "newData.isBoolean()"}
nao = {".validate": False}
DENTRO = "data.child('q').child(auth.uid).exists()"
VELHA = "data.child('meta/criado').val() < now - 86400000"
RAIZ = "root.child('vila').child($c)"
sala = {
  ".read": f"auth != null && {DENTRO}",
  # cria sala nova; quem está dentro altera; só quem abriu apaga; sala com mais de um dia pode ser limpa ou reaproveitada
  ".write": f"auth != null && ((!data.exists() && newData.exists()) || ({DENTRO} && (newData.exists() || data.child('q').child(auth.uid).val() === data.child('meta/dono').val())) || ({VELHA} && (!newData.exists() || newData.child('meta/criado').val() === now)))",
  ".validate": "$c.matches(/^[A-Z][A-Z][A-Z][A-Z]$/) && newData.hasChildren(['meta', 'j', 'q']) && (newData.child('meta/criado').val() !== now || newData.child('q').child(auth.uid).val() === newData.child('meta/dono').val())",
  "q": {"$u": {
    ".read": "auth != null && auth.uid === $u",
    ".write": f"auth != null && auth.uid === $u && !data.exists() && newData.exists() && {RAIZ}.child('meta/fase').val() === 'sala'",
    ".validate": f"newData.isString() && newData.val().length <= 24 && (newData.val() === data.val() || ($u === auth.uid && !data.exists() && newData.val() !== {RAIZ}.child('meta/dono').val()))"}},
  "meta": {
    ".read": "auth != null", ".validate": "newData.hasChildren(['fase', 'dono', 'criado', 'seq'])",
    "fase": {".validate": "newData.isString() && newData.val().matches(/^(sala|folheto|noite|dia|berlinda|juri|voto|tiro|fim)$/)"},
    "criado": {".validate": "newData.isNumber() && (newData.val() === data.val() || newData.val() === now)"},
    "dono": {".validate": f"newData.isString() && newData.val().length <= 24 && (!data.exists() || newData.val() === data.val() || {RAIZ}.child('q').child(auth.uid).val() === data.val() || {RAIZ}.child('meta/criado').val() < now - 86400000)"},
    "seq": num, "rodada": num, "partida": num, "jul": num, "t0": num, "ate": num, "reu": txt(24), "cac": txt(24), "depois": txt(12), "tv": sim, "$x": nao},
  "regras": {"debate": num, "defesa": num, "modo": txt(12), "voto": txt(12), "revela": txt(12), "arrepio": sim, "aberto": sim, "veTudo": sim, "estreia": sim, "$x": nao},
  "elenco": {"$r": {".validate": "$r.length <= 14 && newData.isNumber() && newData.val() >= 0 && newData.val() <= 16"}},
  "j": {"$p": {".validate": "$p.length <= 24 && newData.hasChildren(['nome'])", "nome": txt(20), "sim": txt(14), "cor": txt(14), "papel": txt(14), "ord": num, "bot": sim, "on": sim, "vivo": sim, "saiu": livre(1), "$x": nao}},
}
ESTADO = ['noite', 'ac', 'dormir', 'juri', 'voto', 'tiro', 'ok', 'arr', 'par', 'priv', 'ult', 'hist', 'fim', 'mudos', 'est', 'saidas', 'def']
sala['$x'] = livre(6, 1); sala['$x']['.validate'] = f"$x.matches(/^({'|'.join(ESTADO)})$/)"
regras = {"rules": {
  # versão da família (thomezord.github.io/Uivo): continua aberta, como sempre foi; p_ era a pasta do piloto
  "games": {"$code": {".read": "!$code.beginsWith('p_')", ".write": "!$code.beginsWith('p_')"}},
  "vila": {"$c": sala},
  "feedback": {"$id": {".write": "!data.exists() && newData.exists()", ".validate": "newData.child('nota').isString() && newData.child('nota').val().length <= 10 && newData.child('texto').isString() && newData.child('texto').val().length <= 400"}},
}}
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'regras.json')
open(p, 'w').write(json.dumps(regras, ensure_ascii=False, separators=(',', ':')) + '\n'); print(len(json.dumps(regras)))
