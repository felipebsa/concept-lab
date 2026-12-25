/**
 * O sistema aberto: as portas por onde passa o pedido "criar contrato" do Nidaris, na ordem real do código.
 * Usado na abertura, na faixa das aulas e no campo `portas` dos conceitos. Os textos ficam em i18n/aprendizado.ts.
 */
export const portas = ["tela", "login", "dados", "imovel", "inquilino", "banco"] as const;
export type Porta = (typeof portas)[number];

/** Os dois conceitos que cada porta sugere na abertura, escolhidos à mão. O campo `portas` do conceito é mais amplo. */
export const aprenda: Record<Porta, [string, string]> = {
  tela: ["pedido-http", "o-que-e-uma-api"],
  login: ["sessao-e-token", "codigos-de-status"],
  dados: ["validacao-com-pydantic", "dinheiro-exato"],
  imovel: ["autorizacao-por-dono", "codigos-de-status"],
  inquilino: ["autorizacao-por-dono", "injecao-de-dependencia"],
  banco: ["transacao", "restricoes-no-banco"],
};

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
    linhas: ["def get_current_user(", "    token: str = Depends(oauth2_scheme),", "    db: Session = Depends(get_db)):", "    landlord = landlord_from_token(...)", "    if landlord is None:", "        raise HTTPException(status_code=401)"],
    forte: 1,
    fonte: fonte("backend/app/core/security.py", "77-81"),
  },
  dados: {
    linhas: ["class SchemaContractCreate(BaseModel):", "    property_id: int", "    client_id: int", "    value: MoneyInput", "    start_date: ContractDate", "    end_date: ContractDate", "    status: ContractStatus"],
    forte: 2,
    fonte: fonte("backend/app/schemas/contract.py", "11-19"),
  },
  imovel: {
    linhas: ["query_p = select(Property).where(and_(", "    Property.id == contract.property_id,", "    in_use(Property, cl.id)))", "get_query_p = db.execute(query_p)...", "if get_query_p is None:", "    raise HTTPException(status_code=404)"],
    forte: 2,
    fonte: fonte(ROTA, "36-39"),
  },
  inquilino: {
    linhas: ["query_c = select(Client).where(and_(", "    Client.id == contract.client_id,", "    in_use(Client, cl.id)))", "get_query_c = db.execute(query_c)...", "if get_query_c is None:", "    raise HTTPException(status_code=404)"],
    forte: 2,
    fonte: fonte(ROTA, "41-44"),
  },
  banco: {
    linhas: ["db.add(db_contract)", "try:", "    db.commit()", "except IntegrityError:", "    db.rollback()", "    raise HTTPException(status_code=400)"],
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

/** O mesmo aluguel em cada porta: texto na tela e no pedido, número exato depois que os dados são conferidos. */
export const aluguel: Record<Porta, string> = {
  tela: "R$ 1.500,00",
  login: '"value": 1500',
  dados: "Decimal(1500)",
  imovel: "Decimal(1500)",
  inquilino: "Decimal(1500)",
  banco: "1500.00",
};

export const respostas: Record<(typeof pedidos)[number]["status"], string> = {
  201: "201 Created",
  400: "400 Bad Request",
  401: "401 Unauthorized",
  404: "404 Not Found",
  422: "422 Unprocessable Content",
};
