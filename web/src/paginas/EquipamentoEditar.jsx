import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api/ferrum.js";
import { useFerrum } from "../estado/FerrumContext.jsx";
import { useConsulta } from "../hooks/useConsulta.js";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import Secao from "../componentes/ui/Secao.jsx";
import Carregando from "../componentes/ui/Carregando.jsx";
import MensagemErro from "../componentes/ui/MensagemErro.jsx";
import Icone from "../componentes/ui/Icone.jsx";
import FormEquipamento from "../componentes/equipamentos/FormEquipamento.jsx";
import EquipamentoInexistente from "./EquipamentoInexistente.jsx";

/** Passo "editar" da jornada: o mesmo formulário do cadastro, preenchido com os dados atuais. */
export default function EquipamentoEditar() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { atualizarEquipamento, notificar } = useFerrum();
  const { dados, carregando, erro, recarregar } = useConsulta(() => api.buscarEquipamento(id), [id]);

  async function salvar(alteracoes) {
    const equipamento = await atualizarEquipamento(Number(id), alteracoes);
    notificar(`"${equipamento.nome}" atualizado com sucesso.`);
    navigate(`/equipamentos/${id}`);
  }

  if (erro?.status === 404) return <EquipamentoInexistente />;

  return (
    <>
      <p className="voltar"><Link to={`/equipamentos/${id}`}><Icone nome="voltar" tamanho={16} />Voltar para o equipamento</Link></p>
      <CabecalhoPagina titulo={dados ? `Editar ${dados.nome}` : "Editar equipamento"} />
      {carregando && !dados && <Carregando mensagem="Consultando equipamento..." />}
      {erro && <MensagemErro erro={erro} aoTentarNovamente={recarregar} />}
      {dados && (
        <Secao titulo="Dados do equipamento" descricao="Altere os dados de cadastro e salve para atualizar o equipamento." className="formulario">
          <FormEquipamento
            key={dados.id}
            inicial={dados}
            editando
            rotuloEnviar="Salvar alterações"
            aoEnviar={salvar}
            aoCancelar={() => navigate(`/equipamentos/${id}`)}
          />
        </Secao>
      )}
    </>
  );
}
