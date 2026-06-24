import { ControladorAplicacao } from "./controladores/ControladorAplicacao.js";
import { GrafoVisual } from "./modelos/GrafoVisual.js";
import { PrimService } from "./servicos/PrimService.js";

const elementos = {
    svg: document.querySelector("#area-grafo"),
    botoesModo: document.querySelectorAll("[data-modo]"),
    botaoExemplo: document.querySelector("#botao-exemplo"),
    botaoLimpar: document.querySelector("#botao-limpar"),
    botaoExecutar: document.querySelector("#botao-executar"),
    botaoAlterarPeso: document.querySelector("#botao-alterar-peso"),
    campoPeso: document.querySelector("#campo-peso"),
    verticeInicial: document.querySelector("#vertice-inicial"),
    recalculoAutomatico: document.querySelector("#recalculo-automatico"),
    selecaoAtual: document.querySelector("#selecao-atual"),
    mensagemCanvas: document.querySelector("#mensagem-canvas"),
    statusResultado: document.querySelector("#status-resultado"),
    valorCusto: document.querySelector("#valor-custo"),
    quantidadeVertices: document.querySelector("#quantidade-vertices"),
    quantidadeArestas: document.querySelector("#quantidade-arestas"),
    quantidadeSelecionadas: document.querySelector("#quantidade-selecionadas"),
    listaResultado: document.querySelector("#lista-arestas-resultado"),
    botaoReiniciar: document.querySelector("#botao-reiniciar"),
    botaoAnterior: document.querySelector("#botao-anterior"),
    botaoReproduzir: document.querySelector("#botao-reproduzir"),
    botaoProximo: document.querySelector("#botao-proximo"),
    botaoResultado: document.querySelector("#botao-resultado"),
    velocidadeExecucao: document.querySelector("#velocidade-execucao"),
    contadorPassos: document.querySelector("#contador-passos"),
    tipoPasso: document.querySelector("#tipo-passo"),
    descricaoPasso: document.querySelector("#descricao-passo"),
    tabelaVetores: document.querySelector("#tabela-vetores"),
    custoParcial: document.querySelector("#custo-parcial"),
    historicoExecucao: document.querySelector("#historico-execucao")
};

const controlador = new ControladorAplicacao(
    new GrafoVisual(),
    new PrimService(),
    elementos
);

controlador.iniciar();
