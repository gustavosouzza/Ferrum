import { useNavigate } from "react-router-dom";
import { useFerrum } from "../estado/FerrumContext.jsx";
import CabecalhoPagina from "../componentes/ui/CabecalhoPagina.jsx";
import Secao from "../componentes/ui/Secao.jsx";
import FormEquipamento from "../componentes/equipamentos/FormEquipamento.jsx";

/** Passo "criar" da jornada. */
export default function EquipamentoNovo() {
  const navigate = useNavigate();
  const { criarEquipamento, notificar } = useFerrum();

  async function salvar(dados) {
    const novo = await criarEquipamento(dados); // se a API recusar, o formulário mostra os erros
    notificar(`"${novo.nome}" cadastrado com sucesso.`);
    navigate(`/equipamentos/${novo.id}`);
  }

  return (
    <>
      <CabecalhoPagina titulo="Novo equipamento" />
      <Secao titulo="Dados do equipamento" descricao="Nome, patrimônio e categoria são obrigatórios. O patrimônio não pode se repetir." className="formulario">
        <FormEquipamento rotuloEnviar="Cadastrar equipamento" aoEnviar={salvar} aoCancelar={() => navigate("/equipamentos")} />
      </Secao>
    </>
  );
}
