#include "grafo.h"

#include <stdio.h>
#include <stdlib.h>

static int verticeValido(const Grafo *grafo, int vertice)
{
    return grafo != NULL
        && vertice >= 0
        && vertice < grafo->quantidadeVertices;
}

static NoAresta *buscarAresta(const Grafo *grafo, int origem, int destino)
{
    NoAresta *atual = grafo->vertices[origem].inicio;

    while (atual != NULL) {
        if (atual->destino == destino) {
            return atual;
        }

        atual = atual->proximo;
    }

    return NULL;
}

static int adicionarArestaDirecionada(
    Grafo *grafo,
    int origem,
    int destino,
    int peso
)
{
    NoAresta *novoNo = criarNoAresta(destino, peso);

    if (novoNo == NULL) {
        return 0;
    }

    novoNo->proximo = grafo->vertices[origem].inicio;
    grafo->vertices[origem].inicio = novoNo;

    return 1;
}

static void removerArestaDirecionada(Grafo *grafo, int origem, int destino)
{
    NoAresta *atual = grafo->vertices[origem].inicio;
    NoAresta *anterior = NULL;

    while (atual != NULL) {
        if (atual->destino == destino) {
            if (anterior == NULL) {
                grafo->vertices[origem].inicio = atual->proximo;
            } else {
                anterior->proximo = atual->proximo;
            }

            free(atual);
            return;
        }

        anterior = atual;
        atual = atual->proximo;
    }
}

Grafo *criarGrafo(int quantidadeVertices)
{
    Grafo *grafo = NULL;
    int i;

    if (quantidadeVertices <= 0) {
        printf("Erro: a quantidade de vertices deve ser maior que zero.\n");
        return NULL;
    }

    grafo = malloc(sizeof(*grafo));
    if (grafo == NULL) {
        printf("Erro: falha ao alocar memoria para o grafo.\n");
        return NULL;
    }

    grafo->vertices = calloc((size_t)quantidadeVertices, sizeof(*grafo->vertices));
    if (grafo->vertices == NULL) {
        printf("Erro: falha ao alocar memoria para os vertices.\n");
        free(grafo);
        return NULL;
    }

    grafo->quantidadeVertices = quantidadeVertices;

    for (i = 0; i < quantidadeVertices; i++) {
        grafo->vertices[i].id = i;
        grafo->vertices[i].inicio = NULL;
    }

    return grafo;
}

NoAresta *criarNoAresta(int destino, int peso)
{
    NoAresta *novoNo = malloc(sizeof(*novoNo));

    if (novoNo == NULL) {
        printf("Erro: falha ao alocar memoria para um no de aresta.\n");
        return NULL;
    }

    novoNo->destino = destino;
    novoNo->peso = peso;
    novoNo->proximo = NULL;

    return novoNo;
}

int adicionarAresta(
    Grafo *grafo,
    int origem,
    int destino,
    int peso
)
{
    NoAresta *ida = NULL;
    NoAresta *volta = NULL;

    if (grafo == NULL) {
        printf("Erro: grafo nulo ao adicionar aresta.\n");
        return 0;
    }

    if (!verticeValido(grafo, origem) || !verticeValido(grafo, destino)) {
        printf("Erro: origem ou destino invalido ao adicionar aresta.\n");
        return 0;
    }

    if (origem == destino) {
        printf("Erro: lacos nao sao permitidos (%d -> %d).\n", origem, destino);
        return 0;
    }

    ida = buscarAresta(grafo, origem, destino);
    volta = buscarAresta(grafo, destino, origem);

    /*
     * Politica para arestas duplicadas: se a aresta ja existe, o peso e
     * atualizado nos dois sentidos. Isso mantem a representacao nao direcionada.
     */
    if (ida != NULL || volta != NULL) {
        if (ida != NULL) {
            ida->peso = peso;
        } else if (!adicionarArestaDirecionada(grafo, origem, destino, peso)) {
            return 0;
        }

        if (volta != NULL) {
            volta->peso = peso;
        } else if (!adicionarArestaDirecionada(grafo, destino, origem, peso)) {
            return 0;
        }

        return 1;
    }

    if (!adicionarArestaDirecionada(grafo, origem, destino, peso)) {
        return 0;
    }

    if (!adicionarArestaDirecionada(grafo, destino, origem, peso)) {
        removerArestaDirecionada(grafo, origem, destino);
        return 0;
    }

    return 1;
}

void imprimirGrafo(const Grafo *grafo)
{
    int i;

    if (grafo == NULL) {
        printf("Grafo nulo.\n");
        return;
    }

    printf("\nLISTA DE ADJACENCIA\n\n");

    for (i = 0; i < grafo->quantidadeVertices; i++) {
        NoAresta *atual = grafo->vertices[i].inicio;

        printf("Vertice %d:\n", grafo->vertices[i].id);

        while (atual != NULL) {
            printf("-> [destino: %d | peso: %d]\n", atual->destino, atual->peso);
            atual = atual->proximo;
        }

        printf("-> NULL\n\n");
    }
}

void liberarGrafo(Grafo *grafo)
{
    int i;

    if (grafo == NULL) {
        return;
    }

    for (i = 0; i < grafo->quantidadeVertices; i++) {
        NoAresta *atual = grafo->vertices[i].inicio;

        while (atual != NULL) {
            NoAresta *proximo = atual->proximo;
            free(atual);
            atual = proximo;
        }

        grafo->vertices[i].inicio = NULL;
    }

    free(grafo->vertices);
    grafo->vertices = NULL;

    free(grafo);
}
