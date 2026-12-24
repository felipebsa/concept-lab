// Duas pessoas mudam o mesmo elemento ao mesmo tempo. Só Node.
// Two people change the same element at the same time. Just Node.
//
// A regra é a de shouldDiscardRemoteElement (Excalidraw), resumida: maior versão ganha,
// e no empate ganha o menor número sorteado. / Highest version wins; on a tie, the lowest nonce.
const comSorteio = (meu, seu) =>
  meu.version > seu.version || (meu.version === seu.version && meu.versionNonce <= seu.versionNonce) ? meu : seu;
const soVersao = (meu, seu) => (meu.version >= seu.version ? meu : seu);

const ana = { x: 50, color: "black", version: 5, versionNonce: 10 }; // moveu / moved it
const bia = { x: 0, color: "green", version: 5, versionNonce: 99 }; // pintou / painted it

const ver = (e) => `x=${e.x} ${e.color}`;
for (const [nome, regra] of [["version only", soVersao], ["version + nonce", comSorteio]]) {
  const telaDaAna = regra(ana, bia);
  const telaDaBia = regra(bia, ana);
  const iguais = ver(telaDaAna) === ver(telaDaBia);
  console.log(`${nome.padEnd(16)} ana sees ${ver(telaDaAna).padEnd(11)}  bia sees ${ver(telaDaBia).padEnd(11)}  ${iguais ? "same" : "DIFFERENT"}`);
}
