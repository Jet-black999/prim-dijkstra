#include <stdio.h>
#include <stdlib.h>
#include <limits.h>

/*
 * Nó de uma lista de adjacência.
 *
 * Cada nó representa uma aresta que sai de um vértice
 * e chega a outro vértice.
 */
typedef struct NoAresta {
    int destino;
    int peso;
    struct NoAresta *proximo;
} NoAresta;


/*
 * Estrutura de um vértice.
 *
 * Cada vértice possui:
 * - um identificador;
 * - um ponteiro para o primeiro nó de sua lista de arestas.
 */
typedef struct Vertice {
    int id;
    NoAresta *inicio;
} Vertice;


/*
 * Estrutura principal do grafo.
 *
 * O grafo possui:
 * - quantidade de vértices;
 * - vetor dinâmico de vértices.
 */
typedef struct Grafo {
    int quantidadeVertices;
    Vertice *vertices;
} Grafo;


/*
 * Cria dinamicamente um novo nó de aresta.
 */
NoAresta *criarNoAresta(int destino, int peso)
{
    NoAresta *novo = malloc(sizeof(NoAresta));

    if (novo == NULL) {
        printf("Erro: nao foi possivel alocar memoria para a aresta.\n");
        exit(EXIT_FAILURE);
    }

    novo->destino = destino;
    novo->peso = peso;
    novo->proximo = NULL;

    return novo;
}


/*
 * Cria dinamicamente o grafo e seu vetor de vértices.
 */
Grafo *criarGrafo(int quantidadeVertices)
{
    Grafo *grafo = malloc(sizeof(Grafo));

    if (grafo == NULL) {
        printf("Erro: nao foi possivel alocar memoria para o grafo.\n");
        exit(EXIT_FAILURE);
    }

    grafo->quantidadeVertices = quantidadeVertices;

    grafo->vertices =
        malloc(quantidadeVertices * sizeof(Vertice));

    if (grafo->vertices == NULL) {
        printf("Erro: nao foi possivel alocar memoria para os vertices.\n");

        free(grafo);
        exit(EXIT_FAILURE);
    }

    /*
     * Inicialmente, todos os vértices possuem listas vazias.
     */
    for (int i = 0; i < quantidadeVertices; i++) {
        grafo->vertices[i].id = i;
        grafo->vertices[i].inicio = NULL;
    }

    return grafo;
}


/*
 * Adiciona uma aresta em apenas uma direção.
 *
 * Essa função é auxiliar e será chamada duas vezes para representar
 * uma aresta não direcionada.
 */
void adicionarArestaDirecionada(
    Grafo *grafo,
    int origem,
    int destino,
    int peso
)
{
    NoAresta *novo = criarNoAresta(destino, peso);

    /*
     * O novo nó é inserido no início da lista.
     */
    novo->proximo = grafo->vertices[origem].inicio;
    grafo->vertices[origem].inicio = novo;
}


/*
 * Adiciona uma aresta não direcionada.
 *
 * Para representar:
 *
 * origem <----> destino
 *
 * são criados dois nós:
 *
 * origem  -> destino
 * destino -> origem
 */
void adicionarAresta(
    Grafo *grafo,
    int origem,
    int destino,
    int peso
)
{
    /*
     * Verifica se os índices dos vértices são válidos.
     */
    if (origem < 0 ||
        origem >= grafo->quantidadeVertices ||
        destino < 0 ||
        destino >= grafo->quantidadeVertices) {

        printf(
            "Erro: vertice invalido na aresta %d - %d.\n",
            origem,
            destino
        );

        return;
    }

    adicionarArestaDirecionada(
        grafo,
        origem,
        destino,
        peso
    );

    adicionarArestaDirecionada(
        grafo,
        destino,
        origem,
        peso
    );
}


/*
 * Mostra as listas de adjacência do grafo.
 */
void imprimirGrafo(const Grafo *grafo)
{
    printf("\nLISTA DE ADJACENCIA\n");
    printf("===================\n");

    for (int i = 0; i < grafo->quantidadeVertices; i++) {

        printf("Vertice %d: ", grafo->vertices[i].id);

        NoAresta *atual = grafo->vertices[i].inicio;

        while (atual != NULL) {

            printf(
                "-> [destino: %d | peso: %d] ",
                atual->destino,
                atual->peso
            );

            atual = atual->proximo;
        }

        printf("-> NULL\n");
    }
}


