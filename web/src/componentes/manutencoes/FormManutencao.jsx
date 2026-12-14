import { api } from "../../api/ferrum.js";
import { useFormulario } from "../../hooks/useFormulario.js";
import { hojeISO } from "../../util/formatacao.js";
import Campo from "../ui/Campo.jsx";
import Alerta from "../ui/Alerta.jsx";
import EstadoVazio from "../ui/EstadoVazio.jsx";

const SITUACOES = [
  { valor: "em-andamento", rotulo: "Em andamento" },
  { valor: "concluida", rotulo: "Já concluída" }
];

export default function FormManutencao({ equipamentos, equipamentoInicial = "", aoRegistrada }) {
  const vazio = { equipamentoId: "", descricao: "", dataInicio: hojeISO(), situacao: "em-andamento", observacoes: "" };
  const { valores: v, erros, enviando, alterar, enviar, redefinir } =
    useFormulario({ ...vazio, equipamentoId: String(equipamentoInicial) });

  async function submeter(evento) {
    evento.preventDefault();
    await enviar(async (dados) => {
      const manutencao = await api.registrarManutencao(dados);
      redefinir(vazio);
      aoRegistrada(manutencao);
    });
  }

  if (equipamentos.length === 0) {
    return <EstadoVazio>Não há equipamentos disponíveis para manutenção no momento.</EstadoVazio>;
  }

  const opcoes = equipamentos.map((e) => ({ valor: String(e.id), rotulo: `${e.nome} (${e.identificacao})` }));
  return (
    <form onSubmit={submeter} noValidate aria-busy={enviando}>
      <Alerta tipo="erro">{erros.geral}</Alerta>
      <fieldset disabled={enviando}>
        <legend>Dados da manutenção</legend>
        <Campo rotulo="Equipamento" nome="equipamentoId" tipo="select" vazio="Selecione um equipamento"
          opcoes={opcoes} valor={v.equipamentoId} aoAlterar={alterar} erro={erros.equipamento} largo />
        <Campo rotulo="Situação" nome="situacao" tipo="select" opcoes={SITUACOES} valor={v.situacao} aoAlterar={alterar} />
        <Campo rotulo="Data de início" nome="dataInicio" tipo="date" valor={v.dataInicio} aoAlterar={alterar} erro={erros.dataInicio} />
        <Campo rotulo="Problema ou serviço" nome="descricao" tipo="textarea" valor={v.descricao} aoAlterar={alterar} erro={erros.descricao} />
        <Campo rotulo="Observações" nome="observacoes" tipo="textarea" valor={v.observacoes} aoAlterar={alterar} />
      </fieldset>
      <p><button type="submit" disabled={enviando}>{enviando ? "Registrando..." : "Registrar manutenção"}</button></p>
    </form>
  );
}
