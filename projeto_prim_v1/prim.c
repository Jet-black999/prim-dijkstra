#include "prim.h"

#include <limits.h>
#include <stdio.h>
#include <stdlib.h>

static int encontrarMenorChave(
    const int chave[],
    const int naArvore[],
    int quantidadeVertices
)
{
    int menorIndice = -1;
    int menorChave = INT_MAX;
    int i;

    /*
     * Versao inicial do projeto: a escolha do proximo vertice e feita por
     * busca linear. Essa decisao evita heap nesta etapa e leva a O(V^2 + E).
     */
    for (i = 0; i < quantidadeVertices; i++) {
        if (!naArvore[i] && chave[i] < menorChave) {
            menorChave = chave[i];
            menorIndice = i;
        }
    }

    return menorIndice;
}

static void imprimirValorChave(int valor)
{
    if (valor == INT_MAX) {
        printf("%8s", "INF");
    } else {
        printf("%8d", valor);
    }
}

static void imprimirEstadoPrim(
    const int chave[],
    const int pai[],
    const int naArvore[],
    int quantidadeVertices
)
{
    int i;

    printf("\nVertice:   ");
    for (i = 0; i < quantidadeVertices; i++) {
        printf("%8d", i);
    }

    printf("\nChave:     ");
    for (i = 0; i < quantidadeVertices; i++) {
        imprimirValorChave(chave[i]);
    }

    printf("\nPai:       ");
    for (i = 0; i < quantidadeVertices; i++) {
        printf("%8d", pai[i]);
    }

    printf("\nNa arvore: ");
    for (i = 0; i < quantidadeVertices; i++) {
        printf("%8s", naArvore[i] ? "SIM" : "NAO");
    }

    printf("\n\n");
}

static ResultadoPrim *criarResultadoPrim(int quantidadeVertices)
{
    ResultadoPrim *resultado = malloc(sizeof(*resultado));

    if (resultado == NULL) {
        printf("Erro: falha ao alocar memoria para o resultado do Prim.\n");
        return NULL;
    }

    resultado->pai = malloc((size_t)quantidadeVertices * sizeof(*resultado->pai));
    if (resultado->pai == NULL) {
        printf("Erro: falha ao alocar memoria para o vetor pai.\n");
        free(resultado);
        return NULL;
    }

    resultado->pesoConexao = malloc(
        (size_t)quantidadeVertices * sizeof(*resultado->pesoConexao)
    );
    if (resultado->pesoConexao == NULL) {
        printf("Erro: falha ao alocar memoria para o vetor pesoConexao.\n");
        free(resultado->pai);
        free(resultado);
        return NULL;
    }

    resultado->quantidadeVertices = quantidadeVertices;
    resultado->custoTotal = 0;
    resultado->conectado = 1;

    return resultado;
}

