import { dadosRevisao } from "../../../lib/aprendizado/dadosRevisao";
export const GET = async () => Response.json(await dadosRevisao("en"));
