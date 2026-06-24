import { formatarChave } from "../algoritmos/Prim.js";
import { PESO_MAXIMO, PESO_MINIMO } from "../modelos/Aresta.js";
import {
    ControladorExecucao,
    ESTADOS_EXECUCAO
} from "./ControladorExecucao.js";
import { RenderizadorGrafo } from "../visualizacao/RenderizadorGrafo.js";

export class ControladorAplicacao {
    constructor(grafo, servicoPrim, elementos) {
        this.grafo = grafo;
        this.servicoPrim = servicoPrim;
        this.elementos = elementos;
        this.modo = "selecionar";
        this.verticeTemporarioId = null;
        this.verticeSelecionadoId = null;
        this.arestaSelecionadaId = null;
        this.ultimoResultado = null;

        this.controladorExecucao = new ControladorExecucao({
            aoMudarPasso: (passo, indice, total) =>
                this.#aoMudarPasso(passo, indice, total),
            aoMudarEstado: (estado) => this.#aoMudarEstadoExecucao(estado)
        });

        this.renderizador = new RenderizadorGrafo(elementos.svg, grafo, {
            aoClicarFundo: (ponto) => this.#clicarFundo(ponto),
            aoPressionarVertice: (id) => this.#pressionarVertice(id),
            aoArrastarVertice: (id, ponto) => this.#arrastarVertice(id, ponto),
            aoClicarAresta: (id) => this.#clicarAresta(id)
        });
    }

    iniciar() {
        this.#registrarEventos();
        this.#atualizarInterface();
        this.#atualizarControlesExecucao();
        this.renderizador.renderizar();
    }

    #registrarEventos() {
        for (const botao of this.elementos.botoesModo) {
            botao.addEventListener("click", () => {
                if (this.#edicaoBloqueada()) {
                    return;
                }
                this.modo = botao.dataset.modo;
                this.verticeTemporarioId = null;
                this.#atualizarModos();
                this.#mostrarMensagemModo();
                this.renderizador.renderizar();
            });
        }