/*
 * Procura o vértice que:
 *
 * 1. ainda não pertence à árvore;
 * 2. possui o menor valor no vetor chave.
 *
 * Retorna o índice do vértice encontrado.
 *
 * Retorna -1 quando nenhum vértice válido existe.
 */
int encontrarMenorChave(
    const int chave[],
    const int naArvore[],
    int quantidadeVertices
)
{
    int menorValor = INT_MAX;
    int menorVertice = -1;

    for (int i = 0; i < quantidadeVertices; i++) {

        if (!naArvore[i] && chave[i] < menorValor) {

            menorValor = chave[i];
            menorVertice = i;
        }
    }

    return menorVertice;
}


/*
 * Mostra o estado dos vetores utilizados pelo Prim.
 */
void imprimirEstado(
    const int chave[],
    const int pai[],
    const int naArvore[],
    int quantidadeVertices
)
{
    printf("\nEstado atual dos vetores:\n");

    printf("Vertice     : ");

    for (int i = 0; i < quantidadeVertices; i++) {
        printf("%6d", i);
    }


    printf("\nChave       : ");

    for (int i = 0; i < quantidadeVertices; i++) {

        if (chave[i] == INT_MAX) {
            printf("%6s", "INF");
        } else {
            printf("%6d", chave[i]);
        }
    }


    printf("\nPai         : ");

    for (int i = 0; i < quantidadeVertices; i++) {
        printf("%6d", pai[i]);
    }


    printf("\nNa arvore   : ");

    for (int i = 0; i < quantidadeVertices; i++) {
        printf("%6s", naArvore[i] ? "SIM" : "NAO");
    }

    printf("\n");
}


/*
 * Executa o algoritmo de Prim.
 *
 * Esta versão usa:
 *
 * - lista de adjacência para representar o grafo;
 * - busca linear para encontrar o vértice de menor chave.
 */
void prim(const Grafo *grafo, int verticeInicial)
{
    int n = grafo->quantidadeVertices;

    /*
     * chave[v]:
     * menor peso conhecido para conectar o vértice v à árvore.
     *
     * pai[v]:
     * vértice que conecta v à árvore.
     *
     * naArvore[v]:
     * indica se v já foi definitivamente inserido na árvore.
     */
    int *chave = malloc(n * sizeof(int));
    int *pai = malloc(n * sizeof(int));
    int *naArvore = calloc(n, sizeof(int));

    if (chave == NULL ||
        pai == NULL ||
        naArvore == NULL) {

        printf(
            "Erro: nao foi possivel alocar memoria para o Prim.\n"
        );

        free(chave);
        free(pai);
        free(naArvore);

        exit(EXIT_FAILURE);
    }

    /*
     * Inicialização dos vetores.
     */
    for (int i = 0; i < n; i++) {

        chave[i] = INT_MAX;
        pai[i] = -1;
    }

    /*
     * O vértice inicial recebe chave zero para ser
     * escolhido primeiro.
     */
    chave[verticeInicial] = 0;

    printf("\nEXECUCAO DO ALGORITMO DE PRIM\n");
    printf("==============================\n");
    printf("Vertice inicial: %d\n", verticeInicial);


    /*
     * Em um grafo conectado, cada repetição insere
     * um vértice na árvore.
     */
    for (int passo = 0; passo < n; passo++) {

        int u = encontrarMenorChave(
            chave,
            naArvore,
            n
        );

        /*
         * Se nenhum vértice foi encontrado, significa que
         * existem vértices inalcançáveis.
         */
        if (u == -1) {

            printf(
                "\nO grafo e desconectado.\n"
                "Nao existe uma unica arvore geradora minima.\n"
            );

            free(chave);
            free(pai);
            free(naArvore);

            return;
        }

        /*
         * O vértice de menor chave é inserido na árvore.
         */
        naArvore[u] = 1;

        printf("\n---------- PASSO %d ----------\n", passo + 1);
        printf("Vertice escolhido: %d\n", u);

        if (pai[u] == -1) {

            printf(
                "O vertice %d e a raiz da arvore.\n",
                u
            );

        } else {

            printf(
                "Aresta adicionada: %d --(%d)-- %d\n",
                pai[u],
                chave[u],
                u
            );
        }


        /*
         * Percorre a lista de adjacência do vértice u.
         */
        NoAresta *atual = grafo->vertices[u].inicio;

        while (atual != NULL) {

            int v = atual->destino;
            int peso = atual->peso;

            printf(
                "Analisando aresta %d --(%d)-- %d: ",
                u,
                peso,
                v
            );

            /*
             * Se v já está na árvore, a aresta não pode
             * melhorar sua conexão.
             */
            if (naArvore[v]) {

                printf(
                    "ignorada, pois o vertice %d "
                    "ja esta na arvore.\n",
                    v
                );

            /*
             * No Prim, comparamos somente o peso da aresta.
             *
             * Não usamos:
             *
             * chave[u] + peso
             *
             * porque isso seria uma lógica semelhante
             * ao algoritmo de Dijkstra.
             */
            } else if (peso < chave[v]) {

                if (chave[v] == INT_MAX) {

                    printf(
                        "chave de %d atualizada "
                        "de INF para %d.\n",
                        v,
                        peso
                    );

                } else {

                    printf(
                        "chave de %d atualizada "
                        "de %d para %d.\n",
                        v,
                        chave[v],
                        peso
                    );
                }

                /*
                 * Agora a melhor maneira conhecida de
                 * conectar v à árvore é pela aresta u-v.
                 */
                chave[v] = peso;
                pai[v] = u;

            } else {

                printf(
                    "nao melhora a chave atual de %d.\n",
                    v
                );
            }

            atual = atual->proximo;
        }

        imprimirEstado(
            chave,
            pai,
            naArvore,
            n
        );
    }


    /*
     * Exibição do resultado final.
     */
    int custoTotal = 0;

    printf("\nARVORE GERADORA MINIMA\n");
    printf("======================\n");

    for (int v = 0; v < n; v++) {

        /*
         * A raiz possui pai igual a -1 e, portanto,
         * não representa uma aresta.
         */
        if (pai[v] != -1) {

            printf(
                "%d --(%d)-- %d\n",
                pai[v],
                chave[v],
                v
            );

            custoTotal += chave[v];
        }
    }

    printf(
        "Custo total da arvore: %d\n",
        custoTotal
    );


    /*
     * Libera os vetores auxiliares usados pelo algoritmo.
     */
    free(chave);
    free(pai);
    free(naArvore);
}


