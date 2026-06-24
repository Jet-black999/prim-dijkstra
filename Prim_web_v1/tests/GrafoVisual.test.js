import test from "node:test";
import assert from "node:assert/strict";

import {
    GrafoVisual,
    MAXIMO_VERTICES
} from "../frontend/js/modelos/GrafoVisual.js";

test("cria vertices e aresta nao direcionada", () => {
    const grafo = new GrafoVisual();
    grafo.adicionarVertice(10, 20);
    grafo.adicionarVertice(30, 40);
    const aresta = grafo.adicionarAresta(0, 1, 7);

    assert.equal(grafo.vertices.size, 2);
    assert.equal(grafo.obterArestaEntre(1, 0), aresta);
    assert.deepEqual(
        grafo.paraListaAdjacencia().get(0),
        [{ arestaId: aresta.id, destinoId: 1, peso: 7 }]
    );
});

test("rejeita laco e aresta duplicada", () => {
    const grafo = new GrafoVisual();
    grafo.adicionarVertice(0, 0);
    grafo.adicionarVertice(1, 1);

    assert.throws(() => grafo.adicionarAresta(0, 0, 1), /Lacos/);
    grafo.adicionarAresta(0, 1, 2);
    assert.throws(() => grafo.adicionarAresta(1, 0, 3), /Ja existe/);
});

test("altera peso, remove aresta e remove incidencias do vertice", () => {
    const grafo = new GrafoVisual();
    grafo.adicionarVertice(0, 0);
    grafo.adicionarVertice(1, 1);
    grafo.adicionarVertice(2, 2);
    const primeira = grafo.adicionarAresta(0, 1, 5);
    grafo.adicionarAresta(1, 2, 3);

    grafo.alterarPesoAresta(primeira.id, -4);
    assert.equal(primeira.peso, -4);
    grafo.removerVertice(1);
    assert.equal(grafo.arestas.size, 0);
});

test("limita a interface a 100 vertices", () => {
    const grafo = new GrafoVisual();

    for (let i = 0; i < MAXIMO_VERTICES; i++) {
        grafo.adicionarVertice(i, i);
    }

    assert.equal(grafo.vertices.size, 100);
    assert.throws(
        () => grafo.adicionarVertice(101, 101),
        /limite e de 100/
    );
});

test("carrega e limpa o grafo de exemplo", () => {
    const grafo = new GrafoVisual();
    grafo.carregarExemplo();

    assert.equal(grafo.vertices.size, 5);
    assert.equal(grafo.arestas.size, 7);

    grafo.limpar();
    assert.equal(grafo.vertices.size, 0);
    assert.equal(grafo.arestas.size, 0);
    assert.equal(grafo.adicionarVertice(0, 0).id, 0);
});
