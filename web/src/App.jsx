import { Routes, Route } from "react-router-dom";
import Layout from "./componentes/layout/Layout.jsx";
import Dashboard from "./paginas/Dashboard.jsx";
import Equipamentos from "./paginas/Equipamentos.jsx";
import EquipamentoDetalhe from "./paginas/EquipamentoDetalhe.jsx";
import EquipamentoNovo from "./paginas/EquipamentoNovo.jsx";
import EquipamentoEditar from "./paginas/EquipamentoEditar.jsx";
import Emprestimos from "./paginas/Emprestimos.jsx";
import Manutencoes from "./paginas/Manutencoes.jsx";
import NaoEncontrada from "./paginas/NaoEncontrada.jsx";

// Mapa de rotas. O Layout é renderizado uma vez e cada página entra no <Outlet />.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="equipamentos" element={<Equipamentos />} />
        <Route path="equipamentos/novo" element={<EquipamentoNovo />} />
        <Route path="equipamentos/:id" element={<EquipamentoDetalhe />} />
        <Route path="equipamentos/:id/editar" element={<EquipamentoEditar />} />
        <Route path="emprestimos" element={<Emprestimos />} />
        <Route path="manutencoes" element={<Manutencoes />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  );
}
