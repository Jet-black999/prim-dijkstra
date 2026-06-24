# Projeto Prim-Dijkstra - Versao 1

Implementacao em C11 do algoritmo de Prim para arvore geradora minima em grafo
ponderado, nao direcionado e conectado. A representacao usa vetor dinamico de
vertices e listas encadeadas de adjacencia, sem matriz de adjacencia e sem heap.

Uma explicacao completa da arquitetura, das estruturas, dos ponteiros e do
fluxo de memoria esta em
[`ARQUITETURA_END_TO_END.md`](ARQUITETURA_END_TO_END.md).

Esta versao consolida a entrega academica com menu interativo, testes
automatizados com `assert`, documentacao das estruturas, compilacao sem warnings
e comandos para verificacao de memoria. Heap minimo, aplicacao web e animacao
ficam como evolucoes futuras.

## Compilacao e execucao

```bash
make
make run
make debug
make run-debug
make test
make test-debug
make analyze
make check
make clean
```

`make debug` compila um executavel instrumentado chamado `prim_debug` com:

```text
-g -O0 -fsanitize=address,undefined,leak -fno-omit-frame-pointer
```

`make run-debug` compila e executa esse binario instrumentado. Esses alvos
dependem das bibliotecas dos sanitizadores do GCC estarem instaladas no sistema.

`make test` compila e executa os nove testes automatizados de `testes.c`.
`make test-debug` executa os mesmos testes com AddressSanitizer,
UndefinedBehaviorSanitizer e LeakSanitizer.

`make analyze` compila os arquivos com `gcc -fanalyzer`, que faz uma verificacao
estatica procurando problemas como vazamentos, uso de ponteiro invalido e fluxos
de erro mal tratados. Os objetos temporarios dessa analise sao gravados em
`/tmp`.

`make check` compila a aplicacao, executa os testes normais e realiza a analise
estatica. Esta entrega nao depende de Valgrind.

## Etapas implementadas

1. `grafo.h`: define as estruturas permanentes `NoAresta`, `Vertice` e `Grafo`.
2. Estruturas: `NoAresta` possui `destino`, `peso` e ponteiro `proximo`;
   `Vertice` possui `id` e ponteiro para o inicio da lista; `Grafo` possui a
   quantidade de vertices e o vetor dinamico de vertices.
3. `criarGrafo`: aloca a estrutura `Grafo` com `malloc` e o vetor de vertices
   com `calloc`; `liberarGrafo` fica responsavel por liberar essa memoria.
4. Insercao de nos: cada no de aresta e criado individualmente com `malloc`.
   Ao inserir `u -- v`, sao criados dois nos, um em `u` e outro em `v`.
5. Impressao: `imprimirGrafo` percorre cada lista encadeada ate `NULL`.
6. Liberacao: `liberarGrafo` percorre cada lista, guarda `proximo`, libera o no
   atual e depois libera o vetor e a estrutura do grafo.
7. `prim.h`: define `ResultadoPrim`, separado da estrutura permanente do grafo.
8. Busca linear: `encontrarMenorChave` procura o menor valor em `chave` entre
   vertices que ainda nao estao na arvore.
9. Prim: `executarPrim` usa `chave`, `pai` e `naArvore` como vetores auxiliares
   alocados dinamicamente.
10. Resultado: `ResultadoPrim` armazena `pai`, `pesoConexao`, `custoTotal` e
    `conectado`.
11. Passo a passo: quando `mostrarPassos` e diferente de zero, cada aresta
    analisada e cada vetor auxiliar sao exibidos.
12. `main.c`: oferece um menu para criar o grafo, adicionar arestas, imprimir
    listas, configurar o passo a passo e executar o Prim.
13. `Makefile`: fornece `make`, `make run`, `make debug`, `make run-debug`,
    `make test`, `make test-debug`, `make analyze`, `make check` e `make clean`.

## Menu interativo

Execute `make run`. O programa inicia sem um grafo e oferece as opcoes:

```text
1. Criar grafo
2. Adicionar aresta
3. Imprimir lista de adjacencia
4. Executar Prim
5. Mostrar ou ocultar passo a passo
0. Sair
```

As entradas sao lidas com `fgets` e convertidas com `strtol`. O programa rejeita
texto adicional, numeros fora do intervalo de `int`, linhas excessivamente
longas, vertices invalidos e lacos.

Cada resultado aparece separado do menu por um bloco visual:

```text
========== RESPOSTA ==========
resultado da operacao
==============================
```

