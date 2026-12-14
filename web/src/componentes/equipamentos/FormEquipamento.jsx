import { useFerrum } from "../../estado/FerrumContext.jsx";
import { useFormulario } from "../../hooks/useFormulario.js";
import { SITUACOES_EQUIPAMENTO, hojeISO } from "../../util/formatacao.js";
import Campo from "../ui/Campo.jsx";
import Alerta from "../ui/Alerta.jsx";

const OPCOES_SITUACAO = Object.entries(SITUACOES_EQUIPAMENTO).map(([valor, rotulo]) => ({ valor, rotulo }));

const VAZIO = {
  nome: "", identificacao: "", descricao: "", categoria: "", situacao: "disponivel",
  responsavel: "", dataEmprestimo: hojeISO(), previsaoDevolucao: "",
  problema: "", dataInicio: hojeISO()
};

/** Converte os campos da tela no corpo esperado pela API (POST ou PUT). */
function montarDados(v, editando) {
  const dados = { nome: v.nome, identificacao: v.identificacao, descricao: v.descricao, categoria: v.categoria };
  if (editando) return dados; // na edição a situação é controlada pelas operações
  dados.situacao = v.situacao;
  if (v.situacao === "emprestado") {
    dados.emprestimo = { responsavel: v.responsavel, dataEmprestimo: v.dataEmprestimo, previsaoDevolucao: v.previsaoDevolucao };
  }
  if (v.situacao === "manutencao") {
    dados.manutencao = { descricao: v.problema, dataInicio: v.dataInicio };
  }
  return dados;
}

/**
 * Formulário único para criar e editar equipamentos.
 * O componente pai informa o que fazer ao enviar (aoEnviar) e ao cancelar (aoCancelar).
 */
export default function FormEquipamento({ inicial, editando = false, rotuloEnviar, aoEnviar, aoCancelar }) {
  const { categorias } = useFerrum();
  const { valores: v, erros, enviando, alterar, enviar } = useFormulario({ ...VAZIO, ...inicial });

  async function submeter(evento) {
    evento.preventDefault();
    await enviar(() => aoEnviar(montarDados(v, editando)));
  }

  return (
    <form onSubmit={submeter} noValidate aria-busy={enviando}>
      <Alerta tipo="erro">{erros.geral}</Alerta>
      <fieldset disabled={enviando}>
        <legend>Dados do equipamento</legend>
        <Campo rotulo="Nome" nome="nome" valor={v.nome} aoAlterar={alterar} erro={erros.nome} required autoFocus />
        <Campo rotulo="Identificação (patrimônio)" nome="identificacao" valor={v.identificacao} aoAlterar={alterar} erro={erros.identificacao} required />
        <Campo rotulo="Categoria" nome="categoria" tipo="select" vazio="Selecione uma categoria" opcoes={categorias}
          valor={v.categoria} aoAlterar={alterar} erro={erros.categoria} required />
        <Campo rotulo="Situação" nome="situacao" tipo="select" opcoes={OPCOES_SITUACAO} valor={v.situacao} aoAlterar={alterar}
          disabled={editando}
          dica={editando
            ? "A situação muda pelas telas de Empréstimos e Manutenções."
            : "Se escolher Emprestado ou Em manutenção, o registro correspondente é criado junto."} />
        <Campo rotulo="Descrição" nome="descricao" tipo="textarea" valor={v.descricao} aoAlterar={alterar} />

        {!editando && v.situacao === "emprestado" && (
          <div>
            <Campo rotulo="Responsável pelo empréstimo" nome="responsavel" valor={v.responsavel} aoAlterar={alterar} erro={erros.emprestimoResponsavel} />
            <Campo rotulo="Data do empréstimo" nome="dataEmprestimo" tipo="date" valor={v.dataEmprestimo} aoAlterar={alterar} erro={erros.emprestimoData} />
            <Campo rotulo="Previsão de devolução" nome="previsaoDevolucao" tipo="date" valor={v.previsaoDevolucao} aoAlterar={alterar} erro={erros.emprestimoPrevisao} />
          </div>
        )}
        {!editando && v.situacao === "manutencao" && (
          <div>
            <Campo rotulo="Problema ou serviço" nome="problema" tipo="textarea" valor={v.problema} aoAlterar={alterar} erro={erros.manutencaoDescricao} />
            <Campo rotulo="Início da manutenção" nome="dataInicio" tipo="date" valor={v.dataInicio} aoAlterar={alterar} erro={erros.manutencaoData} />
          </div>
        )}
      </fieldset>
      <p>
        <button type="submit" disabled={enviando}>{enviando ? "Salvando..." : rotuloEnviar}</button>
        <button type="button" onClick={aoCancelar} disabled={enviando}>Cancelar</button>
      </p>
    </form>
  );
}