ResultadoPrim *executarPrim(
    const Grafo *grafo,
    int verticeInicial,
    int mostrarPassos
)
{
    ResultadoPrim *resultado = NULL;
    int *chave = NULL;
    int *pai = NULL;
    int *naArvore = NULL;
    int quantidadeVertices;
    int passo = 1;
    int i;

    if (grafo == NULL) {
        printf("Erro: grafo nulo ao executar Prim.\n");
        return NULL;
    }

    quantidadeVertices = grafo->quantidadeVertices;

    if (verticeInicial < 0 || verticeInicial >= quantidadeVertices) {
        printf("Erro: vertice inicial invalido.\n");
        return NULL;
    }

    resultado = criarResultadoPrim(quantidadeVertices);
    if (resultado == NULL) {
        return NULL;
    }

    chave = malloc((size_t)quantidadeVertices * sizeof(*chave));
    pai = malloc((size_t)quantidadeVertices * sizeof(*pai));
    naArvore = malloc((size_t)quantidadeVertices * sizeof(*naArvore));

    if (chave == NULL || pai == NULL || naArvore == NULL) {
        printf("Erro: falha ao alocar memoria para vetores auxiliares do Prim.\n");
        free(chave);
        free(pai);
        free(naArvore);
        liberarResultadoPrim(resultado);
        return NULL;
    }

    for (i = 0; i < quantidadeVertices; i++) {
        chave[i] = INT_MAX;
        pai[i] = -1;
        naArvore[i] = 0;
        resultado->pai[i] = -1;
        resultado->pesoConexao[i] = INT_MAX;
    }

    chave[verticeInicial] = 0;

    for (i = 0; i < quantidadeVertices; i++) {
        int u = encontrarMenorChave(chave, naArvore, quantidadeVertices);
        NoAresta *aresta = NULL;

        if (u == -1 || chave[u] == INT_MAX) {
            resultado->conectado = 0;
            break;
        }

        naArvore[u] = 1;

        if (pai[u] != -1) {
            resultado->custoTotal += chave[u];
        }

        if (mostrarPassos) {
            printf("========== PASSO %d ==========\n\n", passo);
            printf("Vertice selecionado: %d\n", u);

            if (pai[u] == -1) {
                printf("O vertice %d e a raiz da arvore.\n\n", u);
            } else {
                printf(
                    "O vertice %d foi conectado por %d com peso %d.\n\n",
                    u,
                    pai[u],
                    chave[u]
                );
            }
        }

        aresta = grafo->vertices[u].inicio;
        while (aresta != NULL) {
            int v = aresta->destino;
            int peso = aresta->peso;

            if (mostrarPassos) {
                printf("Analisando aresta %d --(%d)-- %d\n", u, peso, v);
            }

            if (!naArvore[v] && peso < chave[v]) {
                if (mostrarPassos) {
                    printf("Chave de %d atualizada de ", v);
                    if (chave[v] == INT_MAX) {
                        printf("INF");
                    } else {
                        printf("%d", chave[v]);
                    }
                    printf(" para %d.\n", peso);
                    printf("Pai de %d atualizado para %d.\n", v, u);
                }

                chave[v] = peso;
                pai[v] = u;
            } else if (mostrarPassos) {
                printf("Nenhuma atualizacao realizada.\n");
            }

            if (mostrarPassos) {
                printf("\n");
            }

            aresta = aresta->proximo;
        }

        if (mostrarPassos) {
            imprimirEstadoPrim(chave, pai, naArvore, quantidadeVertices);
        }

        passo++;
    }

    for (i = 0; i < quantidadeVertices; i++) {
        resultado->pai[i] = pai[i];
        resultado->pesoConexao[i] = chave[i];
    }

    if (!resultado->conectado && mostrarPassos) {
        printf("O grafo e desconectado.\n");
        printf("Nao existe uma unica arvore geradora minima.\n\n");
    }

    free(chave);
    free(pai);
    free(naArvore);

    return resultado;
}

void imprimirResultadoPrim(const ResultadoPrim *resultado)
{
    int i;

    if (resultado == NULL) {
        printf("Resultado nulo.\n");
        return;
    }

    if (!resultado->conectado) {
        printf("O grafo e desconectado.\n");
        printf("Nao existe uma unica arvore geradora minima.\n");
        return;
    }

    printf("ARVORE GERADORA MINIMA\n\n");

    for (i = 0; i < resultado->quantidadeVertices; i++) {
        if (resultado->pai[i] != -1) {
            printf(
                "%d --(%d)-- %d\n",
                resultado->pai[i],
                resultado->pesoConexao[i],
                i
            );
        }
    }

    printf("\nCusto total: %lld\n", resultado->custoTotal);
}

void liberarResultadoPrim(ResultadoPrim *resultado)
{
    if (resultado == NULL) {
        return;
    }

    free(resultado->pai);
    resultado->pai = NULL;

    free(resultado->pesoConexao);
    resultado->pesoConexao = NULL;

    free(resultado);
}
