#define _POSIX_C_SOURCE 199309L

#include "grafo.h"
#include "prim.h"

#include <ctype.h>
#include <errno.h>
#include <limits.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

enum {
    TAMANHO_ENTRADA = 128,
    ATRASO_MENU_MILISSEGUNDOS = 700
};

static void aguardarAntesDoMenu(void)
{
    struct timespec intervalo;

    intervalo.tv_sec = ATRASO_MENU_MILISSEGUNDOS / 1000;
    intervalo.tv_nsec = (
        ATRASO_MENU_MILISSEGUNDOS % 1000
    ) * 1000000L;

    nanosleep(&intervalo, NULL);
}

static void iniciarResposta(void)
{
    printf("\n========== RESPOSTA ==========\n");
}

static void finalizarResposta(void)
{
    printf("==============================\n");
    aguardarAntesDoMenu();
}

static void descartarRestanteDaLinha(void)
{
    int caractere;

    do {
        caractere = getchar();
    } while (caractere != '\n' && caractere != EOF);
}

static int converterInteiro(const char *texto, int *valor)
{
    char *fim;
    long numero;

    errno = 0;
    numero = strtol(texto, &fim, 10);

    if (texto == fim || errno == ERANGE || numero < INT_MIN || numero > INT_MAX) {
        return 0;
    }

    while (isspace((unsigned char)*fim)) {
        fim++;
    }

    if (*fim != '\0') {
        return 0;
    }

    *valor = (int)numero;
    return 1;
}

static int lerInteiro(const char *mensagem, int *valor)
{
    char entrada[TAMANHO_ENTRADA];

    while (1) {
        char *quebraLinha;

        printf("%s", mensagem);
        if (fgets(entrada, sizeof(entrada), stdin) == NULL) {
            return 0;
        }

        quebraLinha = entrada;
        while (*quebraLinha != '\0' && *quebraLinha != '\n') {
            quebraLinha++;
        }

        if (*quebraLinha == '\n') {
            *quebraLinha = '\0';
        } else {
            descartarRestanteDaLinha();
            printf("Entrada muito longa. Digite um numero inteiro.\n");
            continue;
        }

        if (converterInteiro(entrada, valor)) {
            return 1;
        }

        printf("Entrada invalida. Digite um numero inteiro.\n");
    }
}

static void mostrarMenu(int mostrarPassos)
{
    printf("\n========== MENU PRIM ==========\n");
    printf("1. Criar grafo\n");
    printf("2. Adicionar aresta\n");
    printf("3. Imprimir lista de adjacencia\n");
    printf("4. Executar Prim\n");
    printf(
        "5. %s passo a passo\n",
        mostrarPassos ? "Ocultar" : "Mostrar"
    );
    printf("0. Sair\n");
}

static void criarNovoGrafo(Grafo **grafo)
{
    Grafo *novoGrafo;
    int quantidadeVertices;

    if (!lerInteiro("Quantidade de vertices: ", &quantidadeVertices)) {
        return;
    }

    novoGrafo = criarGrafo(quantidadeVertices);
    if (novoGrafo == NULL) {
        return;
    }

    liberarGrafo(*grafo);
    *grafo = novoGrafo;
    printf("Grafo criado com vertices de 0 a %d.\n", quantidadeVertices - 1);
}

static void adicionarArestaPeloMenu(Grafo *grafo)
{
    int origem;
    int destino;
    int peso;

    if (grafo == NULL) {
        printf("Crie um grafo antes de adicionar arestas.\n");
        return;
    }

    if (!lerInteiro("Vertice de origem: ", &origem)
        || !lerInteiro("Vertice de destino: ", &destino)
        || !lerInteiro("Peso da aresta: ", &peso)) {
        return;
    }

    if (adicionarAresta(grafo, origem, destino, peso)) {
        printf("Aresta adicionada. Duplicatas tem o peso atualizado.\n");
    }
}

static void executarPrimPeloMenu(
    const Grafo *grafo,
    int mostrarPassos
)
{
    ResultadoPrim *resultado;
    int verticeInicial;

    if (grafo == NULL) {
        printf("Crie um grafo antes de executar o Prim.\n");
        return;
    }

    if (!lerInteiro("Vertice inicial: ", &verticeInicial)) {
        return;
    }

    resultado = executarPrim(grafo, verticeInicial, mostrarPassos);
    if (resultado == NULL) {
        return;
    }

    printf("\n");
    imprimirResultadoPrim(resultado);
    liberarResultadoPrim(resultado);
}

int main(void)
{
    Grafo *grafo = NULL;
    int mostrarPassos = 0;
    int executando = 1;

    while (executando) {
        int opcao;

        mostrarMenu(mostrarPassos);
        if (!lerInteiro("Escolha uma opcao: ", &opcao)) {
            printf("\nEntrada encerrada.\n");
            break;
        }

        switch (opcao) {
            case 1:
                iniciarResposta();
                criarNovoGrafo(&grafo);
                finalizarResposta();
                break;
            case 2:
                iniciarResposta();
                adicionarArestaPeloMenu(grafo);
                finalizarResposta();
                break;
            case 3:
                iniciarResposta();
                imprimirGrafo(grafo);
                finalizarResposta();
                break;
            case 4:
                iniciarResposta();
                executarPrimPeloMenu(grafo, mostrarPassos);
                finalizarResposta();
                break;
            case 5:
                iniciarResposta();
                mostrarPassos = !mostrarPassos;
                printf(
                    "Passo a passo %s.\n",
                    mostrarPassos ? "ativado" : "desativado"
                );
                finalizarResposta();
                break;
            case 0:
                iniciarResposta();
                printf("Programa encerrado.\n");
                printf("==============================\n");
                executando = 0;
                break;
            default:
                iniciarResposta();
                printf("Opcao invalida.\n");
                finalizarResposta();
                break;
        }
    }

    liberarGrafo(grafo);
    return 0;
}