Antes de mostrar novamente o menu, o programa aguarda uma pausa curta para
facilitar a leitura no terminal.

## Visualizacao da execucao

Grafo de demonstracao que pode ser montado pelo menu:

```text
              3
         0 -------- 2
         |        / | \
       2 |      1   |5 \6
         |    /     |   \
         1 -------- 3 --- 4
              4        2
```

Como o grafo nao e direcionado, a aresta `0 --(2)-- 1` aparece duas vezes na
memoria: uma vez na lista do vertice `0` e outra vez na lista do vertice `1`.

Exemplo de lista de adjacencia:

```text
Vertice 0:
-> [destino: 2 | peso: 3]
-> [destino: 1 | peso: 2]
-> NULL
```

Durante o Prim, a saida passo a passo mostra os vetores auxiliares:

```text
Vertice:       0       1       2       3       4
Chave:         0       2       1       4       2
Pai:          -1       0       1       1       3
Na arvore:   SIM     SIM     SIM     SIM     SIM
```

Ao final, o vetor `pai` reconstrui a arvore:

```text
0 --(2)-- 1
1 --(1)-- 2
1 --(4)-- 3
3 --(2)-- 4

Custo total: 9
```

## Conceitos principais

`stdio.h` e usada para `printf`. `stdlib.h` fornece `malloc`, `calloc` e `free`.
`limits.h` fornece `INT_MAX`, usado como infinito para vertices ainda sem
conexao conhecida.

`struct NoAresta` aponta para o mesmo tipo porque cada aresta da lista precisa
conhecer o proximo no. Assim, os nos ficam interligados como uma cadeia:
primeiro no, segundo no, terceiro no, ate `NULL`.

O vetor dinamico de vertices e uma area continua de memoria. Cada posicao desse
vetor guarda um ponteiro `inicio`, que aponta para uma lista encadeada separada.
Por isso a memoria do grafo e aproximadamente `O(V + E)`. Como o grafo e nao
direcionado, cada aresta real e armazenada duas vezes: `u -> v` e `v -> u`.

Memoria da pilha armazena variaveis locais simples, como ponteiros e contadores.
Memoria dinamica e obtida com `malloc` ou `calloc` e continua existindo ate ser
liberada com `free`. Neste projeto, quem cria o grafo chama `liberarGrafo`, e
quem recebe o resultado do Prim chama `liberarResultadoPrim`.

No Prim, `chave[v]` guarda o menor peso conhecido para conectar `v` a arvore,
`pai[v]` guarda quem conecta `v`, e `naArvore[v]` indica se o vertice ja foi
selecionado definitivamente. Esses vetores ficam fora do grafo porque sao estado
temporario do algoritmo, nao parte da estrutura permanente.

A arvore minima e reconstruida lendo `pai`: se `pai[v] != -1`, a aresta
`pai[v] --(pesoConexao[v])-- v` pertence ao resultado.

A atualizacao do Prim compara somente `peso < chave[v]`, pois a decisao e sobre
a melhor aresta que conecta um vertice a arvore. Dijkstra usa uma ideia
diferente para caminhos minimos, comparando distancia acumulada, como
`distancia[u] + peso`.

## Testes automatizados

O comando `make test` executa testes independentes. Cada teste cria e libera seu
proprio grafo e seu proprio `ResultadoPrim`:

1. Grafo conectado normal: custo esperado `9`.
2. Grafo desconectado: detecta que nao existe uma unica AGM.
3. Apenas um vertice: custo esperado `0`.
4. Dois vertices com uma aresta: custo esperado igual ao peso da aresta.
5. Pesos iguais: aceita qualquer AGM de custo minimo `3`.
6. Peso zero: considera aresta de peso zero como valida.
7. Peso negativo: considera peso negativo corretamente.
8. Vertice inicial invalido: `executarPrim` retorna `NULL`.
9. Aresta duplicada: atualiza o peso nos dois sentidos sem criar novos nos.

## Complexidade

A lista de adjacencia ocupa `O(V + E)` memoria, lembrando que cada aresta nao
direcionada aparece duas vezes. A busca linear do menor valor custa `O(V)` e e
feita ate `V` vezes. A varredura das listas soma `O(E)`. Assim, esta versao tem
complexidade aproximada `O(V^2 + E)` e frequentemente e apresentada como
`O(V^2)` em grafos usuais. Uma versao futura com heap minimo pode chegar perto
de `O(E log V)`.