        this.elementos.botaoExecutar.addEventListener(
            "click",
            () => this.executarPrim()
        );
        this.elementos.botaoExemplo.addEventListener(
            "click",
            () => this.#carregarExemplo()
        );
        this.elementos.botaoLimpar.addEventListener(
            "click",
            () => this.#limparGrafo()
        );
        this.elementos.botaoAlterarPeso.addEventListener(
            "click",
            () => this.#alterarPesoSelecionado()
        );
        this.elementos.botaoReiniciar.addEventListener(
            "click",
            () => this.controladorExecucao.reiniciar()
        );
        this.elementos.botaoAnterior.addEventListener(
            "click",
            () => this.controladorExecucao.anterior()
        );
        this.elementos.botaoReproduzir.addEventListener(
            "click",
            () => this.controladorExecucao.alternarReproducao()
        );
        this.elementos.botaoProximo.addEventListener(
            "click",
            () => this.controladorExecucao.proximo()
        );
        this.elementos.botaoResultado.addEventListener(
            "click",
            () => this.controladorExecucao.irAoResultado()
        );
        this.elementos.velocidadeExecucao.addEventListener("change", () => {
            this.controladorExecucao.definirVelocidade(
                this.elementos.velocidadeExecucao.value
            );
        });
    }

    #clicarFundo(ponto) {
        if (this.#edicaoBloqueada()) {
            return;
        }

        if (this.modo === "vertice") {
            try {
                const vertice = this.grafo.adicionarVertice(ponto.x, ponto.y);
                this.#selecionarVertice(vertice.id);
                this.#invalidarResultado("Vértice adicionado.");
            } catch (erro) {
                this.#mostrarStatus(erro.message, true);
            }
        } else if (this.modo === "selecionar") {
            this.#limparSelecao();
        }

        this.#atualizarInterface();
        this.renderizador.renderizar();
    }

    #pressionarVertice(id) {
        if (this.#edicaoBloqueada()) {
            return false;
        }

        if (this.modo === "excluir") {
            this.grafo.removerVertice(id);
            this.#limparSelecao();
            this.#invalidarResultado("Vértice removido.");
            this.#atualizarInterface();
            this.renderizador.renderizar();
            return false;
        }

        if (this.modo === "aresta") {
            this.#selecionarExtremidadeAresta(id);
            return false;
        }

        this.#selecionarVertice(id);
        this.#atualizarInterface();
        this.renderizador.renderizar();
        return this.modo === "selecionar";
    }

    #arrastarVertice(id, ponto) {
        if (this.modo !== "selecionar" || this.#edicaoBloqueada()) {
            return;
        }

        const vertice = this.grafo.obterVertice(id);
        if (vertice !== null) {
            vertice.x = ponto.x;
            vertice.y = ponto.y;
            this.renderizador.atualizarPosicaoVertice(id);
        }
    }

    #clicarAresta(id) {
        if (this.#edicaoBloqueada()) {
            return;
        }

        if (this.modo === "excluir") {
            this.grafo.removerAresta(id);
            this.#limparSelecao();
            this.#invalidarResultado("Aresta removida.");
        } else if (this.modo === "selecionar") {
            this.#selecionarAresta(id);
        }

        this.#atualizarInterface();
        this.renderizador.renderizar();
    }

    #selecionarExtremidadeAresta(id) {
        if (this.verticeTemporarioId === null) {
            this.verticeTemporarioId = id;
            this.#selecionarVertice(id);
            this.elementos.mensagemCanvas.textContent =
                `Origem ${id} selecionada. Escolha o destino.`;
            this.renderizador.renderizar();
            return;
        }

        try {
            const peso = this.#lerPeso();
            this.grafo.adicionarAresta(this.verticeTemporarioId, id, peso);
            this.#invalidarResultado("Aresta adicionada.");
            this.verticeTemporarioId = null;
            this.#limparSelecao();
        } catch (erro) {
            this.#mostrarStatus(erro.message, true);
            if (id === this.verticeTemporarioId) {
                this.verticeTemporarioId = null;
                this.#limparSelecao();
            }
        }

        this.#atualizarInterface();
        this.#mostrarMensagemModo();
        this.renderizador.renderizar();
    }

    #selecionarVertice(id) {
        this.#limparSelecao();
        this.verticeSelecionadoId = id;
        const vertice = this.grafo.obterVertice(id);
        if (vertice !== null) {
            vertice.estado = "selecionado";
        }
    }

    #selecionarAresta(id) {
        this.#limparSelecao();
        this.arestaSelecionadaId = id;
        const aresta = this.grafo.obterAresta(id);
        if (aresta !== null) {
            aresta.estado = "selecionada";
            this.elementos.campoPeso.value = String(aresta.peso);
        }
    }

    #limparSelecao() {
        this.verticeSelecionadoId = null;
        this.arestaSelecionadaId = null;
        this.grafo.limparEstados();
        this.#reaplicarResultadoFinal();
    }

    #alterarPesoSelecionado() {
        if (this.arestaSelecionadaId === null || this.#edicaoBloqueada()) {
            return;
        }

        try {
            const novoPeso = this.#lerPeso();
            const arestaId = this.arestaSelecionadaId;
            this.grafo.alterarPesoAresta(arestaId, novoPeso);
            this.#invalidarResultado("Peso atualizado.");
            this.#selecionarAresta(arestaId);
            this.#atualizarInterface();
            this.renderizador.renderizar();

            if (this.elementos.recalculoAutomatico.checked) {
                this.executarPrim();
            }
        } catch (erro) {
            this.#mostrarStatus(erro.message, true);
        }
    }

    #lerPeso() {
        const peso = Number(this.elementos.campoPeso.value.trim());
        if (!Number.isInteger(peso)) {
            throw new TypeError("O peso deve ser um número inteiro.");
        }
        if (peso < PESO_MINIMO || peso > PESO_MAXIMO) {
            throw new RangeError(
                `O peso deve estar entre ${PESO_MINIMO} e ${PESO_MAXIMO}.`
            );
        }
        return peso;
    }

    executarPrim() {
        if (this.grafo.vertices.size === 0 || this.#edicaoBloqueada()) {
            if (this.grafo.vertices.size === 0) {
                this.#mostrarStatus("Adicione pelo menos um vértice.", true);
            }
            return;
        }

        try {
            const raizId = Number(this.elementos.verticeInicial.value);
            this.ultimoResultado = this.servicoPrim.executar(this.grafo, raizId);
            this.verticeTemporarioId = null;
            this.verticeSelecionadoId = null;
            this.arestaSelecionadaId = null;
            this.#limparResultadoVisual();
            this.#mostrarStatus("Demonstração em andamento.", false);
            this.controladorExecucao.iniciar(
                this.ultimoResultado.passos,
                true
            );
        } catch (erro) {
            this.ultimoResultado = null;
            this.#mostrarStatus(
                `Falha ao executar o Prim–Dijkstra: ${erro.message}`,
                true
            );
        }
    }

    #aoMudarPasso(passo, indice, total) {
        if (passo === null) {
            return;
        }

        this.#aplicarSnapshot(passo);
        this.elementos.contadorPassos.textContent =
            `Passo ${indice + 1} de ${total}`;
        this.elementos.tipoPasso.textContent =
            passo.tipo.replaceAll("_", " ").toUpperCase();
        this.elementos.descricaoPasso.textContent = passo.descricao;
        this.elementos.custoParcial.textContent =
            String(passo.snapshot.custoParcial);
        this.#renderizarTabelaVetores(passo.snapshot.estadoVertices);
        this.#renderizarHistorico(indice);

        if (passo.tipo === "resultado_final") {
            this.#mostrarResultadoFinal();
        } else if (passo.tipo === "grafo_desconectado") {
            this.#mostrarGrafoDesconectado();
        } else {
            this.#limparResultadoVisual();
            this.#mostrarStatus("Demonstração em andamento.", false);
        }

        this.renderizador.renderizar();
        this.#atualizarControlesExecucao();
    }

    #aoMudarEstadoExecucao() {
        this.#atualizarControlesExecucao();
        this.#atualizarBotoesEdicao();
    }

    #aplicarSnapshot(passo) {
        const snapshot = passo.snapshot;
        this.grafo.limparEstados();

        for (const verticeId of snapshot.verticesNaArvore) {
            const vertice = this.grafo.obterVertice(verticeId);
            if (vertice !== null) {
                vertice.estado = verticeId === this.ultimoResultado.raizId
                    ? "raiz"
                    : "arvore";
            }
        }

        for (const arestaId of snapshot.arestasConfirmadas) {
            const aresta = this.grafo.obterAresta(arestaId);
            if (aresta !== null) {
                aresta.estado = "arvore";
            }
        }

        if (snapshot.arestaAtualId !== null) {
            const arestaAtual = this.grafo.obterAresta(snapshot.arestaAtualId);
            if (arestaAtual !== null && arestaAtual.estado !== "arvore") {
                const estados = {
                    aresta_analisada: "analisada",
                    chave_atualizada: "atualizada",
                    aresta_rejeitada: "rejeitada"
                };
                arestaAtual.estado = estados[passo.tipo] ?? arestaAtual.estado;
            }
        }

        if (snapshot.verticeAtualId !== null) {
            const verticeAtual = this.grafo.obterVertice(
                snapshot.verticeAtualId
            );
            if (verticeAtual !== null) {
                verticeAtual.estado = "atual";
            }
        }
    }

    #renderizarTabelaVetores(estados) {
        const corpo = document.createElement("tbody");
        const linhas = [
            ["Vértice", estados.map((estado) => estado.verticeId)],
            ["Chave", estados.map((estado) => formatarChave(estado.chave))],
            ["Pai", estados.map((estado) => estado.pai)],
            [
                "Na árvore",
                estados.map((estado) => estado.naArvore ? "SIM" : "NÃO")
            ]
        ];

        for (const [rotulo, valores] of linhas) {
            const linha = document.createElement("tr");
            const cabecalho = document.createElement("th");
            cabecalho.textContent = rotulo;
            linha.append(cabecalho);

            for (const valor of valores) {
                const celula = document.createElement("td");
                celula.textContent = String(valor);
                linha.append(celula);
            }
            corpo.append(linha);
        }

        this.elementos.tabelaVetores.replaceChildren(corpo);
    }

    #renderizarHistorico(indiceAtual) {
        this.elementos.historicoExecucao.replaceChildren();

        for (let indice = 0; indice <= indiceAtual; indice++) {
            const passo = this.ultimoResultado.passos[indice];
            const item = document.createElement("li");
            const tipo = document.createElement("strong");
            const descricao = document.createElement("span");

            tipo.textContent = passo.tipo.replaceAll("_", " ");
            descricao.textContent = passo.descricao;
            item.className = indice === indiceAtual ? "atual" : "";
            item.append(tipo, descricao);
            this.elementos.historicoExecucao.append(item);
        }

        this.elementos.historicoExecucao.lastElementChild?.scrollIntoView({
            block: "nearest"
        });
    }

    #carregarExemplo() {
        if (this.#edicaoBloqueada()) {
            return;
        }
        this.grafo.carregarExemplo();
        this.#limparSelecao();
        this.verticeTemporarioId = null;
        this.#invalidarResultado("Grafo de exemplo carregado.");
        this.#atualizarInterface();
        this.renderizador.renderizar();
    }

    #limparGrafo() {
        if (this.#edicaoBloqueada()) {
            return;
        }
        this.grafo.limpar();
        this.verticeTemporarioId = null;
        this.#limparSelecao();
        this.#invalidarResultado("Grafo limpo.");
        this.#atualizarInterface();
        this.renderizador.renderizar();
    }

    #invalidarResultado(mensagem) {
        this.controladorExecucao.limpar();
        this.ultimoResultado = null;
        this.grafo.limparEstados();
        this.#limparResultadoVisual();
        this.#limparExecucaoVisual();
        this.#mostrarStatus(mensagem, false);
    }

    #limparExecucaoVisual() {
        this.elementos.contadorPassos.textContent = "Nenhuma execução iniciada";
        this.elementos.tipoPasso.textContent = "Aguardando";
        this.elementos.descricaoPasso.textContent =
            "Execute o algoritmo para acompanhar as decisões.";
        this.elementos.custoParcial.textContent = "0";
        this.elementos.historicoExecucao.replaceChildren();
        this.#renderizarTabelaVetores([]);
        this.#atualizarControlesExecucao();
    }

    #reaplicarResultadoFinal() {
        if (this.ultimoResultado === null
            || !this.ultimoResultado.conectado
            || this.controladorExecucao.estado !== ESTADOS_EXECUCAO.CONCLUIDA) {
            return;
        }

        for (const aresta of this.ultimoResultado.arestasArvore) {
            aresta.estado = "arvore";
        }
        for (const [verticeId, paiId] of this.ultimoResultado.paisPorId) {
            const vertice = this.grafo.obterVertice(verticeId);
            if (vertice !== null) {
                vertice.estado = paiId === -1 ? "raiz" : "arvore";
            }
        }
    }

    #mostrarResultadoFinal() {
        this.#limparResultadoVisual();

        for (const aresta of this.ultimoResultado.arestasArvore) {
            const item = document.createElement("li");
            item.textContent =
                `${aresta.origemId} — ${aresta.destinoId}, peso ${aresta.peso}`;
            this.elementos.listaResultado.append(item);
        }

        this.elementos.valorCusto.textContent =
            String(this.ultimoResultado.custoTotal);
        this.elementos.quantidadeSelecionadas.textContent =
            String(this.ultimoResultado.arestasArvore.length);
        this.#mostrarStatus(
            "Árvore geradora mínima concluída em JavaScript.",
            false
        );
    }

    #mostrarGrafoDesconectado() {
        this.#limparResultadoVisual();
        this.#mostrarStatus(
            "O grafo está desconectado. Não existe uma única árvore "
                + "geradora mínima contendo todos os vértices.",
            true
        );
    }

    #limparResultadoVisual() {
        this.elementos.listaResultado.replaceChildren();
        this.elementos.valorCusto.textContent = "—";
        this.elementos.quantidadeSelecionadas.textContent = "0";
    }

    #mostrarStatus(mensagem, erro) {
        this.elementos.statusResultado.textContent = mensagem;
        this.elementos.statusResultado.style.color = erro
            ? "var(--vermelho)"
            : "var(--texto-suave)";
    }

    #atualizarInterface() {
        this.#atualizarSelecaoRaiz();
        this.#atualizarSelecaoAtual();
        this.elementos.quantidadeVertices.textContent =
            String(this.grafo.vertices.size);
        this.elementos.quantidadeArestas.textContent =
            String(this.grafo.arestas.size);
        this.#atualizarBotoesEdicao();
    }

    #atualizarSelecaoRaiz() {
        const valorAnterior = this.elementos.verticeInicial.value;
        this.elementos.verticeInicial.replaceChildren();

        if (this.grafo.vertices.size === 0) {
            const opcao = document.createElement("option");
            opcao.value = "";
            opcao.textContent = "Nenhum vértice";
            this.elementos.verticeInicial.append(opcao);
            return;
        }

        for (const vertice of this.grafo.vertices.values()) {
            const opcao = document.createElement("option");
            opcao.value = String(vertice.id);
            opcao.textContent = `Vértice ${vertice.id}`;
            this.elementos.verticeInicial.append(opcao);
        }

        if (this.grafo.obterVertice(Number(valorAnterior)) !== null) {
            this.elementos.verticeInicial.value = valorAnterior;
        }
    }

    #atualizarSelecaoAtual() {
        const aresta = this.grafo.obterAresta(this.arestaSelecionadaId);
        const vertice = this.grafo.obterVertice(this.verticeSelecionadoId);

        if (aresta !== null) {
            this.elementos.selecaoAtual.textContent =
                `Aresta ${aresta.origemId} — ${aresta.destinoId}, `
                + `peso ${aresta.peso}`;
        } else if (vertice !== null) {
            this.elementos.selecaoAtual.textContent = `Vértice ${vertice.id}`;
        } else {
            this.elementos.selecaoAtual.textContent =
                "Nenhum elemento selecionado";
        }
    }

    #atualizarBotoesEdicao() {
        const bloqueada = this.#edicaoBloqueada();
        const possuiVertices = this.grafo.vertices.size > 0;
        const possuiArestaSelecionada =
            this.grafo.obterAresta(this.arestaSelecionadaId) !== null;

        for (const botao of this.elementos.botoesModo) {
            botao.disabled = bloqueada;
        }
        this.elementos.botaoExemplo.disabled = bloqueada;
        this.elementos.botaoLimpar.disabled = bloqueada;
        this.elementos.campoPeso.disabled = bloqueada;
        this.elementos.verticeInicial.disabled = bloqueada || !possuiVertices;
        this.elementos.recalculoAutomatico.disabled = bloqueada;
        this.elementos.botaoAlterarPeso.disabled =
            bloqueada || !possuiArestaSelecionada;
        this.elementos.botaoExecutar.disabled = bloqueada || !possuiVertices;
    }

    #atualizarControlesExecucao() {
        const possuiExecucao = this.controladorExecucao.passos.length > 0;
        const indice = this.controladorExecucao.indiceAtual;
        const ultimo = this.controladorExecucao.passos.length - 1;
        const reproduzindo =
            this.controladorExecucao.estado === ESTADOS_EXECUCAO.REPRODUZINDO;

        this.elementos.botaoReproduzir.textContent =
            reproduzindo ? "Ⅱ" : "▶";
        this.elementos.botaoReiniciar.disabled = !possuiExecucao;
        this.elementos.botaoAnterior.disabled = !possuiExecucao || indice <= 0;
        this.elementos.botaoReproduzir.disabled =
            !possuiExecucao || indice >= ultimo;
        this.elementos.botaoProximo.disabled =
            !possuiExecucao || indice >= ultimo;
        this.elementos.botaoResultado.disabled =
            !possuiExecucao || indice >= ultimo;
        this.elementos.velocidadeExecucao.disabled = !possuiExecucao;
    }

    #atualizarModos() {
        for (const botao of this.elementos.botoesModo) {
            botao.classList.toggle("ativo", botao.dataset.modo === this.modo);
        }
    }

    #mostrarMensagemModo() {
        const mensagens = {
            selecionar: "Selecione ou arraste um elemento.",
            vertice: "Clique em uma área vazia para adicionar um vértice.",
            aresta: "Selecione os dois vértices da nova aresta.",
            excluir: "Selecione um vértice ou aresta para excluir."
        };
        this.elementos.mensagemCanvas.textContent = mensagens[this.modo];
    }

    #edicaoBloqueada() {
        return this.controladorExecucao.estaBloqueandoEdicao();
    }
}
