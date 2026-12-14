/**
 * Ícones em SVG desenhados para o Ferrum (traço de 1,75 px, cor herdada do texto).
 * Complementam a fonte de ícones de assets.css com os símbolos que ela não tem.
 * São decorativos: o texto ao lado (visível ou oculto) dá o nome acessível.
 */
const TRACOS = {
  olho: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="2.75" />
    </>
  ),
  lapis: (
    <>
      <path d="M4.5 19.5h3.75L18.6 9.15a2.65 2.65 0 0 0-3.75-3.75L4.5 15.75v3.75Z" />
      <path d="m13.4 6.85 3.75 3.75" />
    </>
  ),
  lixeira: (
    <>
      <path d="M4.5 7h15" />
      <path d="M9.25 7V4.75h5.5V7" />
      <path d="m6.5 7 .9 12.25h9.2L17.5 7" />
      <path d="M10 10.75v5M14 10.75v5" />
    </>
  ),
  busca: (
    <>
      <circle cx="10.75" cy="10.75" r="6.25" />
      <path d="m19.5 19.5-4.25-4.25" />
    </>
  ),
  alerta: (
    <>
      <path d="M10.3 4.2 2.9 17.1A2 2 0 0 0 4.6 20h14.8a2 2 0 0 0 1.7-2.9L13.7 4.2a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9.5v4.25" />
      <path d="M12 16.9h.01" />
    </>
  ),
  fechar: <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />,
  voltar: <path d="M19 12H5.5M11 18l-6-6 6-6" />,
  confirmado: (
    <>
      <circle cx="12" cy="12" r="8.75" />
      <path d="m8.4 12.3 2.4 2.4 4.8-5" />
    </>
  ),
  relogio: (
    <>
      <circle cx="12" cy="12" r="8.75" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  tabela: (
    <>
      <rect x="3.75" y="4.75" width="16.5" height="14.5" rx="2" />
      <path d="M3.75 9.75h16.5M3.75 14.5h16.5M9.5 9.75v9.5" />
    </>
  ),
  grafico: (
    <>
      <path d="M4.5 19.5h15" />
      <path d="M7.5 16.5v-5M12 16.5v-9M16.5 16.5v-3" />
    </>
  ),
  caixa: (
    <>
      <path d="M3.75 7.5 12 3.75l8.25 3.75v9L12 20.25 3.75 16.5v-9Z" />
      <path d="M3.75 7.5 12 11.25l8.25-3.75M12 11.25v9" />
    </>
  )
};

export default function Icone({ nome, tamanho = 18, className }) {
  return (
    <svg
      className={className ? `svg-icone ${className}` : "svg-icone"}
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {TRACOS[nome]}
    </svg>
  );
}
