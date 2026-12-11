import React, { useEffect, useRef, useState } from 'react';

const ENDPOINT = '/api/veiculos';
const anoMaximo = new Date().getFullYear() + 1;

const campos = [
  { nome: 'placa', rotulo: 'Placa', exemplo: 'ABC1D23', limite: 8, dica: 'Padrão antigo (ABC-1234) ou Mercosul (ABC1D23)', largo: true },
  { nome: 'marca', rotulo: 'Marca', exemplo: 'Fiat', limite: 50 },
  { nome: 'modelo', rotulo: 'Modelo', exemplo: 'Argo', limite: 80 },
  { nome: 'ano', rotulo: 'Ano', exemplo: '2024', limite: 4, inputMode: 'numeric' },
  { nome: 'cor', rotulo: 'Cor', exemplo: 'Prata', limite: 40 },
];
const valoresIniciais = { placa: '', marca: '', modelo: '', ano: '', cor: '' };

// Cores comuns de carro, usadas só para pintar a bolinha da prévia.
const coresDeCarro = {
  branco: '#f4f4f2', preto: '#16191b', prata: '#b9bfc4', cinza: '#7a8288', vermelho: '#c62b3b',
  azul: '#1f5fbf', verde: '#2f7d4f', amarelo: '#f2c230', laranja: '#e8832a', marrom: '#6b4a34',
  bege: '#d8c6a5', dourado: '#b99a45', vinho: '#6e1e34', roxo: '#6a3fa0', rosa: '#e58ab0',
};
const semAcento = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

const placaNormalizada = (placa) => placa.trim().toUpperCase().replace(/-/g, '');

// Remove caracteres que nunca fazem sentido em cada campo, enquanto a pessoa digita.
function limparEntrada(nome, valor) {
  if (nome === 'placa') return valor.toUpperCase().replace(/[^A-Z0-9-]/g, '');
  if (nome === 'ano') return valor.replace(/\D/g, '');
  return valor;
}

// Devolve a mensagem de erro do campo ('' quando está válido).
function validarCampo(nome, valor) {
  const texto = valor.trim();
  if (!texto) return 'Campo obrigatório.';
  if (nome === 'placa' && !/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(placaNormalizada(texto))) {
    return 'Informe uma placa como ABC-1234 ou ABC1D23.';
  }
  if (nome === 'ano' && (!/^\d{4}$/.test(texto) || Number(texto) < 1886 || Number(texto) > anoMaximo)) {
    return `Informe um ano entre 1886 e ${anoMaximo}.`;
  }
  if (['marca', 'modelo', 'cor'].includes(nome) && !/[\p{L}\p{N}]/u.test(texto)) {
    return 'Informe um valor com letras ou números.';
  }
  return '';
}

// Monta o texto da requisição POST (cabeçalhos HTTP, fetch e curl) a partir do JSON.
function montarRequisicao(dados) {
  const corpo = JSON.stringify(dados, null, 2);
  return {
    http: `POST ${ENDPOINT} HTTP/1.1\nContent-Type: application/json\n\n${corpo}`,
    fetch: `fetch('${ENDPOINT}', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify(${corpo.replace(/\n/g, '\n  ')}),\n});`,
    curl: `curl -X POST ${ENDPOINT} \\\n  -H "Content-Type: application/json" \\\n  -d '${JSON.stringify(dados)}'`,
  };
}

const abas = [
  { id: 'http', rotulo: 'HTTP' },
  { id: 'fetch', rotulo: 'fetch' },
  { id: 'curl', rotulo: 'curl' },
];

// Prévia da placa: Mercosul (branca, faixa azul) ou padrão antigo (cinza, com hífen).
function Placa({ valor, invalida }) {
  const limpa = placaNormalizada(valor);
  const antiga = /^[A-Z]{3}[0-9]{4}$/.test(limpa);
  const texto = antiga ? `${limpa.slice(0, 3)}-${limpa.slice(3)}` : limpa;
  const classes = ['placa', antiga ? 'antiga' : 'mercosul', !limpa && 'vazia', invalida && 'invalida'].filter(Boolean).join(' ');

  return (
    <div className={classes} role="img" aria-label={limpa ? `Placa ${texto}` : 'Prévia da placa'}>
      <div className="faixa">
        <svg viewBox="0 0 24 16" aria-hidden="true">
          <rect width="24" height="16" rx="1.5" fill="#1a8a46" />
          <path d="M12 2.2 21 8l-9 5.8L3 8z" fill="#f7d117" />
          <circle cx="12" cy="8" r="3" fill="#1c3f94" />
        </svg>
        <span>BRASIL</span>
      </div>
      <div className="caracteres">{texto || 'ABC1D23'}</div>
    </div>
  );
}

