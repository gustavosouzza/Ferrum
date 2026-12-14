import { useState } from "react";
import { useFerrum } from "../../estado/FerrumContext.jsx";
import { motivoBloqueioExclusao } from "../../util/regras.js";
import DialogoConfirmacao from "../ui/DialogoConfirmacao.jsx";
import Icone from "../ui/Icone.jsx";

/**
 * Botão de exclusão com confirmação. Usado na listagem e na tela de detalhes.
 * Avisa o componente pai pela função aoExcluido quando a exclusão termina.
 */
export default function ExcluirEquipamento({ equipamento, compacto = false, aoExcluido }) {
  const { excluirEquipamento, notificar } = useFerrum();
  const [confirmando, setConfirmando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const bloqueio = motivoBloqueioExclusao(equipamento);

  async function confirmar() {
    setExcluindo(true);
    try {
      await excluirEquipamento(equipamento.id);
      notificar(`"${equipamento.nome}" foi excluído.`);
      setConfirmando(false);
      aoExcluido?.();
    } catch (erro) {
      setConfirmando(false);
      notificar(erro.message, "erro");
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className={compacto ? "icone-botao icone-perigo" : "perigo"}
        disabled={Boolean(bloqueio)}
        title={bloqueio ? `Não pode ser excluído: ${bloqueio}` : compacto ? "Excluir" : undefined}
        onClick={() => setConfirmando(true)}
      >
        {compacto ? <Icone nome="lixeira" tamanho={17} /> : "Excluir"}
        <span className="visualmente-oculto">{compacto ? "Excluir" : ""} {equipamento.nome}</span>
      </button>
      {bloqueio && !compacto && <small className="dica-campo">Exclusão indisponível: {bloqueio}</small>}
      <DialogoConfirmacao
        aberto={confirmando}
        titulo="Excluir equipamento?"
        rotuloConfirmar="Sim, excluir"
        processando={excluindo}
        aoConfirmar={confirmar}
        aoCancelar={() => setConfirmando(false)}
      >
        <p>
          <strong>{equipamento.nome}</strong> ({equipamento.identificacao}) será removido do cadastro.
          Esta ação não pode ser desfeita.
        </p>
      </DialogoConfirmacao>
    </>
  );
}
