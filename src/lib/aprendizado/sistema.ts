/**
 * O sistema aberto: as portas por onde passa o pedido "criar contrato" do Nidaris, na ordem real do código.
 * Usado na abertura, na faixa das aulas e no campo `portas` dos conceitos. Os textos ficam em i18n/aprendizado.ts.
 */
export const portas = ["tela", "login", "dados", "imovel", "inquilino", "banco"] as const;
export type Porta = (typeof portas)[number];

const COMMIT = "aa5384ab89ee70c95060e2b6d914a9c3b5404ca1";
const fonte = (caminho: string, linhas: string) => ({
  caminho,
  linhas,
  url: `https://github.com/felipebsa/LocTis/blob/${COMMIT}/${caminho}#L${linhas.replace("-", "-L")}`,
});
const ROTA = "backend/app/routes/contract.py";

/** Trechos resumidos. `forte` é a linha que decide se o pedido passa. A tela não tem código: é o pedido enviado. */
export const trechos: Record<Porta, { linhas: string[]; forte: number; fonte?: ReturnType<typeof fonte> }> = {
  tela: {
    linhas: ["POST /contract/register", "{", '  "property_id": 42,', '  "client_id": 3,', '  "value": 1500,', '  "start_date": "2027-01-01",', '  "end_date": "2027-12-31",', '  "status": "pending",', '  "extra_data": {}', "}"],
    forte: 0,
  },
  login: {
    linhas: ["def get_current_user(token, db):", "    landlord = landlord_from_token(", '        token, "access", db)', "    if landlord is None:", "        raise HTTPException(", "            status_code=401)", "    return landlord"],
    forte: 3,
    fonte: fonte("backend/app/core/security.py", "77-81"),
  },
  dados: {
    linhas: ["class SchemaContractCreate(BaseModel):", "    property_id: int", "    client_id: int", "    value: MoneyInput", "    start_date: ContractDate", "    end_date: ContractDate", "    status: ContractStatus"],
    forte: 2,
    fonte: fonte("backend/app/schemas/contract.py", "11-19"),
  },
  imovel: {
    linhas: ["query_p = select(Property).where(and_(", "    Property.id == contract.property_id,", "    in_use(Property, cl.id)))", "", "if get_query_p is None:", "    raise HTTPException(status_code=404)"],
    forte: 2,
    fonte: fonte(ROTA, "36-39"),
  },
  inquilino: {
    linhas: ["query_c = select(Client).where(and_(", "    Client.id == contract.client_id,", "    in_use(Client, cl.id)))", "", "if get_query_c is None:", "    raise HTTPException(status_code=404)"],
    forte: 2,
    fonte: fonte(ROTA, "41-44"),
  },
  banco: {
    linhas: ["db.add(db_contract)", "try:", "    db.commit()", "    db.refresh(db_contract)", "except IntegrityError:", "    db.rollback()", "    raise HTTPException(status_code=400)"],
    forte: 2,
    fonte: fonte(ROTA, "60-68"),
  },
};

/** `para`: a porta em que o pedido termina. Só o primeiro é gravado. */
export const pedidos = [
  { id: "valido", para: "banco", status: 201 },
  { id: "sem-login", para: "login", status: 401 },
  { id: "dado-faltando", para: "dados", status: 422 },
  { id: "outra-pessoa", para: "imovel", status: 404 },
  { id: "datas-trocadas", para: "banco", status: 400 },
] as const satisfies { id: string; para: Porta; status: number }[];
export type Pedido = (typeof pedidos)[number]["id"];

/** O palpite comparado com o que acontece: 0 acertou, -1 o pedido parou antes, 1 foi mais longe. */
export const comparar = (palpite: Porta, para: Porta): -1 | 0 | 1 =>
  Math.sign(portas.indexOf(para) - portas.indexOf(palpite)) as -1 | 0 | 1;
