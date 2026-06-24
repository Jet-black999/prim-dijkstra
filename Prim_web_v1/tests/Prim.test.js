import test from "node:test";
import assert from "node:assert/strict";

import { executarPrim } from "../frontend/js/algoritmos/Prim.js";
import { GrafoVisual } from "../frontend/js/modelos/GrafoVisual.js";

function criarGrafo(quantidadeVertices, arestas) {
    const grafo = new GrafoVisual();

    for (let i = 0; i < quantidadeVertices; i++) {
        grafo.adicionarVertice(i * 10, i * 10);
    }

    for (const [origem, destino, peso] of arestas) {
        grafo.adicionarAresta(origem, destino, peso);
    }

    return grafo;
}

test("grafo principal produz custo 9 e V - 1 arestas", () => {
    const grafo = new GrafoVisual();
    grafo.carregarExemplo();

    const resultado = executarPrim(grafo, 0);

    assert.equal(resultado.conectado, true);
    assert.equal(resultado.custoTotal, 9);
    assert.equal(resultado.arestasArvore.length, 4);
    assert.deepEqual(
        resultado.arestasArvore.map(
            (aresta) => [aresta.origemId, aresta.destinoId, aresta.peso]
        ),
        [
            [0, 1, 2],
            [1, 2, 1],
            [1, 3, 4],
            [3, 4, 2]
        ]
    );
});

test("detecta grafo desconectado sem publicar arvore parcial", () => {
    const grafo = criarGrafo(4, [
        [0, 1, 2],
        [2, 3, 3]
    ]);

    const resultado = executarPrim(grafo, 0);

    assert.equal(resultado.conectado, false);
    assert.equal(resultado.custoTotal, null);
    assert.equal(resultado.arestasArvore.length, 0);
    assert.equal(resultado.passos.at(-1).tipo, "grafo_desconectado");
});

test("aceita um vertice, peso zero e peso negativo", () => {
    const unitario = criarGrafo(1, []);
    const resultadoUnitario = executarPrim(unitario, 0);
    assert.equal(resultadoUnitario.custoTotal, 0);
    assert.equal(resultadoUnitario.arestasArvore.length, 0);

    const ponderado = criarGrafo(3, [
        [0, 1, 0],
        [1, 2, -3],
        [0, 2, 5]
    ]);
    const resultadoPonderado = executarPrim(ponderado, 0);
    assert.equal(resultadoPonderado.custoTotal, -3);
});

test("dois vertices usam a unica aresta disponivel", () => {
    const grafo = criarGrafo(2, [[0, 1, 8]]);
    const resultado = executarPrim(grafo, 0);

    assert.equal(resultado.conectado, true);
    assert.equal(resultado.custoTotal, 8);
    assert.equal(resultado.arestasArvore.length, 1);
    assert.equal(resultado.paisPorId.get(1), 0);
});

test("usa peso da aresta e nao distancia acumulada de Dijkstra", () => {
    const grafo = criarGrafo(3, [
        [0, 1, 10],
        [0, 2, 6],
        [2, 1, 5]
    ]);

    const resultado = executarPrim(grafo, 0);

    assert.equal(resultado.custoTotal, 11);
    assert.equal(resultado.paisPorId.get(1), 2);
    assert.equal(resultado.pesosPorId.get(1), 5);
});

test("desempata pela menor identificacao disponivel", () => {
    const grafo = criarGrafo(4, [
        [0, 1, 1],
        [0, 2, 1],
        [1, 3, 1],
        [2, 3, 1]
    ]);

    const resultado = executarPrim(grafo, 0);

    assert.equal(resultado.custoTotal, 3);
    assert.equal(resultado.paisPorId.get(3), 1);
});

test("trabalha com IDs visuais esparsos", () => {
    const grafo = criarGrafo(4, []);
    grafo.removerVertice(1);
    grafo.adicionarAresta(0, 2, 4);
    grafo.adicionarAresta(2, 3, 2);

    const resultado = executarPrim(grafo, 0);

    assert.equal(resultado.conectado, true);
    assert.equal(resultado.custoTotal, 6);
    assert.equal(resultado.paisPorId.get(2), 0);
    assert.equal(resultado.paisPorId.get(3), 2);
});

test("rejeita vertice inicial invalido", () => {
    const grafo = criarGrafo(2, [[0, 1, 1]]);
    assert.throws(() => executarPrim(grafo, 9), /vertice inicial/);
});

test("gera historico completo com snapshots imutaveis", () => {
    const grafo = new GrafoVisual();
    grafo.carregarExemplo();

    const resultado = executarPrim(grafo, 0);
    const tipos = new Set(resultado.passos.map((passo) => passo.tipo));

    for (const tipo of [
        "inicio",
        "vertice_selecionado",
        "aresta_analisada",
        "chave_atualizada",
        "aresta_rejeitada",
        "vertice_confirmado",
        "fim_iteracao",
        "resultado_final"
    ]) {
        assert.equal(tipos.has(tipo), true, `evento ausente: ${tipo}`);
    }

    const primeiro = resultado.passos[0].snapshot;
    const ultimo = resultado.passos.at(-1).snapshot;
    assert.notEqual(primeiro, ultimo);
    assert.equal(Object.isFrozen(primeiro), true);
    assert.equal(Object.isFrozen(primeiro.estadoVertices), true);
    assert.equal(primeiro.estadoVertices[0].naArvore, false);
    assert.equal(ultimo.estadoVertices.every((estado) => estado.naArvore), true);
    assert.throws(() => {
        primeiro.estadoVertices[0].naArvore = true;
    }, TypeError);
});

test("registra a melhora de chave esperada no exemplo", () => {
    const grafo = new GrafoVisual();
    grafo.carregarExemplo();
    const resultado = executarPrim(grafo, 0);

    const melhoria = resultado.passos.find((passo) =>
        passo.tipo === "chave_atualizada"
        && passo.detalhes.destinoId === 2
        && passo.detalhes.novaChave === 1
    );

    assert.ok(melhoria);
    assert.equal(melhoria.detalhes.chaveAnterior, 3);
    assert.equal(melhoria.detalhes.novoPai, 1);
});
