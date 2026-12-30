// Põe o jogo dentro do app: exatamente os arquivos do site listados em versao.json, mais o próprio versao.json.
import { cpSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname } from 'node:path';
rmSync('www', { recursive: true, force: true });
const { v, arquivos } = JSON.parse(readFileSync('../versao.json', 'utf8'));
for (const [nome, digital] of arquivos) {
  if (createHash('sha256').update(readFileSync('../' + nome)).digest('hex') !== digital) throw Error(`${nome} mudou depois do carimbo: rode python3 ferramentas/versao.py`);
  mkdirSync('www/' + dirname(nome), { recursive: true }); cpSync('../' + nome, 'www/' + nome);
}
cpSync('../versao.json', 'www/versao.json');
console.log('www pronto, versão', v, arquivos.length, 'arquivos');