/*
 * Libera toda a memória dinâmica ocupada pelo grafo.
 */
void liberarGrafo(Grafo *grafo)
{
    if (grafo == NULL) {
        return;
    }

    /*
     * Libera cada lista de adjacência.
     */
    for (int i = 0; i < grafo->quantidadeVertices; i++) {

        NoAresta *atual = grafo->vertices[i].inicio;

        while (atual != NULL) {

            /*
             * O endereço do próximo nó precisa ser guardado
             * antes de liberar o nó atual.
             */
            NoAresta *proximo = atual->proximo;

            free(atual);

            atual = proximo;
        }
    }

    /*
     * Depois das listas, liberamos o vetor de vértices
     * e finalmente o próprio grafo.
     */
    free(grafo->vertices);
    free(grafo);
}


int main(void)
{
    /*
     * Cria um grafo com cinco vértices:
     *
     * 0, 1, 2, 3 e 4.
     */
    Grafo *grafo = criarGrafo(5);


    /*
     * Grafo utilizado no exemplo:
     *
     *              3
     *         0 -------- 2
     *         |        / | \
     *       2 |      1   |5 \6
     *         |    /     |   \
     *         1 -------- 3 --- 4
     *              4        2
     */

    adicionarAresta(grafo, 0, 1, 2);
    adicionarAresta(grafo, 0, 2, 3);
    adicionarAresta(grafo, 1, 2, 1);
    adicionarAresta(grafo, 1, 3, 4);
    adicionarAresta(grafo, 2, 3, 5);
    adicionarAresta(grafo, 2, 4, 6);
    adicionarAresta(grafo, 3, 4, 2);


    /*
     * Mostra como o grafo foi armazenado.
     */
    imprimirGrafo(grafo);


    /*
     * Executa o Prim começando pelo vértice zero.
     */
    prim(grafo, 0);


    /*
     * Libera todas as áreas alocadas com malloc e calloc.
     */
    liberarGrafo(grafo);

    return 0;
}