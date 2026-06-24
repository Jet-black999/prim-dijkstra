#ifndef PRIM_H
#define PRIM_H

#include "grafo.h"

/*
 * Resultado persistente do algoritmo de Prim.
 * pai[v] indica quem conectou v a arvore.
 * pesoConexao[v] guarda o peso da aresta pai[v] -- v.
 * conectado informa se foi possivel obter uma unica arvore geradora minima.
 */
typedef struct ResultadoPrim {
    int quantidadeVertices;
    int *pai;
    int *pesoConexao;
    long long custoTotal;
    int conectado;
} ResultadoPrim;

/*
 * Executa Prim com busca linear pela menor chave.
 * Retorna uma estrutura alocada dinamicamente, liberada com liberarResultadoPrim.
 */
ResultadoPrim *executarPrim(
    const Grafo *grafo,
    int verticeInicial,
    int mostrarPassos
);

/* Imprime a arvore geradora minima ou a mensagem de grafo desconectado. */
void imprimirResultadoPrim(
    const ResultadoPrim *resultado
);

/* Libera os vetores internos e a estrutura ResultadoPrim. */
void liberarResultadoPrim(
    ResultadoPrim *resultado
);

#endif
