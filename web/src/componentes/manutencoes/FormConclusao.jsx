import { api } from "../../api/ferrum.js";
import { ErroApi } from "../../api/cliente.js";
import { useFormulario } from "../../hooks/useFormulario.js";
import { formatarData, hojeISO } from "../../util/formatacao.js";
import Campo from "../ui/Campo.jsx";
import Alerta from "../ui/Alerta.jsx";
import EstadoVazio from "../ui/EstadoVazio.jsx";

export default function FormConclusao({ abertas, aoConcluida }) {
  const vazio = { manutencaoId: "", dataConclusao: hojeISO() };
  const { valores: v, erros, enviando, alterar, enviar, redefinir } = useFormulario(vazio);

  async function submeter(evento) {
    evento.preventDefault();
    await enviar(async ({ manutencaoId, dataConclusao }) => {
      if (!manutencaoId) throw new ErroApi(422, "Selecione uma manutenção.", { manutencao: "Selecione uma manutenção em andamento." });
      const manutencao = await api.concluirManutencao(manutencaoId, { dataConclusao });
      redefinir(vazio);
      aoConcluida(manutencao);
    });
  }

  if (abertas.length === 0) return <EstadoVazio>Não há manutenções em andamento.</EstadoVazio>;

  const opcoes = abertas.map((m) => ({
    valor: String(m.id),
    rotulo: `${m.equipamentoNome} — desde ${formatarData(m.dataInicio)}`
  }));
  return (
    <form onSubmit={submeter} noValidate aria-busy={enviando}>
      <Alerta tipo="erro">{erros.geral}</Alerta>
      <fieldset disabled={enviando}>
        <legend>Conclusão da manutenção</legend>
        <Campo rotulo="Manutenção em andamento" nome="manutencaoId" tipo="select" vazio="Selecione uma manutenção"
          opcoes={opcoes} valor={v.manutencaoId} aoAlterar={alterar} erro={erros.manutencao} />
        <Campo rotulo="Data de conclusão" nome="dataConclusao" tipo="date" valor={v.dataConclusao} aoAlterar={alterar} erro={erros.dataConclusao} />
      </fieldset>
      <p><button type="submit" disabled={enviando}>{enviando ? "Registrando..." : "Concluir manutenção"}</button></p>
    </form>
  );
}
