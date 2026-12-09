import { api } from "../../api/ferrum.js";
import { ErroApi } from "../../api/cliente.js";
import { useFormulario } from "../../hooks/useFormulario.js";
import { hojeISO } from "../../util/formatacao.js";
import Campo from "../ui/Campo.jsx";
import Alerta from "../ui/Alerta.jsx";
import EstadoVazio from "../ui/EstadoVazio.jsx";

export default function FormDevolucao({ abertos, aoRegistrada }) {
  const vazio = { emprestimoId: "", dataDevolucao: hojeISO() };
  const { valores: v, erros, enviando, alterar, enviar, redefinir } = useFormulario(vazio);

  async function submeter(evento) {
    evento.preventDefault();
    await enviar(async ({ emprestimoId, dataDevolucao }) => {
      if (!emprestimoId) throw new ErroApi(422, "Selecione um empréstimo.", { emprestimo: "Selecione um empréstimo em aberto." });
      const emprestimo = await api.registrarDevolucao(emprestimoId, { dataDevolucao });
      redefinir(vazio);
      aoRegistrada(emprestimo);
    });
  }

  if (abertos.length === 0) return <EstadoVazio>Não há empréstimos em aberto.</EstadoVazio>;

  const opcoes = abertos.map((e) => ({ valor: String(e.id), rotulo: `${e.equipamentoNome} — ${e.responsavel}` }));
  return (
    <form onSubmit={submeter} noValidate aria-busy={enviando}>
      <Alerta tipo="erro">{erros.geral}</Alerta>
      <fieldset disabled={enviando}>
        <legend>Dados da devolução</legend>
        <Campo rotulo="Empréstimo em aberto" nome="emprestimoId" tipo="select" vazio="Selecione um empréstimo"
          opcoes={opcoes} valor={v.emprestimoId} aoAlterar={alterar} erro={erros.emprestimo} />
        <Campo rotulo="Data da devolução" nome="dataDevolucao" tipo="date" valor={v.dataDevolucao} aoAlterar={alterar} erro={erros.dataDevolucao} />
      </fieldset>
      <p><button type="submit" disabled={enviando}>{enviando ? "Registrando..." : "Registrar devolução"}</button></p>
    </form>
  );
}