export default function App() {
  // useState #1: valores digitados.
  const [veiculo, setVeiculo] = useState(valoresIniciais);
  // useState #2: mensagem de erro de cada campo (só existe depois que o campo é editado).
  const [erros, setErros] = useState({});
  // useState #3: controla se o botão Salvar está habilitado.
  const [podeSalvar, setPodeSalvar] = useState(false);
  // useState #4: requisição POST gerada ao salvar (null = janela fechada).
  const [requisicao, setRequisicao] = useState(null);
  // useState #5: formato da requisição mostrado na janela, e feedback do botão copiar.
  const [aba, setAba] = useState('http');
  const [copiado, setCopiado] = useState(false);

  const janela = useRef(null);

  // useEffect #1: roda sempre que os dados ou os erros mudam e habilita o botão
  // somente quando todos os campos estão preenchidos e sem erro.
  useEffect(() => {
    const tudoValido = campos.every(({ nome }) => veiculo[nome].trim() !== '' && erros[nome] === '');
    setPodeSalvar(tudoValido);
  }, [veiculo, erros]);

  // useEffect #2: abre a janela com a requisição quando ela é gerada e fecha quando some.
  useEffect(() => {
    const dialogo = janela.current;
    if (!dialogo) return;
    if (requisicao && !dialogo.open) dialogo.showModal();
    if (!requisicao && dialogo.open) dialogo.close();
  }, [requisicao]);

  // onChange: atualiza o campo editado e valida na mesma hora.
  function handleChange(evento) {
    const { name, value } = evento.target;
    const valor = limparEntrada(name, value);

    setVeiculo((atual) => ({ ...atual, [name]: valor }));
    setErros((atuais) => ({ ...atuais, [name]: validarCampo(name, valor) }));
  }

  function handleSubmit(evento) {
    evento.preventDefault();
    if (!podeSalvar || campos.some(({ nome }) => validarCampo(nome, veiculo[nome]))) return;

    setAba('http');
    setCopiado(false);
    setRequisicao(
      montarRequisicao({
        placa: placaNormalizada(veiculo.placa),
        marca: veiculo.marca.trim(),
        modelo: veiculo.modelo.trim(),
        ano: Number(veiculo.ano),
        cor: veiculo.cor.trim(),
      }),
    );
  }

  function limpar() {
    setVeiculo(valoresIniciais);
    setErros({});
    setRequisicao(null);
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(requisicao[aba]);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      setCopiado(false);
    }
  }

  const corDoCarro = coresDeCarro[semAcento(veiculo.cor)];
  const nomeDoCarro = [veiculo.marca.trim(), veiculo.modelo.trim()].filter(Boolean).join(' ');
  const detalhes = [veiculo.ano && `Ano ${veiculo.ano}`, veiculo.cor.trim()].filter(Boolean).join(', ');
  const status = podeSalvar ? 'Tudo certo. Já é possível salvar.' : 'Preencha todos os campos para salvar.';

  return (
    <div className="pagina">
      <aside className="painel">
        <p className="marca">Sistema de Lavação</p>
        <h1>Cadastro de veículos</h1>

        <div className="previa">
          <Placa valor={veiculo.placa} invalida={Boolean(erros.placa)} />
          <p className={nomeDoCarro ? 'carro' : 'carro vazio'}>{nomeDoCarro || 'Marca e modelo'}</p>
          <p className={detalhes ? 'detalhes' : 'detalhes vazio'}>
            <span className="amostra" style={corDoCarro ? { background: corDoCarro } : undefined} aria-hidden="true" />
            {detalhes || 'Ano e cor'}
          </p>
        </div>
      </aside>

      <main className="formulario">
        <form onSubmit={handleSubmit} noValidate>
          <div className="campos">
            {campos.map(({ nome, rotulo, exemplo, limite, inputMode, dica, largo }) => (
              <div className={largo ? 'campo largo' : 'campo'} key={nome}>
                <label htmlFor={nome}>{rotulo}</label>
                <input
                  id={nome}
                  name={nome}
                  value={veiculo[nome]}
                  onChange={handleChange}
                  placeholder={exemplo}
                  maxLength={limite}
                  inputMode={inputMode}
                  autoComplete="off"
                  required
                  aria-invalid={Boolean(erros[nome])}
                  aria-describedby={[dica && `${nome}-dica`, erros[nome] && `${nome}-erro`].filter(Boolean).join(' ') || undefined}
                />
                {dica && <small id={`${nome}-dica`} className="dica">{dica}</small>}
                {erros[nome] && <small id={`${nome}-erro`} className="erro">{erros[nome]}</small>}
              </div>
            ))}
          </div>

          <div className="acoes">
            <p role="status" className={podeSalvar ? 'status ok' : 'status'}>{status}</p>
            <div className="botoes">
              <button type="button" className="secundario" onClick={limpar}>Limpar</button>
              <button type="submit" className="principal" disabled={!podeSalvar}>Salvar veículo</button>
            </div>
          </div>
        </form>
      </main>

      <dialog
        ref={janela}
        className="janela"
        aria-labelledby="titulo-janela"
        onClose={() => setRequisicao(null)}
        onClick={(evento) => evento.target === janela.current && setRequisicao(null)}
      >
        {requisicao && (
          <div className="janela-conteudo">
            <div className="janela-topo">
              <div>
                <h2 id="titulo-janela">Requisição POST gerada</h2>
                <p>Este é o pedido que seria enviado ao servidor. Nada foi enviado pela rede.</p>
              </div>
              <button type="button" className="fechar" onClick={() => setRequisicao(null)} aria-label="Fechar">×</button>
            </div>

            <div className="abas" role="tablist" aria-label="Formato da requisição">
              {abas.map(({ id, rotulo }) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`aba-${id}`}
                  aria-selected={aba === id}
                  aria-controls="codigo"
                  onClick={() => { setAba(id); setCopiado(false); }}
                >
                  {rotulo}
                </button>
              ))}
            </div>

            <pre id="codigo" role="tabpanel" aria-labelledby={`aba-${aba}`}><code>{requisicao[aba]}</code></pre>

            <div className="janela-acoes">
              <button type="button" className="secundario" onClick={copiar}>{copiado ? 'Copiado' : 'Copiar'}</button>
              <button type="button" className="principal" onClick={() => setRequisicao(null)}>Fechar</button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
