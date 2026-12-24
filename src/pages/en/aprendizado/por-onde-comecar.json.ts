import { dadosComecar } from "../../../lib/aprendizado/dadosComecar";
export const GET = async () => Response.json(await dadosComecar("en"));
