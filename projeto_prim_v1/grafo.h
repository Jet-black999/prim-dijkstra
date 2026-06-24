#ifndef GRAFO_H
#define GRAFO_H

/*
 * No de uma lista encadeada de adjacencia.
 * Cada no representa uma aresta que sai do vertice dono da lista.
 * O ponteiro proximo liga este no ao proximo vizinho.
 */
typedef struct NoAresta {
    int destino;
    int peso;
    struct NoAresta *proximo;
} NoAresta;

/*
 * Vertice permanente do grafo.
 * O campo inicio aponta para o primeiro no da lista de adjacencia.
 */
typedef struct Vertice {
    int id;
    NoAresta *inicio;
} Vertice;

/*
 * Grafo com vetor dinamico de vertices.
 * Os estados temporarios do Prim nao ficam aqui.
 */
typedef struct Grafo {
    int quantidadeVertices;
    Vertice *vertices;
} Grafo;

/* Aloca um grafo com vertices de 0 ate quantidadeVertices - 1. */
Grafo *criarGrafo(int quantidadeVertices);

/* Aloca um no de aresta; o chamador deve inseri-lo em uma lista. */
NoAresta *criarNoAresta(int destino, int peso);

/*
 * Insere uma aresta nao direcionada.
 * Sao criados ou atualizados os sentidos origem -> destino e destino -> origem.
 */
int adicionarAresta(
    Grafo *grafo,
    int origem,
    int destino,
    int peso
);

/* Imprime todas as listas de adjacencia. */
void imprimirGrafo(const Grafo *grafo);

/* Libera todos os nos, o vetor de vertices e a estrutura do grafo. */
void liberarGrafo(Grafo *grafo);

#endif
