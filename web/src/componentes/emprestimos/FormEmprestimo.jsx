import { api } from "../../api/ferrum.js";
import { useFormulario } from "../../hooks/useFormulario.js";
import { hojeISO } from "../../util/formatacao.js";
import Campo from "../ui/Campo.jsx";
import Alerta from "../ui/Alerta.jsx";
import EstadoVazio from "../ui/EstadoVazio.jsx";

export default function FormEmprestimo({ equipamentos, equipamentoInicial = "", aoRegistrado }) {
  const vazio = { equipamentoId: "", responsavel: "", dataEmprestimo: hojeISO(), previsaoDevolucao: "", observacoes: "" };
  const { valores: v, erros, enviando, alterar, enviar, redefinir } =
    useFormulario({ ...vazio, equipamentoId: String(equipamentoInicial) });

  async function submeter(evento) {
    evento.preventDefault();
    await enviar(async (dados) => {
      const emprestimo = await api.registrarEmprestimo(dados);
      redefinir(vazio);
      aoRegistrado(emprestimo);
    });
  }

  if (equipamentos.length === 0) {
    return <EstadoVazio>Não há equipamentos disponíveis para empréstimo no momento.</EstadoVazio>;
  }

  const opcoes = equipamentos.map((e) => ({ valor: String(e.id), rotulo: `${e.nome} (${e.identificacao})` }));
  return (
    <form onSubmit={submeter} noValidate aria-busy={enviando}>
      <Alerta tipo="erro">{erros.geral}</Alerta>
      <fieldset disabled={enviando}>
        <legend>Dados do empréstimo</legend>
        <Campo rotulo="Equipamento" nome="equipamentoId" tipo="select" vazio="Selecione um equipamento disponível"
          opcoes={opcoes} valor={v.equipamentoId} aoAlterar={alterar} erro={erros.equipamento} />
        <Campo rotulo="Responsável" nome="responsavel" valor={v.responsavel} aoAlterar={alterar} erro={erros.responsavel} />
        <Campo rotulo="Data do empréstimo" nome="dataEmprestimo" tipo="date" valor={v.dataEmprestimo} aoAlterar={alterar} erro={erros.dataEmprestimo} />
        <Campo rotulo="Previsão de devolução" nome="previsaoDevolucao" tipo="date" valor={v.previsaoDevolucao} aoAlterar={alterar} erro={erros.previsaoDevolucao} />
        <Campo rotulo="Observações" nome="observacoes" tipo="textarea" valor={v.observacoes} aoAlterar={alterar} />
      </fieldset>
      <p><button type="submit" disabled={enviando}>{enviando ? "Registrando..." : "Registrar empréstimo"}</button></p>
    </form>
  );
}
