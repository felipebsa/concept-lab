/** Os caminhos do sistema aberto, na ordem em que aparecem no site. */
import { rotas } from "../rotas.ts";
import { contrato } from "../sistema-contrato/textos.ts";
import { login } from "./textos-login.ts";
import { migracao } from "./textos-migracao.ts";
import { lista } from "./textos-servicos.ts";

export const caminhos = [
  { rota: rotas.caminhoLogin, textos: login },
  { rota: rotas.caminhoServicos, textos: lista },
  { rota: rotas.caminhoContrato, textos: contrato },
  { rota: rotas.caminhoMigracao, textos: migracao },
];
