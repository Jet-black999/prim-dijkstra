import { Aresta } from "./Aresta.js";
import { Vertice } from "./Vertice.js";

export const MAXIMO_VERTICES = 100;

export class GrafoVisual {
    constructor() {
        this.vertices = new Map();
        this.arestas = new Map();
        this.proximoVerticeId = 0;
        this.proximaArestaId = 0;
    }

    adicionarVertice(x, y) {
        if (this.vertices.size >= MAXIMO_VERTICES) {
            throw new RangeError(`O limite e de ${MAXIMO_VERTICES} vertices.`);
        }

        const vertice = new Vertice(this.proximoVerticeId, x, y);
        this.vertices.set(vertice.id, vertice);
        this.proximoVerticeId++;
        return vertice;
    }

    obterVertice(id) {
        return this.vertices.get(id) ?? null;
    }

    removerVertice(id) {
        if (!this.vertices.has(id)) {
            return false;
        }

        for (const [arestaId, aresta] of this.arestas) {
            if (aresta.origemId === id || aresta.destinoId === id) {
                this.arestas.delete(arestaId);
            }
        }

        this.vertices.delete(id);
        return true;
    }

    adicionarAresta(origemId, destinoId, peso) {
        if (!this.vertices.has(origemId) || !this.vertices.has(destinoId)) {
            throw new RangeError("Os dois vertices da aresta devem existir.");
        }

        if (this.obterArestaEntre(origemId, destinoId) !== null) {
            throw new Error("Ja existe uma aresta entre esses vertices.");
        }

        const aresta = new Aresta(
            this.proximaArestaId,
            origemId,
            destinoId,
            peso
        );
        this.arestas.set(aresta.id, aresta);
        this.proximaArestaId++;
        return aresta;
    }

    obterAresta(id) {
        return this.arestas.get(id) ?? null;
    }

    alterarPesoAresta(id, novoPeso) {
        const aresta = this.obterAresta(id);

        if (aresta === null) {
            throw new RangeError("Aresta inexistente.");
        }

        Aresta.validarPeso(novoPeso);
        aresta.peso = novoPeso;
        return aresta;
    }

    removerAresta(id) {
        return this.arestas.delete(id);
    }

    obterArestaEntre(origemId, destinoId) {
        for (const aresta of this.arestas.values()) {
            const mesmaDirecao = aresta.origemId === origemId
                && aresta.destinoId === destinoId;
            const direcaoInversa = aresta.origemId === destinoId
                && aresta.destinoId === origemId;

            if (mesmaDirecao || direcaoInversa) {
                return aresta;
            }
        }

        return null;
    }

    limpar() {
        this.vertices.clear();
        this.arestas.clear();
        this.proximoVerticeId = 0;
        this.proximaArestaId = 0;
    }

    limparEstados() {
        for (const vertice of this.vertices.values()) {
            vertice.estado = "normal";
        }

        for (const aresta of this.arestas.values()) {
            aresta.estado = "normal";
        }
    }

    carregarExemplo() {
        this.limpar();

        this.adicionarVertice(120, 120);
        this.adicionarVertice(120, 390);
        this.adicionarVertice(430, 110);
        this.adicionarVertice(430, 390);
        this.adicionarVertice(735, 390);

        this.adicionarAresta(0, 1, 2);
        this.adicionarAresta(0, 2, 3);
        this.adicionarAresta(1, 2, 1);
        this.adicionarAresta(1, 3, 4);
        this.adicionarAresta(2, 3, 5);
        this.adicionarAresta(2, 4, 6);
        this.adicionarAresta(3, 4, 2);
    }

    paraListaAdjacencia() {
        const adjacencias = new Map();

        for (const verticeId of this.vertices.keys()) {
            adjacencias.set(verticeId, []);
        }

        for (const aresta of this.arestas.values()) {
            adjacencias.get(aresta.origemId).push(Object.freeze({
                arestaId: aresta.id,
                destinoId: aresta.destinoId,
                peso: aresta.peso
            }));
            adjacencias.get(aresta.destinoId).push(Object.freeze({
                arestaId: aresta.id,
                destinoId: aresta.origemId,
                peso: aresta.peso
            }));
        }

        for (const vizinhos of adjacencias.values()) {
            vizinhos.sort((a, b) =>
                a.destinoId - b.destinoId || a.arestaId - b.arestaId
            );
            Object.freeze(vizinhos);
        }

        return adjacencias;
    }
}
