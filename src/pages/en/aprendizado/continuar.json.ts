import { dadosContinuar } from "../../../lib/aprendizado/dadosContinuar";
export const GET = async () => Response.json(await dadosContinuar("en"));
